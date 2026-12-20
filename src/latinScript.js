// Names in the Latin script for readers who don't read the script they are
// written in. Names and places are kept as in the records (mostly
// Cyrillic); a reader whose interface language is not written in Cyrillic
// sees a Latin form instead: the one entered by hand, else an automatic
// transliteration.
//
// Transliteration: Ukrainian words follow the national system of 2010
// (Cabinet of Ministers resolution 55); words with letters only Russian
// has (ы, э, ъ, ё, and the pre-reform ѣ, ѳ, ѵ) follow a matching Russian
// system. Words of letters both languages share are taken as Ukrainian, so
// Russian names may need a Latin form entered by hand.

// interface languages written in Cyrillic
const CYRILLIC_LANGUAGES = new Set(['uk', 'ru', 'be', 'bg', 'mk', 'sr', 'ba'])

const baseLanguage = code =>
  String(code ?? '')
    .toLowerCase()
    .split(/[-_]/)[0]

// Whether a reader with the given interface language reads Cyrillic
export function readsCyrillic(lang) {
  return CYRILLIC_LANGUAGES.has(baseLanguage(lang))
}

const CYRILLIC = /[Ѐ-ӿԀ-ԯ]/

// Whether a text has Cyrillic letters
export function hasCyrillic(text) {
  return CYRILLIC.test(String(text ?? ''))
}

// Whether a reader with the given interface language needs a Latin form of
// the text: it is in Cyrillic and they don't read Cyrillic
export function needsLatin(text, lang) {
  return Boolean(lang) && !readsCyrillic(lang) && hasCyrillic(text)
}

// Ukrainian, KMU 2010. Letters whose form differs at the start of a word:
// [start, elsewhere].
const UKRAINIAN = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'h',
  ґ: 'g',
  д: 'd',
  е: 'e',
  є: ['ye', 'ie'],
  ж: 'zh',
  з: 'z',
  и: 'y',
  і: 'i',
  ї: ['yi', 'i'],
  й: ['y', 'i'],
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'shch',
  ь: '',
  ю: ['yu', 'iu'],
  я: ['ya', 'ia'],
  // letters of other languages in Ukrainian texts
  ы: 'y',
  э: 'e',
  ё: 'e',
  ъ: '',
}

// Russian, after the passport system of 2013, with the pre-reform letters
const RUSSIAN = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'i',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'shch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'iu',
  я: 'ia',
  і: 'i',
  ї: 'i',
  є: 'e',
  ґ: 'g',
  ѣ: 'e',
  ѳ: 'f',
  ѵ: 'i',
}

const RUSSIAN_ONLY = /[ыэъёѣѳѵ]/i
const APOSTROPHES = /['’ʼ`]/g

function transliterateWord(word) {
  const lower = word.toLowerCase()
  const russian = RUSSIAN_ONLY.test(lower)
  const table = russian ? RUSSIAN : UKRAINIAN
  const plain = lower.replace(APOSTROPHES, '')
  let out = ''
  const chars = [...plain]
  chars.forEach((ch, i) => {
    let latin = table[ch]
    if (latin === undefined) {
      out += ch
      return
    }
    if (Array.isArray(latin)) {
      latin = i === 0 ? latin[0] : latin[1]
    }
    // Ukrainian "зг" is "zgh", not "zh"
    if (!russian && ch === 'г' && chars[i - 1] === 'з') {
      latin = 'gh'
    }
    out += latin
  })
  const letters = [...word.replace(APOSTROPHES, '')]
  const upperCount = letters.filter(
    ch => ch !== ch.toLowerCase() && ch === ch.toUpperCase()
  ).length
  if (letters.length > 1 && upperCount === letters.length) {
    return out.toUpperCase()
  }
  if (letters.length && letters[0] !== letters[0].toLowerCase()) {
    return out.charAt(0).toUpperCase() + out.slice(1)
  }
  return out
}

// The text with its Cyrillic words in the Latin script; other text stays
export function transliterate(text) {
  return String(text ?? '').replace(
    /[Ѐ-ԯ]+(?:['’ʼ`][Ѐ-ԯ]+)*/g,
    transliterateWord
  )
}
