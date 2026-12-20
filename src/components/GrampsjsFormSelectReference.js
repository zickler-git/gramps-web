// A dialog to pick an object of the tree, of type `objectType`, for the
// essay editor; it fires `object:save` with {handle} as soon as an object
// is picked.

import {html} from 'lit'

import './GrampsjsFormSelectObjectList.js'
import {GrampsjsObjectForm} from './GrampsjsObjectForm.js'
import {fireEvent} from '../util.js'

class GrampsjsFormSelectReference extends GrampsjsObjectForm {
  static get properties() {
    return {
      ...super.properties,
      objectType: {type: String},
    }
  }

  constructor() {
    super()
    this.objectType = 'person'
  }

  _handleFormData(e) {
    super._handleFormData(e)
    if (e.composedPath()[0].id === 'reference-select-list') {
      const [handle] = e.detail.data
      this.data = handle ? {handle} : {}
      if (handle) {
        this._handleDialogSave()
      }
    }
  }

  get isValid() {
    return Boolean(this.data?.handle)
  }

  _handleDialogSave() {
    fireEvent(this, 'object:save', {data: this.data})
    this._reset()
  }

  renderForm() {
    return html`
      <grampsjs-form-select-object-list
        fixedMenuPosition
        style="min-height: 300px;"
        objectType="${this.objectType}"
        .appState="${this.appState}"
        id="reference-select"
        label="${this._('Select')}"
        class="edit"
      ></grampsjs-form-select-object-list>
    `
  }
}

window.customElements.define(
  'grampsjs-form-select-reference',
  GrampsjsFormSelectReference
)
