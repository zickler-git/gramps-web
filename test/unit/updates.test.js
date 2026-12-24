import {describe, it, expect, vi, afterEach} from 'vitest'
import {
  canEditUpdates,
  formatUpdateDate,
  normalizeUpdateLink,
  saveUpdate,
  today,
} from '../../src/updates.js'
import '../../src/components/GrampsjsLatestUpdates.js'
import '../../src/views/GrampsjsViewUpdates.js'
import {getInitialAppState} from '../../src/appState.js'

const ORIGIN = 'https://family.example.org'

const entry = (n, extra = {}) => ({
  id: `id${n}`,
  date: `2026-12-0${n}`,
  title: `Entry ${n}`,
  text: '',
  link: '',
  ...extra,
})

function appState({canEdit = false} = {}) {
  const initial = getInitialAppState()
  return {
    ...initial,
    i18n: {strings: {}, lang: 'en'},
    permissions: {...initial.permissions, canEdit},
    frontendConfig: {translateUrl: 'https://example.org/translate'},
    refreshTokenIfNeeded: async () => 'token',
  }
}

function serve(updates, ok = true) {
  globalThis.fetch = vi.fn(async () => ({
    ok,
    statusText: 'Failed',
    json: async () => (ok ? {updates} : {error: 'Failed'}),
  }))
}

async function mount(tag, props) {
  const el = document.createElement(tag)
  Object.assign(el, props)
  document.body.appendChild(el)
  await el.updateComplete
  await new Promise(resolve => {
    setTimeout(resolve)
  })
  await el.updateComplete
  return el
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('normalizeUpdateLink', () => {
  it('keeps pages of the site as paths', () => {
    expect(normalizeUpdateLink('/blog/S0001', ORIGIN)).toBe('/blog/S0001')
    expect(normalizeUpdateLink(`${ORIGIN}/map?a=1#b`, ORIGIN)).toBe(
      '/map?a=1#b'
    )
  })

  it('keeps web addresses and allows none', () => {
    expect(normalizeUpdateLink('https://example.com/x', ORIGIN)).toBe(
      'https://example.com/x'
    )
    expect(normalizeUpdateLink('  ', ORIGIN)).toBe('')
  })

  it('rejects anything else', () => {
    for (const link of ['javascript:alert(1)', '//evil.org', 'a b', 'blog']) {
      expect(normalizeUpdateLink(link, ORIGIN)).toBe(null)
    }
  })
})

describe('dates and permissions', () => {
  it('formats dates without shifting the day', () => {
    expect(today(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
    expect(formatUpdateDate('2026-12-24', 'en')).toBe('December 24, 2026')
  })

  it('lets editors change the entries', () => {
    expect(canEditUpdates(appState({canEdit: true}))).toBe(true)
    expect(canEditUpdates(appState())).toBe(false)
  })
})

describe('latest updates block', () => {
  const titles = el =>
    [
      ...el.shadowRoot
        .querySelector('grampsjs-update-list')
        .shadowRoot.querySelectorAll('article'),
    ].length

  it('shows the latest three entries', async () => {
    serve([4, 3, 2, 1].map(n => entry(n)))
    const el = await mount('grampsjs-latest-updates', {appState: appState()})
    expect(el.empty).toBe(false)
    expect(titles(el)).toBe(3)
  })

  it('is empty for readers without entries, not for editors', async () => {
    serve([])
    const reader = await mount('grampsjs-latest-updates', {
      appState: appState(),
    })
    expect(reader.empty).toBe(true)
    const editor = await mount('grampsjs-latest-updates', {
      appState: appState({canEdit: true}),
    })
    expect(editor.empty).toBe(false)
  })

  it('stays away when the service fails', async () => {
    serve([], false)
    const el = await mount('grampsjs-latest-updates', {
      appState: appState({canEdit: true}),
    })
    expect(el.empty).toBe(true)
  })

  it('follows a change made on the page', async () => {
    serve([])
    const el = await mount('grampsjs-latest-updates', {appState: appState()})
    serve([entry(1)])
    await saveUpdate(appState(), {date: '2026-12-01', title: 'Entry 1'})
    await el.updateComplete
    expect(el.empty).toBe(false)
  })
})

describe('updates page', () => {
  it('offers editing to editors only', async () => {
    serve([entry(1)])
    const reader = await mount('grampsjs-view-updates', {
      appState: appState(),
      active: true,
    })
    expect(reader.shadowRoot.querySelector('#add')).toBe(null)
    const editor = await mount('grampsjs-view-updates', {
      appState: appState({canEdit: true}),
      active: true,
    })
    expect(editor.shadowRoot.querySelector('#add')).not.toBe(null)
  })
})
