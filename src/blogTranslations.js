// Language versions of blog posts. A post is written in one language, its
// original; translations are further notes of the post, each with the note
// type "Translation: <code>" (e.g. "Translation: en"), and their titles are
// source attributes "Title: <code>". The original's language is the source
// attribute "Language". Codes are those of the interface (en, pt_BR …).
// A translation by Claude that nobody has reviewed yet has the note type
// "Machine translation: <code>"; it is shown like any other, marked as a
// machine translation, until a person marks it as reviewed.

import {makeHandle, toWritableObject} from './util.js'

export const LANGUAGE_ATTRIBUTE = 'Language'
const TRANSLATION_TYPE_PREFIX = 'Translation: '
const MACHINE_TYPE_PREFIX = 'Machine translation: '
const TITLE_ATTRIBUTE_PREFIX = 'Title: '

const typeString = type =>
  typeof type === 'string' ? type : type?.string ?? type?.value ?? ''

// The language of a translation note, or '' for any other note
export function translationNoteLanguage(note) {
  const type = typeString(note?.type)
  const prefix = [TRANSLATION_TYPE_PREFIX, MACHINE_TYPE_PREFIX].find(pre =>
    type.startsWith(pre)
  )
  return prefix ? type.slice(prefix.length).trim() : ''
}

// Whether a note is a machine translation nobody has reviewed yet
export function isMachineTranslationNote(note) {
  return typeString(note?.type).startsWith(MACHINE_TYPE_PREFIX)
}

// The note type of a translation into the language
export function translationNoteType(lang, machine = false) {
  return `${machine ? MACHINE_TYPE_PREFIX : TRANSLATION_TYPE_PREFIX}${lang}`
}

export function isTranslationNote(note) {
  return Boolean(translationNoteLanguage(note))
}

const attributeValue = (source, type) =>
  (source?.attribute_list ?? []).find(att => att.type === type)?.value ?? ''

// The language of a post's original, '' when not set
export function postLanguage(source) {
  return attributeValue(source, LANGUAGE_ATTRIBUTE).trim()
}

// The notes of a post that exist, in the order of its note list
function postNotes(source) {
  const notes = source?.extended?.notes ?? []
  return (source?.note_list ?? [])
    .map(handle => notes.find(note => note?.handle === handle))
    .filter(Boolean)
}

// The translations of a post as [{lang, title, note}], one per language, in
// the order of its notes
export function postTranslations(source) {
  const seen = new Set()
  const translations = []
  for (const note of postNotes(source)) {
    const lang = translationNoteLanguage(note)
    if (lang && !seen.has(lang)) {
      seen.add(lang)
      translations.push({
        lang,
        title: attributeValue(source, `${TITLE_ATTRIBUTE_PREFIX}${lang}`),
        note,
        machine: isMachineTranslationNote(note),
      })
    }
  }
  return translations
}

// The versions of a post a reader can choose from, as [{lang, title,
// markdown, original, machine}], the original first. `note` is the original's note.
export function postVersions(source, note) {
  return [
    {
      lang: postLanguage(source),
      title: source?.title ?? '',
      markdown: note?.text?.string ?? '',
      original: true,
    },
    ...postTranslations(source).map(
      ({lang, title, note: translation, machine}) => ({
        lang,
        title: title || source?.title || '',
        markdown: translation.text?.string ?? '',
        original: false,
        machine,
      })
    ),
  ]
}

const baseLanguage = code => String(code ?? '').split(/[-_]/)[0]

// The version of a post to show in the given interface language, from its
// extended notes; see versionForLanguage
export function postVersionFor(source, lang) {
  const original = postNotes(source).find(note => !isTranslationNote(note))
  return versionForLanguage(postVersions(source, original), lang)
}

// The version to show for the interface language: the one in that language,
// else in its base language (en for en_GB), else the original
export function versionForLanguage(versions, lang) {
  const code = String(lang ?? '').replace('-', '_')
  return (
    versions.find(v => v.lang && v.lang === code) ??
    versions.find(v => v.lang && baseLanguage(v.lang) === baseLanguage(code)) ??
    versions[0]
  )
}

// The translations of the form of a post, as [{lang, title, text,
// machine}], machine while nobody has reviewed it
export function formTranslations(source) {
  return postTranslations(source).map(({lang, title, note, machine}) => ({
    lang,
    title,
    text: note.text,
    machine,
  }))
}

// The attribute list with the language and the translated titles of the
// form's data, replacing those it had
export function withTranslationAttributes(attributeList, data) {
  const kept = (attributeList ?? []).filter(
    att =>
      att.type !== LANGUAGE_ATTRIBUTE &&
      !String(att.type ?? '').startsWith(TITLE_ATTRIBUTE_PREFIX)
  )
  return [
    ...kept,
    ...(data.language
      ? [
          {
            _class: 'SrcAttribute',
            type: LANGUAGE_ATTRIBUTE,
            value: data.language,
          },
        ]
      : []),
    ...(data.translations ?? [])
      .filter(t => t.title?.trim())
      .map(t => ({
        _class: 'SrcAttribute',
        type: `${TITLE_ATTRIBUTE_PREFIX}${t.lang}`,
        value: t.title.trim(),
      })),
  ]
}

const sameText = (a, b) => (a?.string ?? '') === (b?.string ?? '')

// The requests saving the translations of the form, added to `requests`,
// the requests saving the rest of the post (see blogPostSaveRequests).
// New translations are added before the post refers to them, removed ones
// are deleted after it no longer does; translations follow the post's
// privacy and tags. Returns the requests in order.
export function withTranslationRequests(requests, source, data) {
  const putIndex = requests.findIndex(
    r => r.method === 'PUT' && r.url.startsWith('/api/sources/')
  )
  if (putIndex < 0 || !data.translations) {
    return requests
  }
  const sourceRequest = requests[putIndex]
  const updated = {...sourceRequest.data}
  const existing = new Map(
    postTranslations(source).map(({lang, note}) => [lang, note])
  )
  const wanted = data.translations.filter(t => t.text?.string?.trim())
  const before = []
  const after = []
  const handles = []
  for (const translation of wanted) {
    const note = existing.get(translation.lang)
    if (note) {
      handles.push(note.handle)
      const type = translationNoteType(translation.lang, translation.machine)
      if (
        !sameText(note.text, translation.text) ||
        Boolean(note.private) !== updated.private ||
        typeString(note.type) !== type
      ) {
        after.push({
          method: 'PUT',
          url: `/api/notes/${note.handle}`,
          data: {
            _class: 'Note',
            ...toWritableObject(note),
            type,
            text: translation.text,
            private: updated.private,
          },
        })
      }
    } else {
      const handle = makeHandle()
      handles.push(handle)
      before.push({
        method: 'POST',
        url: '/api/notes/',
        data: {
          _class: 'Note',
          handle,
          type: translationNoteType(translation.lang, translation.machine),
          text: translation.text,
          tag_list: updated.tag_list,
          private: updated.private,
        },
      })
    }
  }
  const wantedLangs = new Set(wanted.map(t => t.lang))
  const removed = [...existing].filter(([lang]) => !wantedLangs.has(lang))
  for (const [, note] of removed) {
    after.push({method: 'DELETE', url: `/api/notes/${note.handle}`})
  }
  const translationHandles = new Set(
    [...existing.values()].map(note => note.handle)
  )
  updated.note_list = [
    ...(updated.note_list ?? []).filter(h => !translationHandles.has(h)),
    ...handles,
  ]
  updated.attribute_list = withTranslationAttributes(updated.attribute_list, {
    ...data,
    translations: wanted,
  })
  // a private post makes its translations private before it refers to them
  const privateFirst = updated.private
    ? after.filter(r => r.method === 'PUT')
    : []
  const afterRest = after.filter(r => !privateFirst.includes(r))
  return [
    ...requests.slice(0, putIndex),
    ...before,
    ...privateFirst,
    {...sourceRequest, data: updated},
    ...requests.slice(putIndex + 1),
    ...afterRest,
  ]
}

// The languages of the translations in the form's data that may be out of
// date: the original's title or text differs from the saved post, while
// the translation's text is as saved (or the translation is new but was
// made before). Translations changed in the same edit count as updated.
export function staleTranslations(source, data) {
  const original = postNotes(source).find(note => !isTranslationNote(note))
  const originalChanged =
    (data.title ?? '').trim() !== (source?.title ?? '').trim() ||
    (data.text?.string ?? '') !== (original?.text?.string ?? '')
  if (!originalChanged) {
    return []
  }
  const saved = new Map(
    postTranslations(source).map(({lang, note}) => [lang, note])
  )
  return (data.translations ?? [])
    .filter(t => t.text?.string?.trim())
    .filter(t => {
      const note = saved.get(t.lang)
      return note && sameText(note.text, t.text)
    })
    .map(t => t.lang)
}

// The display name of a language code in the given interface language
export function languageName(code, uiLang = 'en') {
  if (!code) {
    return ''
  }
  try {
    const names = new Intl.DisplayNames([String(uiLang).replace('_', '-')], {
      type: 'language',
    })
    const name = names.of(String(code).replace('_', '-'))
    return name ? name.charAt(0).toLocaleUpperCase() + name.slice(1) : code
  } catch {
    return code
  }
}
