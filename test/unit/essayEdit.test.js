import {describe, it, expect} from 'vitest'
import {
  imageMarkup,
  insertBlock,
  insertInline,
  makeHeading,
  referenceMarkup,
  wrapSelection,
} from '../../src/essayEdit.js'

describe('wrapSelection', () => {
  it('wraps the selected text and keeps it selected', () => {
    const r = wrapSelection('a word here', {start: 2, end: 6}, '**', '**', 'x')
    expect(r.text).toBe('a **word** here')
    expect(r.text.slice(r.start, r.end)).toBe('word')
  })

  it('inserts and selects the placeholder without a selection', () => {
    const r = wrapSelection('ab', {start: 1, end: 1}, '*', '*', 'текст')
    expect(r.text).toBe('a*текст*b')
    expect(r.text.slice(r.start, r.end)).toBe('текст')
  })
})

describe('insertBlock', () => {
  it('puts the block between empty lines', () => {
    const r = insertBlock(
      'Перший абзац. Другий.',
      {start: 13, end: 13},
      'BLOCK'
    )
    expect(r.text).toBe('Перший абзац.\n\nBLOCK\n\nДругий.')
    expect(r.start).toBe(r.end)
    expect(r.text.slice(0, r.start)).toBe('Перший абзац.\n\nBLOCK')
  })

  it('does not add more empty lines than needed', () => {
    expect(insertBlock('a\n\nb', {start: 3, end: 3}, 'X').text).toBe(
      'a\n\nX\n\nb'
    )
    expect(insertBlock('', {start: 0, end: 0}, 'X').text).toBe('X\n\n')
  })

  it('selects the given part of the block', () => {
    const r = insertBlock('', {start: 0, end: 0}, '> [!NOTE] Текст', 'Текст')
    expect(r.text.slice(r.start, r.end)).toBe('Текст')
  })
})

describe('insertInline', () => {
  it('replaces the selection and puts the cursor after it', () => {
    const r = insertInline('see X now', {start: 4, end: 5}, '[[person:I1]]')
    expect(r.text).toBe('see [[person:I1]] now')
    expect(r.start).toBe(17)
  })
})

describe('makeHeading', () => {
  it('turns the current line into a heading', () => {
    const r = makeHeading('intro\nГерш і Хиня\nmore', {start: 8, end: 8}, 2)
    expect(r.text).toBe('intro\n## Герш і Хиня\nmore')
  })

  it('changes the level of a heading', () => {
    expect(makeHeading('## Діти', {start: 3, end: 3}, 3).text).toBe('### Діти')
  })

  it('adds a heading on an empty line', () => {
    const r = makeHeading('a\n\n', {start: 3, end: 3}, 2, 'Розділ')
    expect(r.text.slice(r.start, r.end)).toBe('Розділ')
    expect(r.text).toContain('## Розділ')
  })
})

describe('markup', () => {
  it('writes images and references', () => {
    expect(imageMarkup('O1', 'Метрика [1910]')).toBe(
      '![Метрика 1910](media:O1)'
    )
    expect(referenceMarkup('person', 'I42')).toBe('[[person:I42]]')
    expect(referenceMarkup('person', 'I42', 'прадід | Герш')).toBe(
      '[[person:I42|прадід Герш]]'
    )
  })
})

describe('templates', () => {
  it('builds callouts and tables in the given words', async () => {
    const {callout, tableTemplate} = await import('../../src/essayEdit.js')
    expect(callout('NOTE', 'Was feststeht.', 'Text')).toBe(
      '> [!NOTE] **Was feststeht.** Text'
    )
    expect(tableTemplate(['Datum', 'Ereignis', 'Quelle'])).toBe(
      '| Datum | Ereignis | Quelle |\n|---|---|---|\n| | | |'
    )
  })
})
