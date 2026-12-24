// Entries of the site's updates (see updates.js), one below the other. With
// `editable`, each has buttons that fire `update:edit` and `update:delete`
// with the entry.

import {html, css, LitElement, nothing} from 'lit'
import '@material/web/iconbutton/icon-button.js'
import {mdiDelete, mdiPencil} from '@mdi/js'

import './GrampsjsIcon.js'
import {onReaderTexts, readerText} from './GrampsjsReaderText.js'
import {sharedStyles} from '../SharedStyles.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {fireEvent, intlLocale} from '../util.js'
import {
  formatShortDate,
  formatUpdateDate,
  splitTextLinks,
  textLinkParts,
} from '../updates.js'

export class GrampsjsUpdateList extends GrampsjsAppStateMixin(LitElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
        }

        article {
          position: relative;
          padding: 20px 0;
          border-bottom: 1px solid var(--grampsjs-body-font-color-10, #ddd);
        }

        article:first-child {
          padding-top: 0;
        }

        article:last-child {
          border-bottom: none;
        }

        .top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          min-height: 24px;
        }

        time {
          font-size: 13px;
          color: var(--grampsjs-text-secondary-color);
        }

        .title {
          font-size: 18px;
          font-weight: 600;
          line-height: 1.35;
          margin: 2px 0 0 0;
          overflow-wrap: anywhere;
        }

        .text {
          margin: 6px 0 0 0;
          line-height: 1.55;
          overflow-wrap: anywhere;
        }

        /* only the entry's own line breaks, not those of the template */
        .text span {
          white-space: pre-line;
        }

        a.more {
          display: inline-block;
          margin-top: 6px;
          font-size: 14px;
        }

        /* the block on the home page */
        :host([compact]) article {
          padding: 12px 0;
        }

        :host([compact]) article:first-child {
          padding-top: 0;
        }

        /* the title and the date share a row, a long title is cut */
        .row {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
        }

        .row time {
          flex: 0 0 auto;
        }

        :host([compact]) .title {
          font-size: 15px;
          margin: 0;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        :host([compact]) .text {
          font-size: 14px;
          line-height: 1.45;
          margin-top: 2px;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
          overflow: hidden;
        }

        :host([compact]) .text span {
          white-space: normal;
        }
      `,
    ]
  }

  static get properties() {
    return {
      updates: {type: Array},
      compact: {type: Boolean, reflect: true},
      editable: {type: Boolean},
    }
  }

  constructor() {
    super()
    this.updates = []
    this.compact = false
    this.editable = false
  }

  connectedCallback() {
    super.connectedCallback()
    this._stopTexts = onReaderTexts(() => this.requestUpdate())
  }

  disconnectedCallback() {
    this._stopTexts?.()
    super.disconnectedCallback()
  }

  render() {
    return this.updates.map(update => this._renderUpdate(update))
  }

  _renderUpdate(update) {
    const locale = intlLocale(this.appState?.i18n?.lang || 'en')
    return html`
      <article>
        ${this.compact
          ? html`<div class="row">
              <h4 class="title" title="${update.title}">
                ${this._renderText(update.title)}
              </h4>
              <time datetime="${update.date}"
                >${formatShortDate(update.date, locale)}</time
              >
            </div>`
          : html`<div class="top">
                <time datetime="${update.date}"
                  >${formatUpdateDate(update.date, locale)}</time
                >
                ${this.editable ? this._renderButtons(update) : ''}
              </div>
              <h4 class="title">${this._renderText(update.title)}</h4>`}
        ${update.text
          ? html`<p class="text">
              <span>${this._renderText(update.text)}</span>
            </p>`
          : ''}
        ${update.link ? this._renderLink(update) : ''}
      </article>
    `
  }

  // The text in the reader's language, with its links
  _renderText(text) {
    const {text: numbered, links} = splitTextLinks(text)
    const shown = readerText(this.appState, numbered, this.appState?.i18n?.lang)
    const parts =
      textLinkParts(shown, links) ?? textLinkParts(numbered, links) ?? []
    return parts.map(part =>
      typeof part === 'string'
        ? part
        : this._renderAnchor(part.link, part.label)
    )
  }

  _renderAnchor(link, label, name = '', title = nothing) {
    return link.startsWith('/')
      ? html`<a class="${name}" href="${link}" aria-label="${title}"
          >${label}</a
        >`
      : html`<a
          class="${name}"
          href="${link}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="${title}"
          >${label}</a
        >`
  }

  _renderLink({link, title}) {
    const label = this._('Read more')
    return this._renderAnchor(link, label, 'more', `${label}: ${title}`)
  }

  _renderButtons(update) {
    const button = (id, path, label, event) => html`
      <md-icon-button
        class="${id}"
        aria-label="${label}"
        title="${label}"
        @click="${() => fireEvent(this, event, {update})}"
      >
        <grampsjs-icon
          path="${path}"
          color="var(--md-sys-color-on-surface-variant)"
        ></grampsjs-icon>
      </md-icon-button>
    `
    return html`<div>
      ${button('edit', mdiPencil, this._('Edit'), 'update:edit')}
      ${button('delete', mdiDelete, this._('Delete'), 'update:delete')}
    </div>`
  }
}

window.customElements.define('grampsjs-update-list', GrampsjsUpdateList)
