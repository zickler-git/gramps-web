import {describe, it, expect, afterEach, beforeEach} from 'vitest'
import '../../src/components/GrampsjsMainMenu.js'
import {getInitialAppState} from '../../src/appState.js'

function appState({page = '', permissions = {}} = {}) {
  const initial = getInitialAppState()
  return {
    ...initial,
    path: {page, pageId: '', pageId2: ''},
    treeConfig: {},
    permissions: {...initial.permissions, canViewPrivate: true, ...permissions},
    i18n: {strings: {}, lang: 'en'},
    frontendConfig: {translateUrl: 'https://example.org/translate'},
    auth: {claims: {sub: 'user1'}},
  }
}

async function mount(props) {
  const el = document.createElement('grampsjs-main-menu')
  Object.assign(el, props)
  // the chat entry needs chat access; the test forces it on
  Object.defineProperty(el, 'canUseChat', {get: () => true})
  document.body.appendChild(el)
  await el.updateComplete
  return el
}

const ids = menu =>
  [...menu.shadowRoot.querySelectorAll('a')].map(a => a.id.slice(4))
const toggle = menu => menu.shadowRoot.querySelector('#nav-more')

const MAIN = [
  'home',
  'updates',
  'guide',
  'blog',
  'tree',
  'timeline',
  'map',
  'bookmarks',
  'tasks',
  'chat',
]
const MORE = [
  'media',
  'lists',
  'dna',
  'recent',
  'revisions',
  'reports',
  'export',
]

beforeEach(() => localStorage.removeItem('grampsjs_menu_more'))
afterEach(() => {
  document.body.innerHTML = ''
  localStorage.removeItem('grampsjs_menu_more')
})

describe('main menu', () => {
  it('shows the main entries in order and hides the rest under More', async () => {
    const menu = await mount({appState: appState({page: 'home'})})
    expect(ids(menu)).toEqual(MAIN)
    expect(toggle(menu).getAttribute('aria-expanded')).toBe('false')
    expect(toggle(menu).textContent.trim()).toBe('More')
  })

  it('opens More on click and remembers it', async () => {
    const menu = await mount({appState: appState({page: 'home'})})
    toggle(menu).click()
    await menu.updateComplete
    expect(ids(menu)).toEqual([...MAIN, ...MORE])
    expect(toggle(menu).getAttribute('aria-expanded')).toBe('true')
    expect(localStorage.getItem('grampsjs_menu_more')).toBe('1')

    document.body.innerHTML = ''
    const again = await mount({appState: appState({page: 'home'})})
    expect(ids(again)).toEqual([...MAIN, ...MORE])
  })

  it('keeps More open on one of its pages, with the entry selected', async () => {
    const menu = await mount({appState: appState({page: 'revision'})})
    expect(ids(menu)).toEqual([...MAIN, ...MORE])
    expect(
      menu.shadowRoot
        .querySelector('#nav-revisions')
        .getAttribute('aria-current')
    ).toBe('page')
  })

  it('leaves out entries the user cannot use', async () => {
    localStorage.setItem('grampsjs_menu_more', '1')
    const menu = await mount({
      appState: appState({page: 'home', permissions: {canViewPrivate: false}}),
    })
    expect(ids(menu)).not.toContain('revisions')
  })
})
