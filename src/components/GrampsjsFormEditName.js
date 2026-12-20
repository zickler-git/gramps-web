/*
Form for adding a new event reference
*/

import {css, html} from 'lit'

import './GrampsjsFormName.js'
import './GrampsjsFormSelectType.js'
import './GrampsjsFormSelectObjectList.js'

import {GrampsjsObjectForm} from './GrampsjsObjectForm.js'
import {LATIN_NAME_TYPE} from '../personName.js'

class GrampsjsFormEditName extends GrampsjsObjectForm {
  static get properties() {
    return {
      isFormValid: {type: Boolean},
      // the primary name has no privacy switch, since the person would
      // then show as "Private"
      primary: {type: Boolean},
    }
  }

  static get styles() {
    return [
      super.styles,
      css`
        p.hint {
          font-size: 13px;
          color: var(--grampsjs-body-font-color-60);
          margin: 4px 0 12px;
        }
      `,
    ]
  }

  constructor() {
    super()
    this.isFormValid = false
    this.primary = false
  }

  renderForm() {
    return html`
      <grampsjs-form-select-type
        required
        id="name-type"
        noheading
        label="${this._('Name type')}"
        .appState="${this.appState}"
        typeName="name_types"
        defaultValue="Birth Name"
        .extraTypes="${[LATIN_NAME_TYPE]}"
        value=${this.data?.type?.string || this.data?.type || null}
        @formdata:changed="${this._handleFormData}"
      >
      </grampsjs-form-select-type>
      <p class="hint">
        ${this._(
          'A name of the type "Latin form" is shown to readers who do not read Cyrillic. Without it, the name is transliterated automatically.'
        )}
      </p>

      <grampsjs-form-name
        origintype
        id="name"
        @formdata:changed="${this._handleFormData}"
        .appState="${this.appState}"
        .data="${this.data}"
      >
      </grampsjs-form-name>
      ${this.renderRefCitationsAndNotes()}
      ${this.primary ? '' : this.renderPrivate()}
    `
  }

  _handleFormData(e) {
    super._handleFormData(e)
    this.checkFormValidity()
  }

  checkFormValidity() {
    const selectType = this.shadowRoot.querySelector(
      'grampsjs-form-select-type'
    )
    this.isFormValid = selectType === null ? true : selectType.isValid()
  }

  get isValid() {
    return this.isFormValid
  }
}

window.customElements.define('grampsjs-form-edit-name', GrampsjsFormEditName)
