// Translations of notes. A translation is a note of its own, with the type
// "Translation: <code>" (or "Machine translation: <code>" until a person
// reviews it, see blogTranslations.js), whose last line links to the
// original note ("Original: N0001"). Gramps counts that link as a
// reference, so the translations of a note are among its backlinks, and they
// go with the note wherever it is attached.
//
// Readers see a note in their interface language if it has a translation
// into it; a note in another script or language can be translated by the
// translation service (translateUrl/note), which saves a
// machine translation.

import {mayNeedTranslation} from './textLanguage.js'
import {translationNoteLanguage} from './blogTranslations.js'

const NOTE_LINK = 'gramps://Note/handle/'

const baseLanguage = code =>
  String(code ?? '')
    .toLowerCase()
    .split(/[-_]/)[0]

const tagName = tag =>
  typeof tag?.name === 'string' ? tag.name : tag?.name?.string || ''

// The handle of the note a translation note translates, or ''
export function noteOriginalHandle(note) {
  if (!translationNoteLanguage(note)) {
    return ''
  }
  const link = (note?.text?.tags ?? []).find(
    tag => tagName(tag) === 'link' && String(tag.value).startsWith(NOTE_LINK)
  )
  return link ? String(link.value).slice(NOTE_LINK.length) : ''
}

// The handles of the notes that may be translations of the note: the notes
// that link to it
export function translationCandidates(note) {
  return note?.backlinks?.note ?? []
}

// The translations of a note among the notes, as {lang, machine, note}
export function noteTranslations(note, notes) {
  return (notes ?? [])
    .filter(n => noteOriginalHandle(n) === note?.handle)
    .map(n => ({
      lang: translationNoteLanguage(n),
      machine: String(n.type ?? '').startsWith('Machine translation: '),
      note: n,
    }))
}

// The translation for a reader of the language: in that language, else in
// its base language; null if there is none
export function translationFor(translations, lang) {
  const code = String(lang ?? '').toLowerCase()
  return (
    translations.find(t => t.lang.toLowerCase() === code) ??
    translations.find(t => baseLanguage(t.lang) === baseLanguage(code)) ??
    null
  )
}

// Whether a reader of the language may want the note translated: it is in
// another script or language (see textLanguage.js)
export function canTranslateNote(note, lang) {
  return (
    !translationNoteLanguage(note) &&
    mayNeedTranslation(note?.text?.string ?? '', lang, {
      cyrillicLanguages: true,
    })
  )
}

// The HTML of a translation note without its last line, the link to the
// original ("Original: N0001")
export function translationHtml(html) {
  if (typeof document === 'undefined') {
    return html
  }
  const div = document.createElement('div')
  div.innerHTML = html ?? ''
  const blocks = [...div.querySelectorAll('p, div')].filter(
    el => !el.querySelector('p, div')
  )
  const last = blocks[blocks.length - 1]
  if (last && /^Original:\s*\S*$/.test((last.textContent ?? '').trim())) {
    last.remove()
  } else {
    // a single paragraph with lines
    div.innerHTML = div.innerHTML.replace(
      /(<br\s*\/?>\s*)*Original:\s*(<a[^>]*>)?\s*\S*?\s*(<\/a>)?\s*(?=<\/p>|$)/,
      ''
    )
  }
  return div.innerHTML.trim()
}

async function postToService(appState, path, body) {
  const url = appState?.frontendConfig?.translateUrl
  if (!url) {
    throw new Error('Translations are not set up')
  }
  const token = await appState.refreshTokenIfNeeded()
  const resp = await fetch(`${url.replace(/\/$/, '')}/${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  })
  const result = await resp.json().catch(() => ({}))
  if (!resp.ok) {
    throw new Error(result.error || resp.statusText)
  }
  return result
}

// Has the service translate the note (by handle) into the language and save
// the translation; returns {handle, grampsId, lang, machine}
export function fetchNoteTranslation(appState, handle, lang, targetName) {
  return postToService(appState, 'note', {handle, target: lang, targetName})
}

// Has the service translate short texts into the language; returns the
// translations in the same order (texts it could not translate stay)
export async function fetchTextTranslations(appState, texts, lang, targetName) {
  const result = await postToService(appState, 'texts', {
    texts,
    target: lang,
    targetName,
  })
  return Array.isArray(result.translations) ? result.translations : texts
}
