import {describe, it, expect, beforeEach, afterEach, vi} from 'vitest'
import {
  planAccountSync,
  changedAccountPrefs,
  pickAccountPrefs,
  AccountPrefsSync,
  planBookmarkSync,
} from '../../src/accountPrefs.js'
import {
  addBookmark,
  deleteBookmark,
  getSettings,
  getTreeBookmarks,
  updateSettings,
} from '../../src/api.js'

describe('planAccountSync', () => {
  it("applies the account's values over the device's", () => {
    const plan = planAccountSync(
      {lang: 'uk', homePerson: 'I0015'},
      {lang: 'en', homePerson: 'I0015', theme: 'dark'}
    )
    expect(plan.apply).toEqual({lang: 'uk'})
    expect(plan.upload).toEqual({theme: 'dark'})
    expect(plan.clear).toEqual([])
  })

  it("never hands one account's home person to another", () => {
    const plan = planAccountSync({}, {lang: 'uk', homePerson: 'I0001'}, false)
    expect(plan.upload).toEqual({})
    expect(plan.clear).toEqual(['homePerson'])
    expect(plan.apply).toEqual({})
  })
})

describe('planBookmarkSync', () => {
  it("keeps both the account's and the device's bookmarks", () => {
    const plan = planBookmarkSync(
      {people: ['a']},
      {people: ['b'], families: ['f']}
    )
    expect(plan.apply).toEqual({people: ['a', 'b'], families: ['f']})
    expect(plan.upload).toEqual({people: ['a', 'b'], families: ['f']})
  })

  it("replaces another account's bookmarks", () => {
    const plan = planBookmarkSync({people: ['a']}, {people: ['b']}, false)
    expect(plan.apply).toEqual({people: ['a']})
    expect(plan.upload).toBeNull()
  })

  it('changes nothing when both agree', () => {
    expect(planBookmarkSync({people: ['a']}, {people: ['a']})).toEqual({
      apply: null,
      upload: null,
    })
  })
})

describe('changedAccountPrefs', () => {
  it('lists changed and removed settings only', () => {
    expect(
      changedAccountPrefs(
        {lang: 'uk', theme: 'dark'},
        {lang: 'ru', homePerson: 'I0002'}
      )
    ).toEqual({lang: 'ru', theme: null, homePerson: 'I0002'})
  })

  it('ignores settings that are not synced', () => {
    expect(pickAccountPrefs({lang: 'uk', columns: {a: 1}})).toEqual({
      lang: 'uk',
    })
  })
})

describe('AccountPrefsSync', () => {
  let calls
  let server

  function appState(sub = 'user-a') {
    return {
      frontendConfig: {translateUrl: 'https://example.org/translate'},
      auth: {claims: {sub}},
      refreshTokenIfNeeded: async () => 'token',
      updateSettings,
    }
  }

  beforeEach(() => {
    localStorage.clear()
    // a token of the tree "tree1"
    const claims = btoa(JSON.stringify({tree: 'tree1', sub: 'user-a'}))
    localStorage.setItem('access_token', `x.${claims}.y`)
    calls = []
    server = {}
    globalThis.fetch = vi.fn(async (url, options = {}) => {
      const method = options.method ?? 'GET'
      calls.push({method, url, body: options.body && JSON.parse(options.body)})
      if (method === 'PUT') {
        const {prefs} = JSON.parse(options.body)
        for (const [k, v] of Object.entries(prefs)) {
          if (v) server[k] = v
          else delete server[k]
        }
      }
      return {ok: true, json: async () => ({prefs: {...server}})}
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("brings the account's settings to a new device", async () => {
    server = {lang: 'ru', homePerson: 'I0042'}
    updateSettings({lang: 'en'})
    const sync = new AccountPrefsSync(appState())
    await sync.start()
    expect(getSettings().lang).toBe('ru')
    expect(getSettings().homePerson).toBe('I0042')
    expect(calls.filter(c => c.method === 'PUT')).toHaveLength(0)
  })

  it("saves the device's settings to an account that has none", async () => {
    updateSettings({lang: 'uk', theme: 'dark'})
    const sync = new AccountPrefsSync(appState())
    await sync.start()
    expect(server).toEqual({lang: 'uk', theme: 'dark'})
  })

  it('saves later changes of synced settings only', async () => {
    server = {lang: 'uk'}
    const sync = new AccountPrefsSync(appState())
    await sync.start()
    updateSettings({lang: 'de', columns: {x: 1}})
    sync.settingsChanged(getSettings())
    await sync._saving
    const puts = calls.filter(c => c.method === 'PUT')
    expect(puts).toHaveLength(1)
    expect(puts[0].body).toEqual({prefs: {lang: 'de'}})
    sync.settingsChanged(getSettings())
    await sync._saving
    expect(calls.filter(c => c.method === 'PUT')).toHaveLength(1)
  })

  it("clears another account's home person on a shared device", async () => {
    updateSettings({homePerson: 'I0001'}, true)
    localStorage.setItem('grampsjs_account_prefs_user', 'user-b')
    const sync = new AccountPrefsSync(appState('user-a'))
    await sync.start()
    expect(getSettings().homePerson).toBeFalsy()
    expect(server).toEqual({})
  })

  it('keeps the device settings when the service is unreachable', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error('offline')
    })
    updateSettings({lang: 'pl'})
    const sync = new AccountPrefsSync(appState())
    await sync.start()
    expect(getSettings().lang).toBe('pl')
    sync.settingsChanged(getSettings())
    expect(globalThis.fetch).toHaveBeenCalledTimes(1)
  })

  it("brings the account's bookmarks and saves new ones", async () => {
    server = {bookmarks: {people: ['h1']}}
    const sync = new AccountPrefsSync(appState())
    await sync.start()
    expect(getTreeBookmarks()).toEqual({people: ['h1']})
    addBookmark('people', 'h2')
    await sync._saving
    expect(server.bookmarks).toEqual({people: ['h1', 'h2']})
    deleteBookmark('people', 'h1')
    deleteBookmark('people', 'h2')
    await sync._saving
    expect(server.bookmarks).toBeUndefined()
  })
})
