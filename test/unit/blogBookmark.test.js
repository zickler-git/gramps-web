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

  it('has the bookmark button before "Print / PDF"', async () => {
    const el = await renderPost()
    const buttons = [
      ...el.shadowRoot.querySelectorAll('.buttons md-text-button'),
    ]
    expect(buttons.map(b => b.textContent.trim())).toEqual([
      'Bookmark this',
      'Print / PDF',
    ])
  })

  it('adds and removes the essay under the blog bookmarks', async () => {
    const el = await renderPost()
    const button = el.shadowRoot.querySelector('md-text-button.bookmark')
    button.click()
    await el.updateComplete
    expect(getTreeBookmarks()).toEqual({blog: ['post-handle']})
    expect(button.textContent.trim()).toBe('Remove bookmark')
    button.click()
    await el.updateComplete
    expect(getTreeBookmarks()).toEqual({blog: []})
    expect(button.textContent.trim()).toBe('Bookmark this')
  })
})
