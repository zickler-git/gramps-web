import {describe, it, expect} from 'vitest'
import {
  canTranslateNote,
  noteOriginalHandle,
  noteTranslations,
  translationFor,
  translationHtml,
} from '../../src/noteTranslations.js'

const original = {
  handle: 'orig',
  gramps_id: 'N0001',
  type: 'General',
  text: {string: 'Народився в Черкасах.', tags: []},
  backlinks: {note: ['tr1', 'other']},
}
const translationNote = (handle, type, target = 'orig') => ({
  handle,
  type,
  text: {
    string: 'Born in Cherkasy.\n\nOriginal: N0001',
    tags: [
      {
        name: 'link',
        value: `gramps://Note/handle/${target}`,
        ranges: [[29, 34]],
      },
    ],
  },
})

describe('note translations', () => {
  it('are the translation notes that link to the note', () => {
    const notes = [
      translationNote('tr1', 'Machine translation: en'),
      translationNote('tr2', 'Translation: de'),
      translationNote('tr3', 'Translation: pl', 'elsewhere'),
      {...translationNote('other', 'General')},
    ]
    expect(noteOriginalHandle(notes[0])).toBe('orig')
    expect(noteOriginalHandle(notes[3])).toBe('')
    const found = noteTranslations(original, notes)
    expect(found.map(t => [t.lang, t.machine])).toEqual([
      ['en', true],
      ['de', false],
    ])
    expect(translationFor(found, 'en_GB').lang).toBe('en')
    expect(translationFor(found, 'de').lang).toBe('de')
    expect(translationFor(found, 'uk')).toBe(null)
  })

  it('are offered for notes in another script or language', () => {
    expect(canTranslateNote(original, 'en')).toBe(true)
    expect(canTranslateNote(original, 'uk')).toBe(false)
    expect(
      canTranslateNote(
        {
          ...original,
          text: {string: 'He was born in Cherkasy and died in Berlin.'},
        },
        'uk'
      )
    ).toBe(true)
    expect(canTranslateNote({...original, text: {string: 'Born.'}}, 'en')).toBe(
      false
    )
  })

  it('are shown without the line linking the original', () => {
    expect(translationHtml('<div><p>Born.</p><p>Original: </p></div>')).toBe(
      '<div><p>Born.</p></div>'
    )
    expect(translationHtml('<p>Born.<br>Original: N0001</p>')).toBe(
      '<p>Born.</p>'
    )
    expect(
      translationHtml(
        '<p>Born in <a href="/person/I0001">Cherkasy</a>.</p><p>Original: <a href="/note/N0001">N0001</a></p>'
      )
    ).toBe('<p>Born in <a href="/person/I0001">Cherkasy</a>.</p>')
  })
})
