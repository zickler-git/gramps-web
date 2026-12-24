import {html, css, LitElement} from 'lit'
import {sharedStyles} from '../SharedStyles.js'

import './GrampsjsImg.js'
import {isPlayableMime} from './GrampsjsMediaPlayer.js'
import './GrampsjsGallery.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {mdiBookmark, mdiBookmarkOutline, mdiPrinterOutline} from '@mdi/js'
import '@material/web/iconbutton/icon-button.js'
import '@material/web/button/text-button.js'
import './GrampsjsTooltip.js'
import './GrampsjsIcon.js'
import {BLOG_BOOKMARKS, blogPostNote, formatBlogPostDate} from '../blog.js'
import {fireEvent} from '../util.js'
import {addBookmark, deleteBookmark, hasBookmark} from '../api.js'
import {
  languageName,
  postVersions,
  versionForLanguage,
} from '../blogTranslations.js'
import {
  fetchMachineTranslation,
  needsMachineTranslation,
  readerTranslationTexts,
} from '../readerTranslation.js'
import './GrampsjsEssay.js'

export class GrampsjsBlogPost extends GrampsjsAppStateMixin(LitElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        h1 {
          color: var(--grampsjs-body-font-color);
          font-family: var(--grampsjs-heading-font-family);
          font-weight: 700;
          font-size: 34px;
          line-height: 1.15;
          margin: 0.5em 0 0.2em 0;
        }

        .date {
          font-size: 15px;
          color: var(--grampsjs-text-secondary-color);
          margin: 0 0 2em 0;
        }

        #img-container grampsjs-img,
        #img-container grampsjs-media-player {
          display: flex;
          justify-content: center;
        }

        #image {
          margin-bottom: 2em;
        }

        article {
          margin: 0 auto 4em auto;
          max-width: 46rem;
        }

        .languages {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin: 0.5em 0 0 0;
        }

        .language {
          font: inherit;
          font-size: 13px;
          padding: 4px 12px;
          border-radius: 16px;
          border: 1px solid var(--grampsjs-color-shade-200, #ccc);
          background: transparent;
          color: var(--grampsjs-text-secondary-color);
          cursor: pointer;
        }

        .languages-inner {
          display: contents;
        }

        .language.translate {
          border-style: dashed;
        }

        .language:disabled {
          cursor: progress;
          opacity: 0.7;
        }

        .translate-error {
          font-size: 13px;
          color: var(--md-sys-color-error, #b3261e);
          align-self: center;
        }

        .machine-notice {
          font-size: 14px;
          color: var(--grampsjs-text-secondary-color);
          margin: 0 0 1em 0;
        }

        button.link {
          font: inherit;
          background: none;
          border: none;
          padding: 0 0 0 4px;
          color: var(--md-sys-color-primary);
          text-decoration: underline;
          cursor: pointer;
        }

        .language.current {
          background: var(--md-sys-color-secondary-container);
          color: var(--md-sys-color-on-secondary-container);
          border-color: transparent;
        }

        .date {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 4px 8px;
        }

        /* icons only, right after the date; they keep together */
        .date .buttons {
          display: inline-flex;
          align-items: center;
          margin: -8px 0;
        }

        .date md-text-button {
          --md-text-button-label-text-color: var(
            --grampsjs-text-secondary-color
          );
          --md-text-button-icon-color: var(--grampsjs-text-secondary-color);
        }

        .date md-icon-button {
          --md-icon-button-icon-color: var(--grampsjs-text-secondary-color);
          --md-icon-button-hover-icon-color: var(
            --grampsjs-text-secondary-color
          );
          --md-icon-button-focus-icon-color: var(
            --grampsjs-text-secondary-color
          );
          --md-icon-button-pressed-icon-color: var(
            --grampsjs-text-secondary-color
          );
        }

        @media (min-width: 768px) {
          h1 {
            font-size: 44px;
          }
        }

        @media print {
          article {
            max-width: none;
            margin: 0;
          }

          h1 {
            font-size: 24pt;
            color: #000;
            margin-top: 0;
          }

          .date {
            color: #444;
            margin-bottom: 1.5em;
          }

          .no-print,
          grampsjs-gallery {
            display: none !important;
          }

          #image {
            break-inside: avoid;
          }
        }
      `,
    ]
  }

  static get properties() {
    return {
      source: {type: Object},
      _bookmarked: {type: Boolean},
      note: {type: Object},
      _objects: {type: Object},
      // the language the reader chose, null for the interface language
      _lang: {type: String},
      // the machine translation into the reader's language, if any
      _machine: {type: Object},
      // '' | 'loading' | 'error'
      _machineState: {type: String},
    }
  }

  constructor() {
    super()
    this.source = {}
    this._bookmarked = false
    this._boundBookmarkChanged = () => this._updateBookmarked()
    this.note = {}
    // the objects the essay refers to
    this._objects = {}
    this._lang = null
    this._machine = null
    this._machineState = ''
    // the post and language the machine translation was looked up for
    this._machineKey = ''
  }

  willUpdate(changed) {
    if (changed.has('source')) {
      this._updateBookmarked()
    }
    if (
      changed.has('source') &&
      changed.get('source')?.handle !== this.source?.handle
    ) {
      this._lang = null
    }
    const key = this._machineLookupKey
    if (key !== this._machineKey) {
      this._machineKey = key
      this._machine = null
      this._machineState = ''
    }
  }

  get _uiLang() {
    return this.appState?.i18n?.lang ?? ''
  }

  // The post's versions by its authors, without a machine translation
  get _ownVersions() {
    return postVersions(this.source, blogPostNote(this.source) ?? this.note)
  }

  get _versions() {
    return this._machine
      ? [...this._ownVersions, this._machine]
      : this._ownVersions
  }

  // what a machine translation depends on: the post as changed last and
  // the reader's language, '' when it needs none
  get _machineLookupKey() {
    if (
      !this.source?.gramps_id ||
      !this.appState?.frontendConfig?.translateUrl ||
      !needsMachineTranslation(this._ownVersions, this._uiLang)
    ) {
      return ''
    }
    return `${this.source.gramps_id}:${this.source.change}:${this._uiLang}`
  }

  // A machine translation into the reader's language, which the service
  // also adds to the post: it is shown at once, and the post is loaded
  // again with it
  async _loadMachineTranslation() {
    const key = this._machineKey
    const lang = this._uiLang
    this._machineState = 'loading'
    try {
      const machine = await fetchMachineTranslation(
        this.appState,
        this.source.gramps_id,
        lang,
        {
          targetName: languageName(lang, 'en'),
          sourceName: languageName(this._ownVersions[0].lang, 'en'),
        }
      )
      if (key !== this._machineKey) {
        return
      }
      this._machine = machine
      this._machineState = ''
      this._lang = lang
      fireEvent(window, 'db:changed')
    } catch {
      if (key === this._machineKey) {
        this._machineState = 'error'
      }
    }
  }

  // The reader's way to a machine translation, when the post has no version
  // in their language
  _renderMachineButton() {
    if (!this._machineKey || this._machine) {
      return ''
    }
    const texts = readerTranslationTexts(this._uiLang)
    const loading = this._machineState === 'loading'
    return html`
      <button
        class="language translate"
        ?disabled="${loading}"
        @click="${() => this._loadMachineTranslation()}"
      >
        ${loading ? texts.translating : texts.translate}
      </button>
      ${this._machineState === 'error'
        ? html`<span class="translate-error">${texts.failed}</span>`
        : ''}
    `
  }

  // Above a machine translation: what it is, and the way back
  _renderMachineNotice(versions, version) {
    if (!version.machine) {
      return ''
    }
    const texts = readerTranslationTexts(this._uiLang)
    return html`
      <div class="machine-notice">
        ${texts.notice}
        <button
          class="link no-print"
          @click="${() => {
            this._lang = versions[0].lang
          }}"
        >
          ${texts.showOriginal}
        </button>
      </div>
    `
  }

  // the version shown, out of the versions of the post
  _currentVersion(versions) {
    if (this._lang !== null) {
      const chosen = versions.find(v => v.lang === this._lang)
      if (chosen) {
        return chosen
      }
    }
    return versionForLanguage(versions, this.appState?.i18n?.lang)
  }

  // The languages of the post to choose from, when it has translations
  _renderLanguages(versions, current) {
    const button = this._renderMachineButton()
    if (versions.length < 2 && !button) {
      return ''
    }
    return html`
      <div class="languages no-print" role="group">
        ${versions.length < 2
          ? ''
          : this._renderLanguageButtons(versions, current)}
        ${button}
      </div>
    `
  }

  _renderLanguageButtons(versions, current) {
    return html`
      <div class="languages-inner">
        ${versions.map(
          v => html`<button
            class="language ${v === current ? 'current' : ''}"
            lang="${v.lang || ''}"
            aria-pressed="${v === current}"
            @click="${() => {
              this._lang = v.lang
            }}"
          >
            ${v.lang ? languageName(v.lang, v.lang) : this._('Original')}
          </button>`
        )}
      </div>
    `
  }

  render() {
    if (Object.keys(this.source).length === 0) {
      return html``
    }
    const versions = this._versions
    const version = this._currentVersion(versions)
    const bookmarkLabel = this._bookmarked
      ? this._('Remove bookmark')
      : this._('Bookmark this')
    return html`
      <article lang="${version.lang || ''}">
        ${this._renderLanguages(versions, version)}
        <h1>${version.title}</h1>
        ${this._renderMachineNotice(versions, version)}
        <div class="date">
          <span>
            ${[
              this.source.author,
              formatBlogPostDate(this.source, this.appState.i18n.lang),
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
          <span class="buttons no-print">
            <md-icon-button
              id="button-bookmark"
              class="bookmark"
              aria-label="${bookmarkLabel}"
              @click="${this._toggleBookmark}"
            >
              <grampsjs-icon
                path="${this._bookmarked ? mdiBookmark : mdiBookmarkOutline}"
                color="currentColor"
              ></grampsjs-icon>
            </md-icon-button>
            <grampsjs-tooltip
              for="button-bookmark"
              content="${bookmarkLabel}"
              .appState="${this.appState}"
            ></grampsjs-tooltip>
            <md-text-button class="print" @click="${this._print}">
              <grampsjs-icon
                slot="icon"
                path="${mdiPrinterOutline}"
                color="currentColor"
              ></grampsjs-icon>
              ${this._('Print')} / PDF
            </md-text-button>
          </span>
        </div>
        ${this.source?.media_list?.length
          ? html`<div id="image">${this._renderImage()}</div>`
          : ''}
        <grampsjs-essay
          .markdown="${version.markdown}"
          .appState="${this.appState}"
          @essay:objects="${this._handleEssayObjects}"
        ></grampsjs-essay>
        ${this._renderGallery()}
      </article>
    `
  }

  // Shows the section of the essay a link names, in the version on screen
  async showSection(name) {
    await this.updateComplete
    this.renderRoot
      .querySelector('grampsjs-essay')
      ?.showSection(name, this._ownVersions[0]?.markdown)
  }

  // The images further down load only when seen, so they are loaded before
  connectedCallback() {
    super.connectedCallback()
    window.addEventListener('bookmark:changed', this._boundBookmarkChanged)
  }

  disconnectedCallback() {
    window.removeEventListener('bookmark:changed', this._boundBookmarkChanged)
    super.disconnectedCallback()
  }

  _updateBookmarked() {
    const handle = this.source?.handle
    this._bookmarked = !!handle && hasBookmark(BLOG_BOOKMARKS, handle)
  }

  _toggleBookmark() {
    const {handle} = this.source
    if (!handle) return
    if (this._bookmarked) {
      deleteBookmark(BLOG_BOOKMARKS, handle)
    } else {
      addBookmark(BLOG_BOOKMARKS, handle)
    }
    fireEvent(this, 'bookmark:changed')
  }

  // printing: "Save as PDF" in the print dialog gives the PDF
  async _print() {
    const images = []
    const collect = root => {
      root.querySelectorAll('img').forEach(img => images.push(img))
      root.querySelectorAll('*').forEach(el => {
        if (el.shadowRoot) {
          collect(el.shadowRoot)
        }
      })
    }
    collect(this.renderRoot)
    images.forEach(img => {
      // eslint-disable-next-line no-param-reassign
      img.loading = 'eager'
    })
    await Promise.race([
      Promise.all(
        images.map(img =>
          img.complete
            ? null
            : new Promise(resolve => {
                img.addEventListener('load', resolve, {once: true})
                img.addEventListener('error', resolve, {once: true})
              })
        )
      ),
      new Promise(resolve => {
        setTimeout(resolve, 5000)
      }),
    ])
    window.print()
  }

  _handleEssayObjects(e) {
    this._objects = e.detail.objects
  }

  // the media of the post besides its cover that the essay does not show
  _renderGallery() {
    const shown = new Set(
      Object.entries(this._objects)
        .filter(([key]) => key.startsWith('media:'))
        .map(([, obj]) => obj.handle)
    )
    const refs = (this.source?.media_list ?? [])
      .slice(1)
      .filter(ref => !shown.has(ref.ref))
    if (!refs.length) {
      return ''
    }
    const media = this.source?.extended?.media ?? []
    return html`
      <grampsjs-gallery
        .appState="${this.appState}"
        .media=${refs.map(ref => media.find(m => m?.handle === ref.ref))}
        .mediaRef=${refs}
      ></grampsjs-gallery>
    `
  }

  _renderImage() {
    const ref = this.source.media_list[0]
    const obj = this.source.extended.media[0]
    return html`
      <div id="img-container">
        ${isPlayableMime(obj.mime)
          ? html`<grampsjs-media-player
              handle="${obj.handle}"
              mime="${obj.mime}"
            ></grampsjs-media-player>`
          : html`<grampsjs-img
              handle="${obj.handle}"
              size="1000"
              .rect="${ref.rect || []}"
              mime="${obj.mime}"
              checksum="${obj.checksum}"
            ></grampsjs-img>`}
      </div>
    `
  }
}

window.customElements.define('grampsjs-blog-post', GrampsjsBlogPost)
