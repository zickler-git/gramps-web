// Entries of the site's updates (see updates.js), one below the other. With
// `editable`, each has buttons that fire `update:edit` and `update:delete`
// with the entry.

import {html, css, LitElement} from 'lit'
import '@material/web/iconbutton/icon-button.js'
import {mdiDelete, mdiPencil} from '@mdi/js'

import './GrampsjsIcon.js'
import './GrampsjsReaderText.js'
import {sharedStyles} from '../SharedStyles.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {fireEvent, intlLocale} from '../util.js'
import {formatUpdateDate} from '../updates.js'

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
        .text grampsjs-reader-text {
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

        :host([compact]) .title {
          font-size: 15px;
        }

        :host([compact]) .text {
          font-size: 14px;
          line-height: 1.45;
          margin-top: 2px;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 3;
          overflow: hidden;
        }

        :host([compact]) .text grampsjs-reader-text {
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

  render() {
    return this.updates.map(update => this._renderUpdate(update))
  }

  _renderUpdate(update) {
    const locale = intlLocale(this.appState?.i18n?.lang || 'en')
    return html`
      <article>
        <div class="top">
          <time datetime="${update.date}"
            >${formatUpdateDate(update.date, locale)}</time
          >
          ${this.editable ? this._renderButtons(update) : ''}
        </div>
        <h4 class="title">${this._renderText(update.title)}</h4>
        ${update.text
          ? html`<p class="text">
              ${this._renderText(update.text, !this.compact)}
            </p>`
          : ''}
        ${update.link ? this._renderLink(update) : ''}
      </article>
    `
  }

  _renderText(text, links = false) {
    return html`<grampsjs-reader-text
      .text="${text}"
      .appState="${this.appState}"
      ?links="${links}"
    ></grampsjs-reader-text>`
  }

  _renderLink({link, title}) {
    const label = this._('Read more')
    return link.startsWith('/')
      ? html`<a class="more" href="${link}" aria-label="${label}: ${title}"
          >${label}</a
        >`
      : html`<a
          class="more"
          href="${link}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="${label}: ${title}"
          >${label}</a
        >`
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
