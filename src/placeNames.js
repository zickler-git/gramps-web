// Place names in the reader's script. A place keeps its name as in the
// records (mostly Cyrillic); a reader whose interface language is not
// written in Cyrillic sees its Latin form: the alternative name marked as
// the Latin form (language "und-Latn") if the place has one, else an
// automatic transliteration (see latinScript.js). An alternative name in
// the reader's own language comes first for any reader.
//
// Most of the interface shows places as text from the server ("Черкаси" or
// "Черкаси, Київська губ."), so the names of all places are kept here, and
// each part of such a text is looked up by the place's name.

import {needsLatin, transliterate} from './latinScript.js'

// language of the Latin form of a name (BCP 47: undetermined language,
// Latin script)
export const LATIN_FORM = 'und-Latn'

let currentLang = ''
let byName = new Map()

const baseLanguage = code =>
  String(code ?? '')
    .toLowerCase()
    .split(/[-_]/)[0]

// The interface language names are shown for
export function setPlaceLanguage(lang) {
  currentLang = lang || ''
}

export function placeLanguage() {
  return currentLang
}

// Keeps the names of the places ({name, alt_names}, as from /api/places/)
export function setPlaceIndex(places) {
  byName = new Map()
  for (const place of places ?? []) {
    const name = place?.name?.value
    if (name && !byName.has(name)) {
      byName.set(name, place)
    }
  }
}

export function isLatinForm(placeName) {
  return (
    String(placeName?.lang ?? '').toLowerCase() === LATIN_FORM.toLowerCase()
  )
}

// The name of a place ({name, alt_names}) for a reader of the language
export function localizedPlaceName(place, lang = currentLang) {
  const name = place?.name?.value || place?.title || ''
  // a place loaded without its other names has them in the index
  const altNames = place?.alt_names ?? byName.get(name)?.alt_names ?? []
  const base = baseLanguage(lang)
  const own = altNames.find(
    n => n?.value && !isLatinForm(n) && baseLanguage(n.lang) === base
  )
  if (base && own && baseLanguage(place?.name?.lang) !== base) {
    return own.value
  }
  if (!needsLatin(name, lang)) {
    return name
  }
  return (
    altNames.find(n => n?.value && isLatinForm(n))?.value || transliterate(name)
  )
}

// A place as text from the server ("Черкаси", or with the places it is in,
// "Черкаси, Київська губ.") for a reader of the language
export function localizePlaceText(text, lang = currentLang) {
  if (!text || !lang) {
    return text ?? ''
  }
  const whole = byName.get(text)
  if (whole) {
    return localizedPlaceName(whole, lang)
  }
  return String(text)
    .split(', ')
    .map(part => {
      const place = byName.get(part)
      if (place) {
        return localizedPlaceName(place, lang)
      }
      return needsLatin(part, lang) ? transliterate(part) : part
    })
    .join(', ')
}
