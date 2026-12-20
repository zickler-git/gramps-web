import {describe, it, expect} from 'vitest'
import {
  languageName,
  postLanguage,
  postTranslations,
  postVersionFor,
  postVersions,
  staleTranslations,
  translationNoteLanguage,
  versionForLanguage,
  withTranslationAttributes,
  withTranslationRequests,
} from '../../src/blogTranslations.js'
import {blogPostNote} from '../../src/blog.js'

const text = string => ({_class: 'StyledText', string, tags: []})

const original = {handle: 'n1', type: 'General', text: text('Оригінал')}
const english = {
  handle: 'n2',
  type: 'Translation: en',
  text: text('English'),
  private: false,
}
const russian = {handle: 'n3', type: 'Translation: ru', text: text('Русский')}

const source = {
  handle: 's1',
  title: 'Назва',
  private: false,
  tag_list: ['blog'],
  note_list: ['n2', 'n1', 'n3'],
  attribute_list: [
    {_class: 'SrcAttribute', type: 'Date', value: '2026-12-20'},
    {_class: 'SrcAttribute', type: 'Language', value: 'uk'},
    {_class: 'SrcAttribute', type: 'Title: en', value: 'Title'},
  ],
  extended: {notes: [original, english, russian]},
}

const sourcePut = data => ({
  method: 'PUT',
  url: '/api/sources/s1',
  data: {_class: 'Source', ...data},
})

describe('post translations', () => {
  it('reads the language of translation notes', () => {
    expect(translationNoteLanguage(english)).toBe('en')
    expect(
      translationNoteLanguage({type: {string: 'Translation: pt_BR'}})
    ).toBe('pt_BR')
    expect(translationNoteLanguage(original)).toBe('')
  })

  it('keeps translations out of the post note', () => {
    expect(blogPostNote(source)).toBe(original)
  })

  it('lists the original and translations with their titles', () => {
    expect(postLanguage(source)).toBe('uk')
    expect(postTranslations(source).map(t => [t.lang, t.title])).toEqual([
      ['en', 'Title'],
      ['ru', ''],
    ])
    const versions = postVersions(source, original)
    expect(versions.map(v => [v.lang, v.title, v.markdown])).toEqual([
      ['uk', 'Назва', 'Оригінал'],
      ['en', 'Title', 'English'],
      ['ru', 'Назва', 'Русский'],
    ])
  })

  it('shows the version in the interface language', () => {
    const versions = postVersions(source, original)
    expect(versionForLanguage(versions, 'en').lang).toBe('en')
    expect(versionForLanguage(versions, 'en_GB').lang).toBe('en')
    expect(versionForLanguage(versions, 'ru').lang).toBe('ru')
    expect(versionForLanguage(versions, 'de').lang).toBe('uk')
  })

  it('writes the language and titles as attributes', () => {
    const attributes = withTranslationAttributes(source.attribute_list, {
      language: 'uk',
      translations: [
        {lang: 'de', title: ' Titel '},
        {lang: 'ru', title: ''},
      ],
    })
    expect(attributes.map(a => [a.type, a.value])).toEqual([
      ['Date', '2026-12-20'],
      ['Language', 'uk'],
      ['Title: de', 'Titel'],
    ])
  })
})

describe('saving translations', () => {
  const data = translations => ({
    language: 'uk',
    private: false,
    translations,
  })

  it('adds new translations before the post refers to them', () => {
    const requests = withTranslationRequests(
      [sourcePut({...source, extended: undefined})],
      source,
      data([
        {lang: 'en', title: 'Title', text: english.text},
        {lang: 'ru', title: '', text: russian.text},
        {lang: 'de', title: 'Titel', text: text('Deutsch')},
      ])
    )
    expect(requests.map(r => r.method)).toEqual(['POST', 'PUT'])
    const [post, put] = requests
    expect(post.data.type).toBe('Translation: de')
    expect(post.data.tag_list).toEqual(['blog'])
    expect(put.data.note_list).toEqual(['n1', 'n2', 'n3', post.data.handle])
    expect(
      put.data.attribute_list.find(a => a.type === 'Title: de').value
    ).toBe('Titel')
  })

  it('updates changed translations and deletes removed ones after', () => {
    const requests = withTranslationRequests(
      [sourcePut(source)],
      source,
      data([{lang: 'en', title: 'Title', text: text('English, revised')}])
    )
    expect(requests.map(r => [r.method, r.url])).toEqual([
      ['PUT', '/api/sources/s1'],
      ['PUT', '/api/notes/n2'],
      ['DELETE', '/api/notes/n3'],
    ])
    expect(requests[0].data.note_list).toEqual(['n1', 'n2'])
    expect(requests[1].data.text.string).toBe('English, revised')
  })

  it('makes translations private before a private post', () => {
    const requests = withTranslationRequests(
      [sourcePut({...source, private: true})],
      source,
      {...data([{lang: 'en', title: '', text: english.text}]), private: true}
    )
    expect(requests.map(r => r.url)).toEqual([
      '/api/notes/n2',
      '/api/sources/s1',
      '/api/notes/n3',
    ])
    expect(requests[0].data.private).toBe(true)
  })

  it('drops empty translations and leaves other requests alone', () => {
    const before = {method: 'POST', url: '/api/notes/', data: {}}
    const requests = withTranslationRequests(
      [before, sourcePut(source)],
      source,
      data([
        {lang: 'en', title: 'Title', text: english.text},
        {lang: 'ru', title: '', text: text('  ')},
      ])
    )
    expect(requests[0]).toBe(before)
    expect(requests.map(r => r.method)).toEqual(['POST', 'PUT', 'DELETE'])
  })

  it('changes nothing without translation data', () => {
    const requests = [sourcePut(source)]
    expect(withTranslationRequests(requests, source, {})).toBe(requests)
  })
})

describe('language names', () => {
  it('names languages in the interface language', () => {
    expect(languageName('en', 'en')).toBe('English')
    expect(languageName('uk', 'uk')).toBe('Українська')
    expect(languageName('', 'en')).toBe('')
  })
})

describe('posts in the reader language', () => {
  it('gives the title and text in the reader language', () => {
    expect(postVersionFor(source, 'en')).toMatchObject({
      title: 'Title',
      markdown: 'English',
    })
    expect(postVersionFor(source, 'de')).toMatchObject({
      title: 'Назва',
      markdown: 'Оригінал',
    })
    expect(postVersionFor({title: 'Без нотаток'}, 'en').title).toBe(
      'Без нотаток'
    )
  })
})

describe('stale translations', () => {
  const form = (values = {}) => ({
    title: 'Назва',
    text: original.text,
    translations: [
      {lang: 'en', title: 'Title', text: english.text},
      {lang: 'ru', title: '', text: russian.text},
    ],
    ...values,
  })

  it('are none while the original is unchanged', () => {
    expect(staleTranslations(source, form())).toEqual([])
  })

  it('are the unchanged translations of a changed original', () => {
    expect(
      staleTranslations(source, form({text: text('Новий текст')}))
    ).toEqual(['en', 'ru'])
    expect(staleTranslations(source, form({title: 'Нова назва'}))).toEqual([
      'en',
      'ru',
    ])
  })

  it('leave out translations changed or added in the same edit', () => {
    const data = form({
      text: text('Новий текст'),
      translations: [
        {lang: 'en', title: 'Title', text: text('New text')},
        {lang: 'ru', title: '', text: russian.text},
        {lang: 'de', title: '', text: text('Neu')},
      ],
    })
    expect(staleTranslations(source, data)).toEqual(['ru'])
  })
})

describe('machine translations', () => {
  const german = {
    handle: 'n4',
    type: 'Machine translation: de',
    text: text('Deutsch'),
    private: false,
  }
  const withGerman = {
    ...source,
    note_list: [...source.note_list, 'n4'],
    extended: {notes: [...source.extended.notes, german]},
  }

  it('are translations marked as machine ones', () => {
    expect(translationNoteLanguage(german)).toBe('de')
    expect(blogPostNote(withGerman)).toBe(original)
    const versions = postVersions(withGerman, original)
    expect(versions.map(v => [v.lang, Boolean(v.machine)])).toEqual([
      ['uk', false],
      ['en', false],
      ['ru', false],
      ['de', true],
    ])
  })

  it('become reviewed when a person marks them so', () => {
    const requests = withTranslationRequests(
      [sourcePut(withGerman)],
      withGerman,
      {
        language: 'uk',
        private: false,
        translations: [
          {lang: 'en', title: 'Title', text: english.text, machine: false},
          {lang: 'ru', title: '', text: russian.text, machine: false},
          {lang: 'de', title: '', text: german.text, machine: false},
        ],
      }
    )
    const put = requests.find(r => r.url === '/api/notes/n4')
    expect(put.data.type).toBe('Translation: de')
    expect(requests.some(r => r.url === '/api/notes/n2')).toBe(false)
  })

  it('stay machine ones while not reviewed', () => {
    const requests = withTranslationRequests(
      [sourcePut(withGerman)],
      withGerman,
      {
        language: 'uk',
        private: false,
        translations: [
          {lang: 'en', title: 'Title', text: english.text, machine: false},
          {lang: 'ru', title: '', text: russian.text, machine: false},
          {lang: 'de', title: '', text: text('Deutsch, neu'), machine: true},
          {lang: 'pl', title: '', text: text('Polski'), machine: true},
        ],
      }
    )
    expect(requests.find(r => r.url === '/api/notes/n4').data.type).toBe(
      'Machine translation: de'
    )
    expect(requests.find(r => r.method === 'POST').data.type).toBe(
      'Machine translation: pl'
    )
  })
})
