import {describe, it, expect} from 'vitest'
import {
  blogCover,
  blogExcerpt,
} from '../../src/components/GrampsjsBlogCarousel.js'

const post = text => ({
  note_list: ['n1'],
  extended: {notes: [{handle: 'n1', text: {string: text}}]},
})

describe('blogExcerpt', () => {
  it('is the whole text when it is short', () => {
    expect(blogExcerpt(post('  A short\n text. '))).toBe('A short text.')
  })

  it('cuts a long text at a word and marks the cut', () => {
    const words = Array.from({length: 60}, (_, i) => `word${i}`).join(' ')
    const excerpt = blogExcerpt(post(words), 50)
    expect(excerpt.endsWith(' …')).toBe(true)
    expect(excerpt.length).toBeLessThanOrEqual(52)
    expect(words.startsWith(excerpt.slice(0, -2))).toBe(true)
  })

  it('is empty without a note', () => {
    expect(blogExcerpt({})).toBe('')
  })
})

describe('blogCover', () => {
  it('is the first image of the post with its crop', () => {
    const source = {
      media_list: [
        {ref: 'video', rect: []},
        {ref: 'photo', rect: [10, 10, 90, 90]},
      ],
      extended: {
        media: [
          {handle: 'video', mime: 'video/mp4'},
          {handle: 'photo', mime: 'image/jpeg'},
        ],
      },
    }
    expect(blogCover(source)).toEqual({
      obj: {handle: 'photo', mime: 'image/jpeg'},
      rect: [10, 10, 90, 90],
    })
  })

  it('is null without an image', () => {
    expect(blogCover({media_list: [], extended: {media: []}})).toBeNull()
  })
})
