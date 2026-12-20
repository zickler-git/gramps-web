import {describe, it, expect, beforeEach} from 'vitest'
import {
  LATIN_FORM,
  localizedPlaceName,
  localizePlaceText,
  setPlaceIndex,
} from '../../src/placeNames.js'

const cherkasy = {
  name: {value: 'Черкаси', lang: ''},
  alt_names: [{value: 'Cherkassy', lang: LATIN_FORM}],
}
const kyivGub = {name: {value: 'Київська губ.', lang: ''}, alt_names: []}
const krakow = {
  name: {value: 'Kraków', lang: 'pl'},
  alt_names: [{value: 'Krakau', lang: 'de'}],
}

describe('place names', () => {
  beforeEach(() => setPlaceIndex([cherkasy, kyivGub, krakow]))

  it('keep the records name for readers of Cyrillic', () => {
    expect(localizedPlaceName(cherkasy, 'uk')).toBe('Черкаси')
    expect(localizedPlaceName(cherkasy, 'ru')).toBe('Черкаси')
  })

  it('give other readers the Latin form, else a transliteration', () => {
    expect(localizedPlaceName(cherkasy, 'de')).toBe('Cherkassy')
    expect(localizedPlaceName(cherkasy, 'he')).toBe('Cherkassy')
    expect(localizedPlaceName(kyivGub, 'en')).toBe('Kyivska hub.')
  })

  it('keep Latin names and prefer a name in the reader language', () => {
    expect(localizedPlaceName(krakow, 'en')).toBe('Kraków')
    expect(localizedPlaceName(krakow, 'de')).toBe('Krakau')
    expect(localizedPlaceName(krakow, 'uk')).toBe('Kraków')
  })

  it('look up each part of a place text', () => {
    expect(localizePlaceText('Черкаси, Київська губ.', 'en')).toBe(
      'Cherkassy, Kyivska hub.'
    )
    expect(localizePlaceText('Сміла, Kraków', 'de')).toBe('Smila, Krakau')
    expect(localizePlaceText('Черкаси, Київська губ.', 'uk')).toBe(
      'Черкаси, Київська губ.'
    )
    expect(localizePlaceText('', 'en')).toBe('')
    expect(localizePlaceText(undefined, 'en')).toBe('')
  })
})
