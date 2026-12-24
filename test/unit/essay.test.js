import {describe, it, expect, vi} from 'vitest'
import {
  essayFirstImageId,
  essayMarkup,
  essayPlainText,
  essayReferences,
  essaysMentioning,
  headingSlug,
  sectionId,
  objectLabel,
  withEssayCovers,
} from '../../src/essay.js'

const objects = {
  'person:I0042': {label: 'Герш Явлінський', handle: 'h42'},
  'media:O0017': {
    label: 'Метрика',
    handle: 'm17',
    mime: 'image/jpeg',
    checksum: 'abc',
  },
  'media:O0018': {label: '', handle: 'm18', mime: 'image/png', checksum: ''},
}

const dom = htmlString => {
  const div = document.createElement('div')
  div.innerHTML = htmlString
  return div
}

describe('essayReferences', () => {
  it('collects references and media images once each', () => {
    const md = `[[person:I0042]] і [[person:I0042|прадід]], [[source:S0017]]

![Метрика](media:O0017)
![Ще](media:O0017)
![Зовні](https://example.com/a.jpg)`
    expect(essayReferences(md)).toEqual({
      person: ['I0042'],
      source: ['S0017'],
      media: ['O0017'],
    })
  })
})

describe('essayMarkup', () => {
  it('links references with the label or the given text', () => {
    const {html} = essayMarkup(
      '[[person:I0042]] та [[person:I0042|прадід Герш]] і [[person:I9999]]',
      objects
    )
    const links = dom(html).querySelectorAll('a.ref')
    expect(
      [...links].map(a => [a.getAttribute('href'), a.textContent])
    ).toEqual([
      ['/person/I0042', 'Герш Явлінський'],
      ['/person/I0042', 'прадід Герш'],
    ])
    expect(dom(html).querySelector('span.ref.missing').textContent).toBe(
      'I9999'
    )
  })

  it('shows one image as a figure and several side by side', () => {
    const one = dom(essayMarkup('![Метрика 1910](media:O0017)', objects).html)
    expect(one.querySelector('.gallery')).toBeNull()
    const img = one.querySelector('figure grampsjs-img')
    expect(img.getAttribute('handle')).toBe('m17')
    expect(one.querySelector('figcaption').textContent).toBe('Метрика 1910')
    expect(one.querySelector('figure a').getAttribute('href')).toBe(
      '/media/O0017'
    )

    const two = dom(
      essayMarkup('![A](media:O0017)\n![B](media:O0018)', objects).html
    )
    expect(two.querySelectorAll('.gallery figure')).toHaveLength(2)
  })

  it('shows a placeholder for an unknown image', () => {
    const div = dom(essayMarkup('![Нема](media:O0404)', objects).html)
    expect(div.querySelector('figure.missing').textContent).toContain('O0404')
  })

  it('makes callouts of marked quotes', () => {
    const div = dom(
      essayMarkup(
        '> [!NOTE] **Що встановлено.** Родину простежено.\n\n> [!WARNING]\n> Слабке місце.\n\n> Звичайна цитата',
        objects
      ).html
    )
    const note = div.querySelector('.callout.note')
    expect(note.querySelector('p strong').textContent).toBe('Що встановлено.')
    expect(note.textContent).not.toContain('[!NOTE]')
    expect(div.querySelector('.callout.warning').textContent.trim()).toBe(
      'Слабке місце.'
    )
    expect(div.querySelector('blockquote').textContent.trim()).toBe(
      'Звичайна цитата'
    )
  })

  it('gives headings ids and lists them in the contents', () => {
    const {html, toc} = essayMarkup(
      '# Вступ\n\n## 1. Герш і Хиня\n\n### Діти\n\n## 1. Герш і Хиня\n\n#### Дрібниця',
      objects
    )
    expect(toc).toEqual([
      {id: '1-герш-і-хиня', text: '1. Герш і Хиня', level: 2},
      {id: 'діти', text: 'Діти', level: 3},
      {id: '1-герш-і-хиня-2', text: '1. Герш і Хиня', level: 2},
    ])
    const div = dom(html)
    expect(div.querySelector('h1')).toBeNull()
    expect(div.querySelector('h2#вступ')).not.toBeNull()
  })

  it('wraps tables so they can scroll', () => {
    const div = dom(essayMarkup('| A | B |\n|---|---|\n| 1 | 2 |').html)
    expect(div.querySelector('div.table > table td').textContent).toBe('1')
  })
})

describe('essayPlainText', () => {
  it('keeps the words and leaves out images and markup', () => {
    expect(
      essayPlainText(
        '## Розділ\n\n> [!NOTE] **Що встановлено.** Про [[person:I0042]].\n\n![Фото](media:O0017)\n\n- один\n- два',
        objects
      )
    ).toBe('Розділ. Що встановлено. Про Герш Явлінський. один два')
  })
})

describe('sectionId', () => {
  const toc = ids => ids.map(id => ({id}))

  it('finds the section, in a translation by its place', () => {
    const original = toc(['вступ', 'війна'])
    expect(sectionId('війна', original)).toBe('війна')
    expect(sectionId('війна', toc(['intro', 'war']), original)).toBe('war')
    expect(sectionId('війна', toc(['intro']), original)).toBe('')
    expect(sectionId('інше', original)).toBe('')
    expect(sectionId('', original)).toBe('')
  })
})

describe('headingSlug', () => {
  it('keeps letters of any script and makes ids unique', () => {
    const used = new Set()
    expect(headingSlug('Що встановлено?', used)).toBe('що-встановлено')
    expect(headingSlug('Що встановлено!', used)).toBe('що-встановлено-2')
    expect(headingSlug('!!!', used)).toBe('section')
  })
})

describe('objectLabel', () => {
  it('names people, families and sources', () => {
    const p = {name_given: 'Герш', name_surname: 'Явлінський'}
    expect(objectLabel('person', {profile: p})).toBe('Герш Явлінський')
    expect(
      objectLabel('family', {
        profile: {father: p, mother: {name_given: 'Хиня'}},
      })
    ).toBe('Герш Явлінський і Хиня')
    expect(objectLabel('source', {title: 'Метрики'})).toBe('Метрики')
  })
})

describe('essay covers', () => {
  const post = (handle, text, mediaList = []) => ({
    handle,
    media_list: mediaList,
    note_list: ['n'],
    extended: {notes: [{handle: 'n', text: {string: text}}]},
  })

  it('finds the first media image of the essay', () => {
    expect(
      essayFirstImageId('Текст\n\n![a](https://x/y.jpg) ![b](media:O2)')
    ).toBe('O2')
    expect(essayFirstImageId('Без фото')).toBe('')
  })

  it('adds the first image to posts without media of their own', async () => {
    const posts = [
      post('a', '![x](media:O1)'),
      post('b', '![x](media:O2)', [{ref: 'own'}]),
      post('c', 'Без фото'),
    ]
    const apiGet = vi.fn().mockResolvedValue({
      data: [
        {handle: 'h1', gramps_id: 'O1', mime: 'image/jpeg', checksum: 'c'},
      ],
    })
    const result = await withEssayCovers({apiGet}, posts)
    expect(apiGet).toHaveBeenCalledOnce()
    expect(decodeURIComponent(apiGet.mock.calls[0][0])).toContain('"O1"')
    expect(result[0].essayCover).toEqual({
      handle: 'h1',
      mime: 'image/jpeg',
      checksum: 'c',
    })
    expect(result[1]).toBe(posts[1])
    expect(result[2]).toBe(posts[2])
  })

  it('makes no request without essay images', async () => {
    const apiGet = vi.fn()
    const posts = [post('c', 'Без фото')]
    expect(await withEssayCovers({apiGet}, posts)).toBe(posts)
    expect(apiGet).not.toHaveBeenCalled()
  })
})

describe('essays mentioning an object', () => {
  const post = (grampsId, markdown) => ({
    gramps_id: grampsId,
    note_list: ['n'],
    extended: {notes: [{handle: 'n', text: {string: markdown}}]},
  })
  const posts = [
    post('S1', 'Про [[person:I1]] і [[family:F1|родину]].'),
    post('S2', '![Фото](media:O1) і [[person:I2]]'),
    post('S3', 'Просто текст, I1 без посилання.'),
  ]

  it('finds the posts referring to a person or family', () => {
    expect(
      essaysMentioning(posts, 'people', 'I1').map(p => p.gramps_id)
    ).toEqual(['S1'])
    expect(
      essaysMentioning(posts, 'families', 'F1').map(p => p.gramps_id)
    ).toEqual(['S1'])
  })

  it('finds the posts showing a media object', () => {
    expect(
      essaysMentioning(posts, 'media', 'O1').map(p => p.gramps_id)
    ).toEqual(['S2'])
  })

  it('finds nothing for other objects or IDs', () => {
    expect(essaysMentioning(posts, 'people', 'I9')).toEqual([])
    expect(essaysMentioning(posts, 'notes', 'I1')).toEqual([])
    expect(essaysMentioning(posts, 'people', '')).toEqual([])
  })

  it('does not count a post mentioning itself', () => {
    const self = [post('S5', 'Див. [[source:S5]] і [[source:S0]]')]
    expect(essaysMentioning(self, 'sources', 'S5')).toEqual([])
    expect(essaysMentioning(self, 'sources', 'S0')).toHaveLength(1)
  })
})
