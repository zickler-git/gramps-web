// Whether a reader may want a text from the records translated. A text in
// another script than the reader's interface language (Cyrillic, Hebrew,
// Latin…) always may. For two languages in the Latin script, the text's
// language is guessed from its common words; a text whose language can't
// be told may be offered too (the translation service leaves a text that
// is already in the reader's language as it is).

import {readsCyrillic} from './latinScript.js'

const SCRIPTS = [
  ['cyrillic', /[Ѐ-ԯ]/g],
  ['hebrew', /[֐-׿]/g],
  ['greek', /[Ͱ-Ͽ]/g],
  ['arabic', /[؀-ۿ]/g],
  ['cjk', /[぀-ヿ㐀-鿿가-힯]/g],
  ['latin', /[A-Za-zÀ-ɏ]/g],
]

const baseLanguage = code =>
  String(code ?? '')
    .toLowerCase()
    .split(/[-_]/)[0]

// The script most of the letters of the text are in, or ''
export function textScript(text) {
  let best = ''
  let bestCount = 0
  for (const [name, re] of SCRIPTS) {
    const count = (String(text ?? '').match(re) ?? []).length
    if (count > bestCount) {
      best = name
      bestCount = count
    }
  }
  return best
}

const READER_SCRIPTS = {
  he: 'hebrew',
  yi: 'hebrew',
  el: 'greek',
  ar: 'arabic',
  fa: 'arabic',
  ja: 'cjk',
  ko: 'cjk',
  zh: 'cjk',
  ta: 'tamil',
}

// The script of the reader's interface language
export function readerScript(lang) {
  if (readsCyrillic(lang)) {
    return 'cyrillic'
  }
  return READER_SCRIPTS[baseLanguage(lang)] ?? 'latin'
}

// common words of languages in the Latin script
const WORDS = {
  en: 'the and of in was were to with his her from for born died is at by',
  de: 'der die das und in von mit war wurde geboren gestorben ist im den des sich',
  fr: 'le la les et de des du est né née mort à en dans avec pour',
  es: 'el la los las y de del en con fue nació murió por para que',
  it: 'il la le e di del della in con fu nato nata morto per che',
  pl: 'i w z na do się jest był była urodził urodziła zmarł oraz od że',
  nl: 'de het een en van in met was werd geboren overleden is op voor',
  pt: 'o a os as e de do da em com foi nasceu morreu para que',
  cs: 'a v z na se je byl byla narodil zemřel do od že pro',
  sv: 'och i av på med var född död är till för som',
  da: 'og i af på med var født død er til for som',
  nb: 'og i av på med var født død er til for som',
  hu: 'a az és egy volt született meghalt ben ban nak nek',
  ro: 'și în de la cu a fost născut mort pe din',
  tr: 've bir bu ile için doğdu öldü olarak',
}
const WORD_SETS = Object.fromEntries(
  Object.entries(WORDS).map(([lang, words]) => [
    lang,
    new Set(words.split(' ')),
  ])
)

// The language of a text in the Latin script by its common words, or ''
// when it can't be told
export function guessLatinLanguage(text) {
  const words = String(text ?? '')
    .toLowerCase()
    .match(/[a-zÀ-ɏ]+/g)
  if (!words || words.length < 3) {
    return ''
  }
  let best = ''
  let bestCount = 0
  let second = 0
  for (const [lang, set] of Object.entries(WORD_SETS)) {
    const count = words.filter(w => set.has(w)).length
    if (count > bestCount) {
      second = bestCount
      best = lang
      bestCount = count
    } else if (count > second) {
      second = count
    }
  }
  return bestCount >= 2 && bestCount > second ? best : ''
}

const UK_WORDS = new Set(
  'і й та що як був була були від його її також народився народилася помер померла році року він вона це до'.split(
    ' '
  )
)
const RU_WORDS = new Set(
  'и что как был была были от его её ее также родился родилась умер умерла году он она это до'.split(
    ' '
  )
)

// Ukrainian or Russian for a text in Cyrillic, by the letters only one of
// them has and their common words; '' when it can't be told. Pre-reform
// Russian (with і, ѣ, ъ) counts as Russian.
export function guessCyrillicLanguage(text) {
  const lower = String(text ?? '').toLowerCase()
  const words = lower.match(/[Ѐ-ԯ'’ʼ]+/g) ?? []
  let uk = (lower.match(/[єїґ]/g) ?? []).length * 2
  let ru = (lower.match(/[ыэёѣѳѵ]/g) ?? []).length * 2
  // ъ at the end of a word is pre-reform Russian; і alone is ambiguous
  ru += words.filter(w => /ъ$/.test(w)).length * 2
  uk += (lower.match(/і/g) ?? []).length
  uk += words.filter(w => UK_WORDS.has(w)).length
  ru += words.filter(w => RU_WORDS.has(w)).length
  if (uk + ru < 2) {
    return ''
  }
  if (uk >= 2 * ru && uk > ru) {
    return 'uk'
  }
  if (ru >= 2 * uk && ru > uk) {
    return 'ru'
  }
  return ''
}

// Whether a reader of the language may want the text translated. With
// `unsure`, a Latin text in a language that can't be told counts. With
// `cyrillicLanguages`, a Ukrainian text for a reader of Russian (and the
// other way round) counts too: they read each other's names, but not
// always a whole text.
export function mayNeedTranslation(
  text,
  lang,
  {unsure = true, cyrillicLanguages = false} = {}
) {
  if (!lang || !String(text ?? '').trim()) {
    return false
  }
  const script = textScript(text)
  if (!script) {
    return false
  }
  if (script !== readerScript(lang)) {
    return true
  }
  if (script === 'cyrillic') {
    if (!cyrillicLanguages) {
      return false
    }
    const guessed = guessCyrillicLanguage(text)
    return Boolean(guessed) && guessed !== baseLanguage(lang)
  }
  if (script !== 'latin') {
    return false
  }
  const guessed = guessLatinLanguage(text)
  const base = baseLanguage(lang)
  // Danish and Norwegian are read alike
  const same =
    guessed === base ||
    (['da', 'nb', 'nn', 'no'].includes(guessed) &&
      ['da', 'nb', 'nn', 'no'].includes(base))
  // a text in a language that can't be told is most likely English for
  // English readers
  return guessed ? !same : unsure && base !== 'en'
}
