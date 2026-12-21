/*
The number of objects of each type in the tree, as a list whose rows lead
to the lists
*/

import {LitElement, html, css} from 'lit'

import {sharedStyles} from '../SharedStyles.js'
import {objectIconPath} from '../util.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import './GrampsjsIcon.js'

// [key in the object counts, icon, list path, label]
const TYPES = [
  ['people', 'person', 'people', 'People'],
  ['families', 'family', 'families', 'Families'],
  ['events', 'event', 'events', 'Events'],
  ['places', 'place', 'places', 'Places'],
  ['sources', 'source', 'sources', 'Sources'],
  ['citations', 'citation', 'citations', 'Citations'],
  ['repositories', 'repository', 'repositories', 'Repositories'],
  ['notes', 'note', 'notes', 'Notes'],
  ['media', 'media', 'medialist', 'Media'],
]

export class GrampsjsStatistics extends GrampsjsAppStateMixin(LitElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
        }

        /* one link per type, the whole row clickable. A list rather than a
           table: Safari does not position a link's overlay against a table
           row, so the overlays of all rows covered the page and every tap
           opened the last row's list */
        ul {
          list-style: none;
          margin: 0 0 8px 0;
          padding: 0;
        }

        a,
        a:link,
        a:visited,
        a:hover {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 16px;
          border-radius: 8px;
          color: var(--grampsjs-body-font-color);
          text-decoration: none;
          outline: none;
        }

        a:hover {
          background-color: var(--grampsjs-body-font-color-5);
        }

        a:focus-visible {
          outline: 2px solid var(--md-sys-color-primary);
          outline-offset: -2px;
        }

        grampsjs-icon {
          flex: none;
          color: var(--grampsjs-text-secondary-color);
        }

        .label {
          flex: 1;
          min-width: 0;
        }

        .number {
          font-weight: var(--grampsjs-font-weight-medium);
          font-variant-numeric: tabular-nums;
        }
      `,
    ]
  }

  static get properties() {
    return {
      data: {type: Object},
    }
  }

  constructor() {
    super()
    this.data = {}
  }

  render() {
    const format = this._numberFormat()
    return html`
      <h3>${this._('Statistics')}</h3>
      <ul>
        ${TYPES.filter(([key]) => key in this.data).map(
          ([key, icon, path, label]) => html`
            <li>
              <a href="/${path}">
                <grampsjs-icon
                  path="${objectIconPath[icon]}"
                  color="currentColor"
                  height="20"
                  width="20"
                ></grampsjs-icon>
                <span class="label">${this._(label)}</span>
                <span class="number">${format.format(this.data[key])}</span>
              </a>
            </li>
          `
        )}
      </ul>
    `
  }

  // Gramps language codes such as pt_BR become the BCP 47 tag pt-BR
  _numberFormat() {
    const lang = (this.appState?.i18n?.lang || '').replace('_', '-')
    try {
      return new Intl.NumberFormat(lang || undefined)
    } catch {
      return new Intl.NumberFormat()
    }
  }
}

window.customElements.define('grampsjs-statistics', GrampsjsStatistics)
