// A short text from the records (an event description, a photo caption, a
// source title, an attribute value) in the reader's language. Texts in
// another script, or in another language that can be told (see
// textLanguage.js; Ukrainian and Russian too), are translated on the fly by
// the translation service (translateUrl/texts), which keeps the
// translations; the original is shown on hover. The texts of a page are
// collected and sent at once.

import {LitElement, css, html} from 'lit'

import {mayNeedTranslation} from '../textLanguage.js'
import {fetchTextTranslations} from '../noteTranslations.js'
import {languageName} from '../blogTranslations.js'
import {linkUrls} from '../util.js'

// translations by language and text, kept for the session
const translated = new Map()
const pending = new Map()
const listeners = new Set()
let timer = null
let batchState = null

const key = (lang, text) => `${lang}\n${text}`

async function flush() {
  timer = null
  const byLang = new Map()
  for (const [k, lang] of pending) {
    if (!byLang.has(lang)) {
      byLang.set(lang, [])
    }
    byLang.get(lang).push(k.slice(lang.length + 1))
  }
  pending.clear()
  const appState = batchState
  await Promise.all(
    [...byLang].map(async ([lang, texts]) => {
      // the service takes up to 100 texts at once
      for (let i = 0; i < texts.length; i += 100) {
        const chunk = texts.slice(i, i + 100)
        let result = chunk
        try {
          // eslint-disable-next-line no-await-in-loop
          result = await fetchTextTranslations(
            appState,
            chunk,
            lang,
            languageName(lang, 'en')
          )
        } catch {
          // shown as written
        }
        chunk.forEach((text, j) => {
          translated.set(key(lang, text), result[j] || text)
        })
      }
    })
  )
  listeners.forEach(fn => fn())
}

function request(appState, text, lang) {
  const k = key(lang, text)
  if (translated.has(k) || pending.has(k)) {
    return
  }
  pending.set(k, lang)
  batchState = appState
  if (!timer) {
    timer = setTimeout(flush, 50)
  }
}

// The text for a reader of the language: its translation if there is one
// yet, else as written; asks for a translation when it needs one
export function readerText(appState, text, lang) {
  if (
    !text ||
    !appState?.frontendConfig?.translateUrl ||
    !mayNeedTranslation(text, lang, {unsure: false, cyrillicLanguages: true})
  ) {
    return text ?? ''
  }
  const k = key(lang, text)
  if (translated.has(k)) {
    return translated.get(k)
  }
  request(appState, text, lang)
  return text
}

// Calls `fn` whenever new translations have come; returns a function that
// stops it
export function onReaderTexts(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export class GrampsjsReaderText extends LitElement {
  static get styles() {
    return css`
      :host {
        display: inline;
      }
    `
  }

  static get properties() {
    return {
      text: {type: String},
      appState: {type: Object},
      // web addresses in the text as links
      links: {type: Boolean},
    }
  }

  constructor() {
    super()
    this.text = ''
    this.appState = {}
    this.links = false
    this._update = () => this.requestUpdate()
  }

  connectedCallback() {
    super.connectedCallback()
    listeners.add(this._update)
  }

  disconnectedCallback() {
    listeners.delete(this._update)
    super.disconnectedCallback()
  }

  render() {
    const shown = readerText(
      this.appState,
      this.text,
      this.appState?.i18n?.lang
    )
    const content = this.links ? linkUrls(shown, false) : shown
    return shown === this.text
      ? html`${content}`
      : html`<span title="${this.text}">${content}</span>`
  }
}

window.customElements.define('grampsjs-reader-text', GrampsjsReaderText)
