// Names of people and families as shown in the interface.
//
// A person's name comes from the name parts of their profile, which the
// backend fills in, or else from the primary name of the person object.
//
// Names are kept as in the records, mostly in Cyrillic. A reader whose
// interface language is not written in Cyrillic sees a person's name in the
// Latin script: their alternative name of the type "Latin form" if they
// have one, else an automatic transliteration (see latinScript.js). The
// Latin forms of all people are loaded once (setLatinNames).

import {needsLatin, transliterate} from './latinScript.js'
import {placeLanguage} from './placeNames.js'

// the name type of a person's name in the Latin script
export const LATIN_NAME_TYPE = 'Latin form'

let latinNames = new Map()
let latinNamesVersion = 0

const typeString = type =>
  typeof type === 'string' ? type : type?.string || ''

export function isLatinName(name) {
  return typeString(name?.type) === LATIN_NAME_TYPE
}

const MISSING = '…'

// The surnames of a Gramps name, each with its prefix and connector
function surnameText(name) {
  return (name?.surname_list ?? [])
    .map(surname =>
      [surname?.prefix, surname?.surname, surname?.connector]
        .filter(Boolean)
        .join(' ')
    )
    .filter(Boolean)
    .join(' ')
}

// "Given Surname Suffix", or "Surname, Given Suffix" with `surnameFirst`. A
// missing given name or surname is shown as an ellipsis, and a name without
// any of the three is `unnamed`.
function formatParts(
  {given, surname, suffix},
  {surnameFirst = false, unnamed = MISSING} = {}
) {
  if (!given && !surname && !suffix) {
    return unnamed
  }
  const parts = surnameFirst
    ? [`${surname || MISSING},`, given || MISSING, suffix]
    : [given || MISSING, surname || MISSING, suffix]
  return parts.filter(Boolean).join(' ')
}

const nameParts = name => ({
  given: name?.first_name || '',
  surname: surnameText(name),
  suffix: name?.suffix || '',
})

// Keeps the Latin forms of the names of people ({handle, gramps_id,
// alternate_names}, as from /api/people/)
export function setLatinNames(people) {
  latinNames = new Map()
  latinNamesVersion += 1
  for (const person of people ?? []) {
    const latin = (person?.alternate_names ?? []).find(isLatinName)
    if (latin) {
      const parts = nameParts(latin)
      for (const key of [person.handle, person.gramps_id].filter(Boolean)) {
        latinNames.set(key, parts)
      }
    }
  }
}

// The name parts {given, surname, suffix} of a person for a reader of the
// language; `person` has the handle or Gramps ID of the person
export function readerNameParts(parts, person, lang = placeLanguage()) {
  const text = [parts.given, parts.surname, parts.suffix].join(' ')
  if (!needsLatin(text, lang)) {
    return parts
  }
  const latin =
    latinNames.get(person?.handle) ?? latinNames.get(person?.gramps_id)
  if (latin) {
    return latin
  }
  return {
    given: transliterate(parts.given),
    surname: transliterate(parts.surname),
    suffix: transliterate(parts.suffix),
  }
}

// Changes when the names shown to the reader may change: with the language
// or the Latin forms
export function readerNamesKey() {
  return `${placeLanguage()}:${latinNamesVersion}`
}

// A person profile with its name parts for a reader of the language
export function readerProfile(profile, lang = placeLanguage()) {
  if (!profile) {
    return profile
  }
  const parts = readerNameParts(
    {
      given: profile.name_given || '',
      surname: profile.name_surname || '',
      suffix: profile.name_suffix || '',
    },
    profile,
    lang
  )
  return {
    ...profile,
    name_given: parts.given,
    name_surname: parts.surname,
    name_suffix: parts.suffix,
  }
}

// The name of a Gramps name object as written, e.g. one of a person's
// alternate names
export function nameText(name, options) {
  return formatParts(nameParts(name), options)
}

// The name of a person profile
export function personProfileName(profile, options) {
  const reader = readerProfile(profile)
  return formatParts(
    {
      given: reader?.name_given,
      surname: reader?.name_surname,
      suffix: reader?.name_suffix,
    },
    options
  )
}

// The name of a person object, from its profile if it was fetched with one
export function personName(person, options) {
  return person?.profile
    ? personProfileName({...person.profile, handle: person.handle}, options)
    : formatParts(
        readerNameParts(nameParts(person?.primary_name), person),
        options
      )
}

// The names of the parents of a family profile, empty if it has neither
export function familyProfileName(familyProfile) {
  if (!familyProfile?.father && !familyProfile?.mother) {
    return ''
  }
  return `${personProfileName(familyProfile.father)} & ${personProfileName(
    familyProfile.mother
  )}`
}
