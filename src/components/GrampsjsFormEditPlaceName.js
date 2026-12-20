/*
Form for adding a new event reference
*/

import {css, html} from 'lit'
import '@material/web/checkbox/checkbox.js'

import './GrampsjsFormString.js'
import './GrampsjsFormSelectDate.js'
import {GrampsjsObjectForm} from './GrampsjsObjectForm.js'
import {emptyDate} from '../util.js'
import {LATIN_FORM, isLatinForm} from '../placeNames.js'

class GrampsjsFormEditPlaceName extends GrampsjsObjectForm {
  static get properties() {
    return {
      showDateInput: {type: Boolean},
      showLatinInput: {type: Boolean},
    }
  }

  static get styles() {
    return [
      super.styles,
      css`
        label.latin {
          display: flex;
          gap: 12px;
          align-items: flex-start;
          margin: 16px 0 8px;
        }

        label.latin small {
          display: block;
          color: var(--grampsjs-body-font-color-60);
        }
      `,
    ]
  }

  constructor() {
    super()
    this.showDateInput = false
    this.showLatinInput = false
  }

  renderForm() {
    return html`
      <grampsjs-form-string
        @formdata:changed="${this._handleFormData}"
        fullwidth
        id="place-name-value"
        label="${this._('Name')}"
        value="${this.data.value || ''}"
      >
      </grampsjs-form-string>
      ${this.showDateInput
        ? html`
            <grampsjs-form-select-date
              @formdata:changed="${this._handleFormData}"
              id="place-name-date"
              label="${this._('Date')}"
              .data="${this.data.date ?? emptyDate}"
              .appState="${this.appState}"
            >
            </grampsjs-form-select-date>
          `
        : ''}
      ${this.showLatinInput
        ? html`
            <label class="latin">
              <md-checkbox
                touch-target="wrapper"
                .checked="${isLatinForm(this.data)}"
                @change="${this._handleLatin}"
              ></md-checkbox>
              <span>
                ${this._('Latin form of the name')}
                <small
                  >${this._(
                    'Shown to readers who do not read Cyrillic. Without it, the name is transliterated automatically.'
                  )}</small
                >
              </span>
            </label>
          `
        : ''}
    `
  }

  _handleLatin(e) {
    const lang = e.target.checked
      ? LATIN_FORM
      : isLatinForm(this.data)
      ? ''
      : this.data.lang ?? ''
    this.data = {...this.data, lang}
    this.requestUpdate()
  }

  get isValid() {
    return !!this.data.value && this._areDateSelectValid()
  }

  _handleFormData(e) {
    const originalTarget = e.composedPath()[0]
    if (originalTarget.id === 'place-name-value') {
      this.data = {...this.data, value: e.detail.data}
    } else if (originalTarget.id === 'place-name-date') {
      this.data = {...this.data, date: e.detail.data}
    }
    super._handleFormData(e)
  }
}

window.customElements.define(
  'grampsjs-form-edit-placename',
  GrampsjsFormEditPlaceName
)
