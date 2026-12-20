import {describe, it, expect} from 'vitest'
import {
  hasCyrillic,
  needsLatin,
  readsCyrillic,
  transliterate,
} from '../../src/latinScript.js'
import {frontendLanguages} from '../../src/strings.js'

describe('reading Cyrillic', () => {
  it('goes by the script of the interface language', () => {
    expect(readsCyrillic('uk')).toBe(true)
    expect(readsCyrillic('ru')).toBe(true)
    expect(readsCyrillic('bg')).toBe(true)
    expect(readsCyrillic('de')).toBe(false)
    expect(readsCyrillic('he')).toBe(false)
    expect(readsCyrillic('en_GB')).toBe(false)
    expect(frontendLanguages.filter(readsCyrillic).sort()).toEqual([
      'ba',
      'bg',
      'mk',
      'ru',
      'sr',
      'uk',
    ])
  })

  it('asks for a Latin form only of Cyrillic text for other readers', () => {
    expect(hasCyrillic('Черкаси')).toBe(true)
    expect(hasCyrillic('Kraków')).toBe(false)
    expect(needsLatin('Черкаси', 'de')).toBe(true)
    expect(needsLatin('Черкаси', 'uk')).toBe(false)
    expect(needsLatin('Kraków', 'de')).toBe(false)
    expect(needsLatin('Черкаси', '')).toBe(false)
  })
})

describe('transliteration', () => {
  it('follows the Ukrainian national system', () => {
    expect(transliterate('Черкаси')).toBe('Cherkasy')
    expect(transliterate('Олександр Явлінський')).toBe('Oleksandr Yavlinskyi')
    expect(transliterate('Київ')).toBe('Kyiv')
    expect(transliterate('Єлисаветград')).toBe('Yelysavethrad')
    expect(transliterate('Згурівка')).toBe('Zghurivka')
    expect(transliterate("Мар'янівка")).toBe('Marianivka')
    expect(transliterate('Юрій')).toBe('Yurii')
    expect(transliterate('Хиня')).toBe('Khynia')
    expect(transliterate('Щербань')).toBe('Shcherban')
  })

  it('takes words with Russian letters as Russian', () => {
    expect(transliterate('Черкассы')).toBe('Cherkassy')
    expect(transliterate('Гершъ')).toBe('Gersh')
    expect(transliterate('Мошко Евновичъ')).toBe('Moshko Evnovich')
  })

  it('keeps case, punctuation and other scripts', () => {
    expect(transliterate('ЧЕРКАСИ')).toBe('CHERKASY')
    expect(transliterate('Черкаси, Київська губ.')).toBe(
      'Cherkasy, Kyivska hub.'
    )
    expect(transliterate('Kraków')).toBe('Kraków')
    expect(transliterate('')).toBe('')
    expect(transliterate(undefined)).toBe('')
  })
})
