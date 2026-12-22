// Time on the site by section, for the tree owner's overview. While the tab
// is on screen and the user did something in the last few minutes, the site
// tells the family's service (translateUrl/activity) every half minute which
// section they are in; the service adds it up per account and day.

export const ACTIVITY_BEAT_MS = 30 * 1000
// reading or listening without touching anything still counts this long
export const ACTIVITY_IDLE_MS = 5 * 60 * 1000

// The sections in the order of the overview
export const ACTIVITY_SECTIONS = [
  'home',
  'blog',
  'tree',
  'media',
  'map',
  'chat',
  'guide',
  'other',
]

export const ACTIVITY_SECTION_LABELS = {
  home: 'Home',
  blog: 'Blog',
  tree: 'Family Tree',
  media: 'Media',
  map: 'Map',
  chat: 'AI Assistant',
  guide: 'Site Instruction',
  other: 'Activity: other',
}

const TREE_PAGES = new Set([
  'tree',
  'person',
  'family',
  'event',
  'place',
  'source',
  'citation',
  'repository',
  'note',
  'people',
  'families',
  'events',
  'places',
  'sources',
  'citations',
  'repositories',
  'notes',
  'timeline',
  'dna-matches',
  'dna-chromosome',
  'ydna',
  'anniversaries',
])

// The section of a page of the site
export function activitySection(page) {
  if (!page || page === 'home') return 'home'
  if (page === 'blog' || page === 'newblogpost') return 'blog'
  if (TREE_PAGES.has(page)) return 'tree'
  if (page === 'medialist' || page === 'media') return 'media'
  if (page === 'map') return 'map'
  if (page === 'chat') return 'chat'
  if (page === 'guide') return 'guide'
  return 'other'
}

function serviceUrl(appState, path) {
  const base = appState?.frontendConfig?.translateUrl
  return base ? `${base.replace(/\/$/, '')}/${path}` : ''
}

const INTERACTION_EVENTS = [
  'pointerdown',
  'pointermove',
  'keydown',
  'wheel',
  'scroll',
  'touchstart',
]

// Sends the current section every ACTIVITY_BEAT_MS while the user is active
export class ActivityTracker {
  // getAppState returns the app's current state
  constructor(getAppState, {now = () => Date.now()} = {}) {
    this.getAppState = getAppState
    this.now = now
    this.lastInteraction = now()
    this._timer = null
    this._onInteraction = () => {
      this.lastInteraction = this.now()
    }
  }

  start() {
    if (this._timer) return
    for (const type of INTERACTION_EVENTS) {
      window.addEventListener(type, this._onInteraction, {
        passive: true,
        capture: true,
      })
    }
    this.lastInteraction = this.now()
    this._timer = setInterval(() => this.beat(), ACTIVITY_BEAT_MS)
  }

  stop() {
    clearInterval(this._timer)
    this._timer = null
    for (const type of INTERACTION_EVENTS) {
      window.removeEventListener(type, this._onInteraction, {capture: true})
    }
  }

  isActive() {
    return (
      document.visibilityState === 'visible' &&
      this.now() - this.lastInteraction < ACTIVITY_IDLE_MS
    )
  }

  async beat() {
    const appState = this.getAppState()
    const url = serviceUrl(appState, 'activity')
    if (!url || !appState?.auth?.claims?.sub || !this.isActive()) {
      return false
    }
    try {
      const token = await appState.refreshTokenIfNeeded()
      await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({section: activitySection(appState.path?.page)}),
      })
      return true
    } catch {
      return false
    }
  }
}

// For the tree owner: time by section of the users of the tree over the
// last `days` days, {users: {userId: {sections, days, lastSeen}}, days}
export async function fetchActivity(appState, days) {
  const token = await appState.refreshTokenIfNeeded()
  const resp = await fetch(`${serviceUrl(appState, 'activity')}?days=${days}`, {
    headers: {Authorization: `Bearer ${token}`},
  })
  const result = await resp.json().catch(() => ({}))
  if (!resp.ok) {
    throw new Error(result.error || resp.statusText)
  }
  return result
}

export function activityAvailable(appState) {
  return !!appState?.frontendConfig?.translateUrl
}
