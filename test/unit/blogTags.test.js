import {describe, it, expect} from 'vitest'
import {
  blogPostTags,
  filterBlogPostsByTag,
  selectedTagFirst,
} from '../../src/blog.js'

const tags = [
  {handle: 'blog', name: 'Blog'},
  {handle: 'yav', name: 'Явлінські'},
  {handle: 'per', name: 'Перчики'},
  {handle: 'war', name: 'Війна'},
  {handle: 'unused', name: 'Unused'},
]

const posts = [
  {handle: 'a', tag_list: ['blog', 'yav', 'per']},
  {handle: 'b', tag_list: ['blog', 'yav']},
  {handle: 'c', tag_list: ['blog', 'war', 'war']},
  {handle: 'd'},
]

describe('blogPostTags', () => {
  it('counts the tags of the posts without the Blog tag', () => {
    expect(blogPostTags(posts, tags)).toEqual([
      {handle: 'yav', name: 'Явлінські', count: 2},
      {handle: 'war', name: 'Війна', count: 1},
      {handle: 'per', name: 'Перчики', count: 1},
    ])
  })

  it('is empty without tags', () => {
    expect(blogPostTags(posts, undefined)).toEqual([])
    expect(blogPostTags([], tags)).toEqual([])
  })
})

describe('filterBlogPostsByTag', () => {
  it('keeps the posts with the tag', () => {
    expect(filterBlogPostsByTag(posts, 'yav').map(p => p.handle)).toEqual([
      'a',
      'b',
    ])
  })

  it('keeps all posts without a tag', () => {
    expect(filterBlogPostsByTag(posts, '')).toBe(posts)
  })
})

describe('selectedTagFirst', () => {
  const tags = [{handle: 'a'}, {handle: 'b'}, {handle: 'c'}]

  it('puts the selected tag first and keeps the order of the others', () => {
    expect(selectedTagFirst(tags, 'c').map(tag => tag.handle)).toEqual([
      'c',
      'a',
      'b',
    ])
  })

  it('keeps the order without a selected tag', () => {
    expect(selectedTagFirst(tags, '')).toEqual(tags)
    expect(selectedTagFirst(tags, 'x')).toEqual(tags)
  })
})
