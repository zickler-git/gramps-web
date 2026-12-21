import {describe, it, expect, afterEach} from 'vitest'
import '../../src/components/GrampsjsStatistics.js'
import {getInitialAppState} from '../../src/appState.js'

async function mount(data) {
  const el = document.createElement('grampsjs-statistics')
  el.appState = {...getInitialAppState(), i18n: {strings: {}, lang: 'en'}}
  el.data = data
  document.body.appendChild(el)
  await el.updateComplete
  return el
}

describe('grampsjs-statistics', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  // Safari spread the row links of a table across the page, so every tap
  // opened the media list; each row is now a link of its own in a list
  it('renders one link per type, with its count inside, and no table', async () => {
    const el = await mount({people: 334, families: 119, media: 367})
    const root = el.shadowRoot
    expect(root.querySelector('table')).toBeNull()
    const links = [...root.querySelectorAll('li > a')]
    expect(links.map(a => a.getAttribute('href'))).toEqual([
      '/people',
      '/families',
      '/medialist',
    ])
    expect(links[2].querySelector('.number').textContent.trim()).toBe('367')
  })
})
