import {describe, it, expect} from 'vitest'
import {
  dateYear,
  founderCandidates,
  personSurnames,
  quickStartFamilies,
  surnameKey,
} from '../../src/quickStart.js'
import {blogTagFromSearch, blogUrlWithTag} from '../../src/blog.js'

const person = (handle, grampsId, surnames, tagList = [], birth = '') => ({
  handle,
  gramps_id: grampsId,
  tag_list: tagList,
  primary_name: {
    first_name: 'X',
    surname_list: surnames.map(surname => ({surname})),
  },
  alternate_names: [],
  profile: {birth: birth ? {date: birth} : {}},
})

describe('surnameKey', () => {
  it('matches Ukrainian, Russian and old spellings', () => {
    expect(surnameKey('Явлінський')).toBe(surnameKey('Явлинский'))
    expect(surnameKey('Евлинський')).toBe(surnameKey('Евлинскій'))
    expect(surnameKey('Винський')).toBe(surnameKey('Винский'))
  })

  it('matches the female forms', () => {
    expect(surnameKey('Явлінська')).toBe(surnameKey('Явлінський'))
    expect(surnameKey('Винская')).toBe(surnameKey('Винский'))
    expect(surnameKey('Смірнова')).toBe(surnameKey('Смірнов'))
  })

  it('keeps different names apart', () => {
    expect(surnameKey('Черкаси')).not.toBe(surnameKey('Черкаський'))
    expect(surnameKey('Перчик')).not.toBe(surnameKey('Перчиков'))
  })
})

describe('personSurnames', () => {
  it('splits variants and reads alternate names', () => {
    const p = person('a', 'I1', ['Липскі (Lipsky)'])
    p.alternate_names = [{surname_list: [{surname: 'Фрімен / Freeman'}]}]
    expect(personSurnames(p)).toEqual(['Липскі', 'Lipsky', 'Фрімен', 'Freeman'])
  })
})

describe('dateYear', () => {
  it('reads the first year', () => {
    expect(dateYear('1914-04-14')).toBe(1914)
    expect(dateYear('між 1725 і 1755')).toBe(1725)
    expect(dateYear('')).toBe(Infinity)
  })
})

describe('quickStartFamilies', () => {
  const tags = [
    {handle: 'blog', name: 'Blog'},
    {handle: 'yav', name: 'Явлінський'},
    {handle: 'evl', name: 'Евлинський'},
    {handle: 'per', name: 'Перчик'},
    {handle: 'win', name: 'Винський'},
    {handle: 'cher', name: 'Черкаси'},
    {handle: 'hyp', name: 'Гіпотеза'},
  ]
  const posts = [
    {tag_list: ['blog', 'yav', 'evl', 'cher']},
    {tag_list: ['blog', 'yav', 'per']},
    {tag_list: ['blog', 'per', 'per']},
  ]
  const people = [
    person('m', 'Y0031', ['Явлинский'], ['yav']),
    person('e', 'Y0101', ['Евлинскій']),
    person('n', 'R0053', ['Перчик'], ['per']),
    person('v', 'V0003', ['Винський'], ['win', 'hyp']),
  ]

  it('keeps the tags that are surnames in the tree', () => {
    const {blog} = quickStartFamilies({tags, posts, people})
    expect(blog).toEqual([
      {handle: 'evl', name: 'Евлинський', count: 1},
      {handle: 'per', name: 'Перчик', count: 2},
      {handle: 'yav', name: 'Явлінський', count: 2},
    ])
  })

  it('lists the founders, also of families without posts', () => {
    const {tree} = quickStartFamilies({tags, posts, people})
    expect(tree.map(e => [e.name, e.person.grampsId])).toEqual([
      ['Винський', 'V0003'],
      ['Перчик', 'R0053'],
      ['Явлінський', 'Y0031'],
    ])
  })

  it('names the families of the blog without a founder', () => {
    const {missing} = quickStartFamilies({tags, posts, people})
    expect(missing).toEqual([{handle: 'evl', name: 'Евлинський'}])
  })

  it('is empty without data', () => {
    expect(quickStartFamilies({})).toEqual({blog: [], tree: [], missing: []})
  })
})

describe('founderCandidates', () => {
  it('sorts the people of the surname by year of birth', () => {
    const people = [
      person('a', 'I1', ['Перчик'], [], '1897-09-24'),
      person('b', 'I2', ['Перчик']),
      person('c', 'I3', ['Перчик'], [], '1806'),
      person('d', 'I4', ['Явлінський'], [], '1700'),
    ]
    expect(founderCandidates('Перчик', people).map(p => p.gramps_id)).toEqual([
      'I3',
      'I1',
      'I2',
    ])
  })
})

describe('blog tag address', () => {
  it('round-trips the tag name', () => {
    const url = blogUrlWithTag('Перчик')
    expect(url).toBe('/blog?tag=%D0%9F%D0%B5%D1%80%D1%87%D0%B8%D0%BA')
    expect(blogTagFromSearch(url.slice(5))).toBe('Перчик')
    expect(blogUrlWithTag('')).toBe('/blog')
    expect(blogTagFromSearch('')).toBe('')
  })
})
