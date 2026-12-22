import {describe, it, expect, beforeEach} from 'vitest'
import '../../src/components/GrampsjsBlogPost.js'
import {getTreeBookmarks} from '../../src/api.js'

const source = {
  _class: 'Source',
  handle: 'post-handle',
  gramps_id: 'BLOG1',
  title: 'My post',
  tag_list: [],
  note_list: [],
  media_list: [],
  attribute_list: [],
  extended: {notes: []},
}

const appState = {
  i18n: {strings: {}, lang: 'en'},
  settings: {},
  permissions: {},
  frontendConfig: {},
}

async function renderPost() {
  const el = document.createElement('grampsjs-blog-post')
  el.appState = appState
  el.source = source
  document.body.appendChild(el)
  await el.updateComplete
  return el
}

describe('bookmarking an essay', () => {
  beforeEach(() => {
    localStorage.clear()
    const claims = btoa(JSON.stringify({tree: 'tree1'}))
    localStorage.setItem('access_token', `x.${claims}.y`)
    document.body.innerHTML = ''
  })

  it('has the bookmark icon before "Print / PDF", after the date', async () => {
    const el = await renderPost()
    const buttons = el.shadowRoot.querySelector('.date .buttons')
    const bookmark = buttons.querySelector('md-icon-button.bookmark')
    expect(bookmark.getAttribute('aria-label')).toBe('Bookmark this')
    expect(bookmark.textContent.trim()).toBe('')
    expect(bookmark.nextElementSibling.tagName).toBe('GRAMPSJS-TOOLTIP')
    const print = buttons.querySelector('md-text-button.print')
    expect(print.textContent.trim()).toBe('Print / PDF')
  })

  it('adds and removes the essay under the blog bookmarks', async () => {
    const el = await renderPost()
    const button = el.shadowRoot.querySelector('md-icon-button.bookmark')
    button.click()
    await el.updateComplete
    expect(getTreeBookmarks()).toEqual({blog: ['post-handle']})
    expect(button.getAttribute('aria-label')).toBe('Remove bookmark')
    button.click()
    await el.updateComplete
    expect(getTreeBookmarks()).toEqual({blog: []})
    expect(button.getAttribute('aria-label')).toBe('Bookmark this')
  })
})
