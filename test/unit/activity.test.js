import {describe, it, expect, vi, afterEach} from 'vitest'
import {
  activitySection,
  ActivityTracker,
  ACTIVITY_IDLE_MS,
} from '../../src/activity.js'
import {
  formatDuration,
  activityTotals,
} from '../../src/components/GrampsjsActivity.js'

describe('activitySection', () => {
  it('groups the pages of the site into sections', () => {
    expect(activitySection('home')).toBe('home')
    expect(activitySection('blog')).toBe('blog')
    expect(activitySection('person')).toBe('tree')
    expect(activitySection('tree')).toBe('tree')
    expect(activitySection('timeline')).toBe('tree')
    expect(activitySection('medialist')).toBe('media')
    expect(activitySection('map')).toBe('map')
    expect(activitySection('chat')).toBe('chat')
    expect(activitySection('guide')).toBe('guide')
    expect(activitySection('settings')).toBe('other')
  })
})

describe('formatDuration', () => {
  it('gives minutes, then hours and minutes', () => {
    expect(formatDuration(600, 'en')).toBe('10 min')
    expect(formatDuration(8100, 'en')).toBe('2 hr 15 min')
    expect(formatDuration(7200, 'en')).toBe('2 hr')
  })
})

describe('activityTotals', () => {
  it('adds up the sections of all users', () => {
    const totals = activityTotals({
      a: {sections: {blog: 60, map: 30}},
      b: {sections: {blog: 30}},
    })
    expect(totals.blog).toBe(90)
    expect(totals.map).toBe(30)
    expect(totals.chat).toBe(0)
  })
})

describe('ActivityTracker', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  function setup(page = 'map') {
    let now = 1000000
    globalThis.fetch = vi.fn(async () => ({ok: true, json: async () => ({})}))
    const appState = {
      frontendConfig: {translateUrl: 'https://example.org/translate'},
      auth: {claims: {sub: 'user-a'}},
      path: {page},
      refreshTokenIfNeeded: async () => 'token',
    }
    const tracker = new ActivityTracker(() => appState, {now: () => now})
    return {tracker, advance: ms => (now += ms)}
  }

  it('sends the section while the user is active', async () => {
    const {tracker} = setup('blog')
    expect(await tracker.beat()).toBe(true)
    const [url, options] = globalThis.fetch.mock.calls[0]
    expect(url).toBe('https://example.org/translate/activity')
    expect(JSON.parse(options.body)).toEqual({section: 'blog'})
  })

  it('stops counting after a while without activity', async () => {
    const {tracker, advance} = setup()
    advance(ACTIVITY_IDLE_MS + 1)
    expect(await tracker.beat()).toBe(false)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('does not count a tab in the background', async () => {
    const {tracker} = setup()
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    expect(await tracker.beat()).toBe(false)
  })
})
