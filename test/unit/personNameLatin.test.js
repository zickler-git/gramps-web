import {describe, it, expect, beforeEach} from 'vitest'
import {
  LATIN_NAME_TYPE,
  nameText,
  personName,
  personProfileName,
  readerProfile,
  setLatinNames,
} from '../../src/personName.js'
import {setPlaceLanguage} from '../../src/placeNames.js'

const latin = {
  type: {_class: 'NameType', string: LATIN_NAME_TYPE},
  first_name: 'Abraham',
  surname_list: [{surname: 'Yavlinsky'}],
  suffix: '',
}
const profile = {
  gramps_id: 'I0001',
  name_given: 'Авраам',
  name_surname: 'Явлінський',
  name_suffix: '',
}

describe('names in the reader script', () => {
  beforeEach(() => {
    setLatinNames([
      {handle: 'h1', gramps_id: 'I0001', alternate_names: [latin]},
      {handle: 'h2', gramps_id: 'I0002', alternate_names: []},
    ])
    setPlaceLanguage('en')
  })

  it('keep the records name for readers of Cyrillic', () => {
    setPlaceLanguage('uk')
    expect(personProfileName(profile)).toBe('Авраам Явлінський')
    setPlaceLanguage('ru')
    expect(personProfileName(profile)).toBe('Авраам Явлінський')
  })

  it('give other readers the Latin form', () => {
    expect(personProfileName(profile)).toBe('Abraham Yavlinsky')
    expect(personProfileName(profile, {surnameFirst: true})).toBe(
      'Yavlinsky, Abraham'
    )
    expect(
      personName({handle: 'h1', profile: {...profile, gramps_id: ''}})
    ).toBe('Abraham Yavlinsky')
  })

  it('else a transliteration', () => {
    const other = {
      gramps_id: 'I0002',
      name_given: 'Гершко',
      name_surname: 'Явлінський',
    }
    expect(personProfileName(other)).toBe('Hershko Yavlinskyi')
    expect(
      personName({
        handle: 'h3',
        primary_name: {first_name: 'Мошко', surname_list: [{surname: 'Хаїтъ'}]},
      })
    ).toBe('Moshko Khait')
    expect(readerProfile(other).name_given).toBe('Hershko')
  })

  it('keep Latin names and alternate names as written', () => {
    expect(personProfileName({name_given: 'John', name_surname: 'Smith'})).toBe(
      'John Smith'
    )
    expect(nameText(latin)).toBe('Abraham Yavlinsky')
    expect(
      nameText({first_name: 'Авраам', surname_list: [{surname: 'Явлінський'}]})
    ).toBe('Авраам Явлінський')
  })
})
