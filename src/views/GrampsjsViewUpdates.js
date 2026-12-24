/*
The "All updates" page: what is new on the site, the latest first. Editors
add, change and delete the entries here.
*/

import {html, css} from 'lit'
import '@material/web/button/filled-tonal-button.js'
import '@material/web/button/text-button'
import '@material/web/dialog/dialog'
import '@material/web/textfield/filled-text-field'
import {mdiPlus} from '@mdi/js'

import {GrampsjsView} from './GrampsjsView.js'
import '../components/GrampsjsIcon.js'
import '../components/GrampsjsUpdateList.js'
import {fireEvent} from '../util.js'
import {
  UPDATES_CHANGED,
  UPDATE_TEXT_MAX,
  UPDATE_TITLE_MAX,
  canEditUpdates,
  deleteUpdate,
  fetchUpdates,
  normalizeTextLinks,
  normalizeUpdateLink,
  saveUpdate,
  today,
  updatesAvailable,
} from '../updates.js'

export class GrampsjsViewUpdates extends GrampsjsView {
  static get styles() {
    return [
      super.styles,
      css`
        .page {
          max-width: 46rem;
        }

        .header {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px 16px;
          margin-bottom: 24px;
        }

        .header h2 {
          margin: 0;
        }

        md-dialog {
          width: min(560px, calc(100vw - 32px));
        }

        .form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form md-filled-text-field {
          width: 100%;
        }
      `,
    ]
  }

  static get properties() {
    return {
      _updates: {state: true},
      // the entry in the form, or null
      _editing: {state: true},
      // the entry to be deleted once confirmed, or null
      _deleting: {state: true},
      _saving: {state: true},
      _linkError: {state: true},
    }
  }

  constructor() {
    super()
    this._updates = null
    this._editing = null
    this._deleting = null
    this._saving = false
    this._linkError = false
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

  // the entries are loaded anew whenever the page is opened
  updated(changed) {
    super.updated(changed)
    if (
      changed.has('active') &&
      this.active &&
      updatesAvailable(this.appState)
    ) {
      this._load()
    }
  }

  async _load() {
    try {
      this._updates = await fetchUpdates(this.appState)
    } catch (err) {
      this._updates ??= []
      fireEvent(this, 'grampsjs:error', {message: err.message})
    }
  }

  renderContent() {
    const canEdit = canEditUpdates(this.appState)
    return html`
      <div class="page">
        <div class="header">
          <h2>${this._('All updates')}</h2>
          ${canEdit
            ? html`<md-filled-tonal-button
                id="add"
                @click="${() => this._edit({date: today()})}"
              >
                <grampsjs-icon
                  slot="icon"
                  path="${mdiPlus}"
                  color="currentColor"
                ></grampsjs-icon>
                ${this._('Add update')}
              </md-filled-tonal-button>`
            : ''}
        </div>
        ${this._renderList(canEdit)}
      </div>
      ${this._editing ? this._renderForm() : ''}
      ${this._deleting ? this._renderDeleteDialog() : ''}
    `
  }

  _renderList(canEdit) {
    if (!updatesAvailable(this.appState) || this._updates?.length === 0) {
      return html`<p>${this._('No updates yet')}</p>`
    }
    return html`
      <grampsjs-update-list
        .updates="${this._updates ?? []}"
        .appState="${this.appState}"
        ?editable="${canEdit}"
        @update:edit="${e => this._edit(e.detail.update)}"
        @update:delete="${e => {
          this._deleting = e.detail.update
        }}"
      ></grampsjs-update-list>
    `
  }

  _edit(update) {
    this._linkError = false
    this._editing = update
  }

  _closeForm(e) {
    // Escape while saving keeps the form, so nothing typed is lost
    if (this._saving) {
      e?.preventDefault()
      return
    }
    this._editing = null
  }

  _renderForm() {
    const {id, date = '', title = '', text = '', link = ''} = this._editing
    return html`
      <md-dialog open @cancel="${this._closeForm}">
        <span slot="headline"
          >${this._(id ? 'Edit update' : 'Add update')}</span
        >
        <div slot="content" class="form">
          <md-filled-text-field
            id="date"
            type="date"
            required
            label="${this._('Date')}"
            .value="${date}"
          ></md-filled-text-field>
          <md-filled-text-field
            id="title"
            required
            maxlength="${UPDATE_TITLE_MAX}"
            label="${this._('Title')}"
            .value="${title}"
          ></md-filled-text-field>
          <md-filled-text-field
            id="text"
            type="textarea"
            rows="5"
            maxlength="${UPDATE_TEXT_MAX}"
            label="${this._('Text')}"
            supporting-text="${this._('Links: [text](address)')}"
            .value="${text}"
          ></md-filled-text-field>
          <md-filled-text-field
            id="link"
            label="${this._('Link')}"
            supporting-text="${this._(
              'A page of this site or a web address, optional'
            )}"
            ?error="${this._linkError}"
            error-text="${this._('This is not a valid link')}"
            .value="${link}"
            @input="${() => {
              this._linkError = false
            }}"
          ></md-filled-text-field>
        </div>
        <div slot="actions">
          <md-text-button
            ?disabled="${this._saving}"
            @click="${this._closeForm}"
            >${this._('Cancel')}</md-text-button
          >
          <md-text-button
            id="save"
            ?disabled="${this._saving}"
            @click="${this._save}"
            >${this._('_Save')}</md-text-button
          >
        </div>
      </md-dialog>
    `
  }

  async _save() {
    const field = id => this.renderRoot.querySelector(`md-dialog #${id}`)
    const value = id => field(id).value.trim()
    if (!value('title')) {
      field('title').value = ''
    }
    if (!['date', 'title'].every(id => field(id).reportValidity())) {
      return
    }
    const link = normalizeUpdateLink(value('link'))
    if (link === null) {
      this._linkError = true
      return
    }
    const entry = {
      id: this._editing.id,
      date: value('date'),
      title: value('title'),
      text: normalizeTextLinks(value('text')),
      link,
    }
    await this._run(async () => {
      await saveUpdate(this.appState, entry)
      this._editing = null
    })
  }

  // Runs a change, with the dialog's buttons disabled; an error is shown and
  // leaves the dialog open
  async _run(change) {
    this._saving = true
    try {
      await change()
    } catch (err) {
      fireEvent(this, 'grampsjs:error', {message: err.message})
    }
    this._saving = false
  }

  _closeDelete() {
    this._deleting = null
  }

  _renderDeleteDialog() {
    return html`
      <md-dialog open @cancel="${this._closeDelete}">
        <span slot="headline">${this._('Delete this update?')}</span>
        <div slot="content">${this._deleting.title}</div>
        <div slot="actions">
          <md-text-button
            ?disabled="${this._saving}"
            @click="${this._closeDelete}"
            >${this._('Cancel')}</md-text-button
          >
          <md-text-button
            id="confirm-delete"
            ?disabled="${this._saving}"
            @click="${this._delete}"
            >${this._('Delete')}</md-text-button
          >
        </div>
      </md-dialog>
    `
  }

  _delete() {
    return this._run(async () => {
      await deleteUpdate(this.appState, this._deleting.id)
      this._deleting = null
    })
  }
}

window.customElements.define('grampsjs-view-updates', GrampsjsViewUpdates)
