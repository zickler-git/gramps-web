// The block of the home page with the latest entries of the site's updates.
// It is `empty`, and so not shown, while there are none; editors see it
// anyway, with a link to add the first one.

import {html, css, LitElement} from 'lit'

import './GrampsjsUpdateList.js'
import {sharedStyles} from '../SharedStyles.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {
  LATEST_UPDATE_COUNT,
  UPDATES_CHANGED,
  canEditUpdates,
  fetchUpdates,
} from '../updates.js'

export class GrampsjsLatestUpdates extends GrampsjsAppStateMixin(LitElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
        }

        .heading {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 8px;
        }

        .heading a {
          font-size: 14px;
          margin-right: 16px;
        }

        grampsjs-update-list,
        p {
          margin: 0 var(--grampsjs-block-inset, 0);
        }
      `,
    ]
  }

  static get properties() {
    return {
      empty: {type: Boolean, reflect: true},
      _updates: {state: true},
    }
  }

  constructor() {
    super()
    this.empty = true
    this._updates = null
    this._handleChanged = e => {
      this._updates = e.detail.updates
    }
  }

  connectedCallback() {
    super.connectedCallback()
    window.addEventListener(UPDATES_CHANGED, this._handleChanged)
  }

  disconnectedCallback() {
    window.removeEventListener(UPDATES_CHANGED, this._handleChanged)
    super.disconnectedCallback()
  }

  firstUpdated() {
    this._load()
  }

  async _load() {
    try {
      this._updates = await fetchUpdates(this.appState)
    } catch {
      // the home page does without the block
    }
  }

  willUpdate() {
    this.empty =
      !this._updates ||
      (!this._updates.length && !canEditUpdates(this.appState))
  }

  render() {
    if (this.empty) {
      return ''
    }
    return html`
      <div class="heading">
        <h3>${this._('Latest updates')}</h3>
        <a href="/updates">${this._('All updates')}</a>
      </div>
      ${this._updates.length
        ? html`<grampsjs-update-list
            compact
            .updates="${this._updates.slice(0, LATEST_UPDATE_COUNT)}"
            .appState="${this.appState}"
          ></grampsjs-update-list>`
        : html`<p>${this._('No updates yet')}</p>`}
    `
  }
}

window.customElements.define('grampsjs-latest-updates', GrampsjsLatestUpdates)
