import {describe, it, expect} from 'vitest'
import {
  guessLatinLanguage,
  mayNeedTranslation,
  readerScript,
  textScript,
} from '../../src/textLanguage.js'

const uk = 'Гершко народився в Черкасах у родині крамаря.'
const en = 'He was born in Cherkasy and died in New York in 1950.'
const de = 'Er wurde in Tscherkassy geboren und ist in Berlin gestorben.'
const he = 'נולד בצ׳רקסי למשפחת סוחרים.'

describe('text language', () => {
  it('tells scripts and readers', () => {
    expect(textScript(uk)).toBe('cyrillic')
    expect(textScript(en)).toBe('latin')
    expect(textScript(he)).toBe('hebrew')
    expect(textScript('1880')).toBe('')
    expect(readerScript('ru')).toBe('cyrillic')
    expect(readerScript('he')).toBe('hebrew')
    expect(readerScript('pl')).toBe('latin')
  })

  it('guesses Latin languages by common words', () => {
    expect(guessLatinLanguage(en)).toBe('en')
    expect(guessLatinLanguage(de)).toBe('de')
    expect(guessLatinLanguage('Kraków')).toBe('')
  })

  it('offers texts in another script', () => {
    expect(mayNeedTranslation(uk, 'en')).toBe(true)
    expect(mayNeedTranslation(en, 'uk')).toBe(true)
    expect(mayNeedTranslation(he, 'ru')).toBe(true)
    expect(mayNeedTranslation(uk, 'ru')).toBe(false)
    expect(mayNeedTranslation(he, 'he')).toBe(false)
  })

  it('offers texts in another Latin language', () => {
    expect(mayNeedTranslation(en, 'de')).toBe(true)
    expect(mayNeedTranslation(de, 'en')).toBe(true)
    expect(mayNeedTranslation(de, 'de_AT')).toBe(false)
    expect(mayNeedTranslation(en, 'en_GB')).toBe(false)
  })

  it('offers texts whose language is unclear only when asked', () => {
    expect(mayNeedTranslation('Kraków, ul. Długa', 'de')).toBe(true)
    expect(mayNeedTranslation('Kraków, ul. Długa', 'en')).toBe(false)
    expect(mayNeedTranslation('Kraków, ul. Długa', 'de', {unsure: false})).toBe(
      false
    )
    expect(mayNeedTranslation('Kraków', 'uk', {unsure: false})).toBe(true)
  })
})

describe('Ukrainian and Russian notes', () => {
  const ukNote =
    'Гершко народився в Черкасах у родині крамаря, його батько був міщанином.'
  const ruNote =
    'Гершко родился в Черкассах в семье лавочника, его отец был мещанином.'
  const oldRu = 'Мошко Евновичъ, мѣщанинъ города Черкассъ.'

  it('are told apart', async () => {
    const {guessCyrillicLanguage} = await import('../../src/textLanguage.js')
    expect(guessCyrillicLanguage(ukNote)).toBe('uk')
    expect(guessCyrillicLanguage(ruNote)).toBe('ru')
    expect(guessCyrillicLanguage(oldRu)).toBe('ru')
    expect(guessCyrillicLanguage('Черкаси')).toBe('')
  })

  it('are offered to readers of the other language, for notes', () => {
    const notes = {cyrillicLanguages: true}
    expect(mayNeedTranslation(ukNote, 'ru', notes)).toBe(true)
    expect(mayNeedTranslation(ruNote, 'uk', notes)).toBe(true)
    expect(mayNeedTranslation(oldRu, 'uk', notes)).toBe(true)
    expect(mayNeedTranslation(ukNote, 'uk', notes)).toBe(false)
    expect(mayNeedTranslation(ruNote, 'ru', notes)).toBe(false)
    expect(mayNeedTranslation('Черкаси', 'ru', notes)).toBe(false)
    // short texts, names and places are not
    expect(mayNeedTranslation(ukNote, 'ru')).toBe(false)
  })
})
