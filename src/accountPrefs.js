// Settings that follow the account rather than the device. Gramps Web keeps
// all interface settings in the browser; the family's own service (the
// translation service, translateUrl/prefs) stores these few per account, so
// the language and home person are the same on every device and the tree
// owner can set them up for a relative in advance.

import {
  getSettings,
  getTreeBookmarks,
  getTreeId,
  setTreeBookmarks,
} from './api.js'
import {fireEvent} from './util.js'

// Tree-independent settings
export const ACCOUNT_KEYS = ['lang', 'theme', 'symbolSet', 'treeDefaultView']
// Settings of the user's tree
export const ACCOUNT_TREE_KEYS = ['homePerson']
const ALL_KEYS = [...ACCOUNT_KEYS, ...ACCOUNT_TREE_KEYS]

// The account the settings on this device were last synced with
const LAST_USER_KEY = 'grampsjs_account_prefs_user'

export function accountPrefsAvailable(appState) {
  return !!appState?.frontendConfig?.translateUrl
}

// The synced settings among the device's settings
export function pickAccountPrefs(settings = {}) {
  return Object.fromEntries(
    ALL_KEYS.filter(key => settings[key]).map(key => [key, settings[key]])
  )
}

// How the device's settings should change to follow the account's: the
// account's values win; settings the account lacks are uploaded when this
// device was last used by the same account (or by none), and otherwise left
// out, so one relative's home person never becomes another's.
export function planAccountSync(server = {}, local = {}, sameUser = true) {
  const apply = {}
  const upload = {}
  const clear = []
  for (const key of ALL_KEYS) {
    if (server[key]) {
      if (server[key] !== local[key]) apply[key] = server[key]
    } else if (local[key]) {
      if (sameUser) {
        upload[key] = local[key]
      } else if (ACCOUNT_TREE_KEYS.includes(key)) {
        clear.push(key)
      }
    }
  }
  return {apply, upload, clear}
}

// The synced settings that differ from what the account holds
export function changedAccountPrefs(known = {}, local = {}) {
  const changes = {}
  for (const key of ALL_KEYS) {
    if ((local[key] || null) !== (known[key] || null)) {
      changes[key] = local[key] || null
    }
  }
  return changes
}

// Bookmarks of the tree as {type: [handle, ...]}, without empty lists
export function normalizeBookmarks(bookmarks) {
  const result = {}
  for (const [kind, handles] of Object.entries(bookmarks ?? {})) {
    if (Array.isArray(handles) && handles.length) {
      result[kind] = [...new Set(handles)]
    }
  }
  return result
}

function sameBookmarks(a, b) {
  return (
    JSON.stringify(normalizeBookmarks(a)) ===
    JSON.stringify(normalizeBookmarks(b))
  )
}

// How the device's bookmarks should change to follow the account's: the
// same account keeps the bookmarks of both; another account's bookmarks are
// replaced by this account's.
export function planBookmarkSync(server, local, sameUser = true) {
  const serverMarks = normalizeBookmarks(server)
  const localMarks = normalizeBookmarks(local)
  let merged = serverMarks
  if (sameUser) {
    merged = {...serverMarks}
    for (const [kind, handles] of Object.entries(localMarks)) {
      merged[kind] = [...new Set([...(merged[kind] ?? []), ...handles])]
    }
  }
  return {
    apply: sameBookmarks(merged, localMarks) ? null : merged,
    upload: sameBookmarks(merged, serverMarks) ? null : merged,
  }
}

function serviceUrl(appState, path) {
  const base = appState.frontendConfig.translateUrl.replace(/\/$/, '')
  return `${base}/${path}`
}

async function request(appState, method, path, body) {
  const token = await appState.refreshTokenIfNeeded()
  const resp = await fetch(serviceUrl(appState, path), {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? {'Content-Type': 'application/json'} : {}),
    },
    ...(body ? {body: JSON.stringify(body)} : {}),
  })
  const result = await resp.json().catch(() => ({}))
  if (!resp.ok) {
    throw new Error(result.error || resp.statusText)
  }
  return result
}

function tokenUserId(appState) {
  return appState?.auth?.claims?.sub ?? null
}

function writeLocal(appState, values) {
  const global = {}
  const tree = {}
  for (const [key, value] of Object.entries(values)) {
    ;(ACCOUNT_TREE_KEYS.includes(key) ? tree : global)[key] = value
  }
  if (Object.keys(global).length) appState.updateSettings(global)
  if (Object.keys(tree).length) appState.updateSettings(tree, true)
}

// Keeps the device's synced settings and the account's in step for one
// signed-in session: `start` brings the account's settings to the device,
// `settingsChanged` saves the user's later changes to the account.
export class AccountPrefsSync {
  constructor(appState) {
    this.appState = appState
    this.known = null
    this.userId = null
    this.ready = Promise.resolve()
    this._saving = Promise.resolve()
    window.addEventListener('bookmarks:changed', () => this.bookmarksChanged())
  }

  start(appState = this.appState) {
    this.appState = appState
    const userId = tokenUserId(appState)
    if (!accountPrefsAvailable(appState) || !userId || !getTreeId()) {
      return this.ready
    }
    if (userId === this.userId) {
      return this.ready
    }
    this.userId = userId
    this.known = null
    this.ready = this._sync(userId)
    return this.ready
  }

  async _sync(userId) {
    let server
    try {
      server = (await request(this.appState, 'GET', 'prefs')).prefs ?? {}
    } catch {
      // the device's own settings stay in use
      this.userId = null
      return
    }
    if (userId !== this.userId) return
    const lastUser = localStorage.getItem(LAST_USER_KEY)
    const sameUser = !lastUser || lastUser === userId
    const local = pickAccountPrefs(getSettings())
    const {apply, upload, clear} = planAccountSync(server, local, sameUser)
    this.known = {...server}
    if (clear.length) {
      writeLocal(this.appState, Object.fromEntries(clear.map(k => [k, ''])))
    }
    if (Object.keys(apply).length) writeLocal(this.appState, apply)
    const marks = planBookmarkSync(
      server.bookmarks,
      getTreeBookmarks(),
      sameUser
    )
    if (marks.apply) {
      setTreeBookmarks(marks.apply)
      fireEvent(window, 'bookmark:changed')
    }
    if (marks.upload) {
      upload.bookmarks = marks.upload
    }
    localStorage.setItem(LAST_USER_KEY, userId)
    if (Object.keys(upload).length) {
      await this._save(upload)
    }
  }

  // Saves the bookmarks after one was added or removed on this device
  bookmarksChanged() {
    if (!this.known || !this.userId) return
    const local = normalizeBookmarks(getTreeBookmarks())
    if (!sameBookmarks(local, this.known.bookmarks)) {
      this._save({bookmarks: Object.keys(local).length ? local : null})
    }
  }

  // Saves the synced settings the user changed on this device
  settingsChanged(settings) {
    if (!this.known || !this.userId) return
    const changes = changedAccountPrefs(this.known, pickAccountPrefs(settings))
    if (Object.keys(changes).length) {
      this._save(changes)
    }
  }

  _save(changes) {
    const known = {...this.known}
    for (const [key, value] of Object.entries(changes)) {
      if (value) known[key] = value
      else delete known[key]
    }
    this.known = known
    this._saving = this._saving
      .then(() => request(this.appState, 'PUT', 'prefs', {prefs: changes}))
      .catch(() => {})
    return this._saving
  }

  stop() {
    this.userId = null
    this.known = null
    this.ready = Promise.resolve()
  }
}

// For the tree owner: the settings of the users of the tree, keyed by user ID
export async function fetchUsersAccountPrefs(appState) {
  const result = await request(appState, 'GET', 'prefs/users')
  return result.users ?? {}
}

// For the tree owner: changes a user's settings (null removes a setting)
export async function saveUserAccountPrefs(appState, userId, prefs) {
  const result = await request(
    appState,
    'PUT',
    `prefs/users/${encodeURIComponent(userId)}`,
    {prefs}
  )
  return result.prefs ?? {}
}
