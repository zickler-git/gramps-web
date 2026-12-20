/*
The "Site Instruction" page: how the family site works and how to use it,
in the reader's language. The texts are in src/siteGuide/<lang>.md (see
scripts/build-site-guide.mjs); the essay renderer gives them a table of
contents. {{admin}} and {{contact}} in a text become the site
administrator's name and e-mail, from the contact in the frontend config.
*/

import {html, css} from 'lit'

import {GrampsjsView} from './GrampsjsView.js'
import '../components/GrampsjsEssay.js'

const TEXTS = {
  uk: () => import('../siteGuide/uk.js'),
  ru: () => import('../siteGuide/ru.js'),
  en: () => import('../siteGuide/en.js'),
  de: () => import('../siteGuide/de.js'),
  pl: () => import('../siteGuide/pl.js'),
  he: () => import('../siteGuide/he.js'),
}

// how to name the administrator when the config gives no name
const ADMINISTRATOR = {
  uk: 'адміністратор сайту',
  ru: 'администратор сайта',
  en: 'the site administrator',
  de: 'der Administrator der Website',
  pl: 'administrator strony',
  he: 'מנהל האתר',
}

const RTL = ['he', 'yi', 'ar', 'fa']

// The language of the text shown to a reader of the language
export function siteGuideLanguage(lang) {
  const base = String(lang ?? '').split(/[-_]/)[0]
  return base in TEXTS ? base : 'en'
}

// The text with the administrator's name and e-mail filled in
export function fillSiteGuide(markdown, lang, contact = {}) {
  const name = String(contact?.name ?? '').trim()
  const email = String(contact?.email ?? '').trim()
  const admin = name || ADMINISTRATOR[lang] || ADMINISTRATOR.en
  const mail = email ? `[${email}](mailto:${email})` : ''
  const reach = mail ? `${name ? `${name}, ` : ''}${mail}` : admin
  return markdown
    .replaceAll('{{admin}}', admin)
    .replaceAll('{{contact}}', reach)
}

export async function loadSiteGuide(lang) {
  const guideLang = siteGuideLanguage(lang)
  const module = await TEXTS[guideLang]()
  return {lang: guideLang, markdown: module.default}
}

export class GrampsjsViewSiteGuide extends GrampsjsView {
  static get styles() {
    return [
      super.styles,
      css`
        article {
          margin: 0 auto 4em auto;
          max-width: 46rem;
        }

        h1 {
          color: var(--grampsjs-body-font-color);
          font-family: var(--grampsjs-heading-font-family);
          font-weight: 700;
          font-size: 34px;
          line-height: 1.15;
          margin: 0.5em 0 0.8em 0;
        }
      `,
    ]
  }

  static get properties() {
    return {
      _guide: {type: Object},
    }
  }

  constructor() {
    super()
    this._guide = null
  }

  willUpdate(changed) {
    super.willUpdate?.(changed)
    const lang = siteGuideLanguage(this.appState?.i18n?.lang)
    if (this._guide?.lang !== lang && this._loadingLang !== lang) {
      this._loadingLang = lang
      loadSiteGuide(lang).then(guide => {
        if (this._loadingLang === guide.lang) {
          this._guide = guide
        }
      })
    }
  }

  renderContent() {
    if (!this._guide) {
      return ''
    }
    const {lang, markdown} = this._guide
    return html`
      <article lang="${lang}" dir="${RTL.includes(lang) ? 'rtl' : 'ltr'}">
        <h1>${this._('Site Instruction')}</h1>
        <grampsjs-essay
          .markdown="${fillSiteGuide(
            markdown,
            lang,
            this.appState?.frontendConfig?.contact
          )}"
          .appState="${this.appState}"
        ></grampsjs-essay>
      </article>
    `
  }
}

window.customElements.define('grampsjs-view-site-guide', GrampsjsViewSiteGuide)
