import {html, css} from 'lit'

import {mdiLinkOff, mdiLinkPlus, mdiPencil, mdiPlus} from '@mdi/js'

import '@material/web/button/text-button'
import '@material/web/iconbutton/icon-button.js'

import {GrampsjsViewObjectsDetail} from './GrampsjsViewObjectsDetail.js'
import '../components/GrampsjsNoteContent.js'
import '../components/GrampsjsFormNoteRef.js'
import '../components/GrampsjsFormNewNote.js'
import '../components/GrampsjsFormEditNote.js'
import '../components/GrampsjsIcon.js'
import '../components/GrampsjsTooltip.js'
import {fireEvent, makeHandle, toWritableObject} from '../util.js'
import {
  canTranslateNote,
  fetchNoteTranslation,
  noteTranslations,
  translationCandidates,
  translationFor,
  translationHtml,
} from '../noteTranslations.js'
import {languageName, translationNoteType} from '../blogTranslations.js'
import {readerTranslationTexts} from '../readerTranslation.js'

// notes found to be in the reader's language already, as "lang:handle"
const sameLanguage = new Set()

export class GrampsjsViewObjectNotes extends GrampsjsViewObjectsDetail {
  static get styles() {
    return [
      super.styles,
      css`
        :host {
          margin: 0;
        }

        div.note-content {
          padding-top: 1.6em;
          padding-bottom: 1.6em;
        }

        div.note-meta {
          margin-top: 0.4em;
          display: flex;
          justify-content: flex-start;
        }

        div.note-edit-meta {
          margin-bottom: 1.2em;
        }

        div.note-translation {
          font-size: 13px;
          color: var(--grampsjs-body-font-color-60);
          margin-top: -1em;
          margin-bottom: 0.6em;
          display: flex;
          flex-wrap: wrap;
          gap: 4px 12px;
          align-items: center;
        }

        div.note-translation a,
        div.note-translation button.link {
          color: var(--mdc-theme-primary);
          cursor: pointer;
          background: none;
          border: none;
          padding: 0;
          font: inherit;
          text-decoration: underline;
        }

        div.note-translation .machine {
          color: #b26a00;
        }
      `,
    ]
  }

  static get properties() {
    return {
      numberOfNotes: {type: Number},
      objType: {type: String},
      _translations: {state: true},
      _showOriginal: {state: true},
      _translating: {state: true},
      _failed: {state: true},
    }
  }

  constructor() {
    super()
    this.numberOfNotes = 0
    this.objType = ''
    // translations by the handle of the original note
    this._translations = new Map()
    this._showOriginal = new Set()
    this._translating = ''
    this._failed = ''
  }

  _arrangeData(objects) {
    super._arrangeData(objects)
    this._loadTranslations()
  }

  // The translations of the notes: the notes that link to them
  async _loadTranslations() {
    const notes = this._data.filter(n => n.gramps_id)
    const handles = [...new Set(notes.flatMap(translationCandidates))]
    if (handles.length === 0) {
      this._translations = new Map()
      return
    }
    const options = encodeURIComponent(
      JSON.stringify({link_format: '/{obj_class}/{gramps_id}'})
    )
    const res = await this.appState.apiGet(
      `/api/notes/?locale=${
        this.appState.i18n.lang || 'en'
      }&formats=html&format_options=${options}&handles=${handles.join(',')}`
    )
    if (!('data' in res)) {
      return
    }
    this._translations = new Map(
      notes.map(note => [note.handle, noteTranslations(note, res.data)])
    )
  }

  async _translateNote(note) {
    const lang = this.appState.i18n.lang
    this._translating = note.handle
    this._failed = ''
    try {
      const result = await fetchNoteTranslation(
        this.appState,
        note.handle,
        lang,
        languageName(lang, 'en')
      )
      if (result.same) {
        // already in the reader's language
        sameLanguage.add(`${lang}:${note.handle}`)
        this._translating = ''
        return
      }
      const shown = new Set(this._showOriginal)
      shown.delete(note.handle)
      this._showOriginal = shown
      await this._reloadNotes()
    } catch {
      this._failed = note.handle
    }
    this._translating = ''
  }

  async _markReviewed(translation) {
    const {handle} = translation.note
    const res = await this.appState.apiGet(`/api/notes/${handle}`)
    if (!('data' in res)) {
      return
    }
    const data = {
      ...toWritableObject(res.data),
      type: translationNoteType(translation.lang, false),
    }
    const put = await this.appState.apiPut(`/api/notes/${handle}`, data)
    if ('error' in put) {
      fireEvent(this, 'grampsjs:error', {message: put.error})
      return
    }
    this._loadTranslations()
  }

  _toggleOriginal(handle) {
    const shown = new Set(this._showOriginal)
    if (shown.has(handle)) {
      shown.delete(handle)
    } else {
      shown.add(handle)
    }
    this._showOriginal = shown
  }

  // The line under a note: for readers its translation and a button to see
  // the original, or a button to translate it; for editors its translations
  _renderTranslation(obj, translation, translations) {
    const lang = this.appState.i18n.lang
    const texts = readerTranslationTexts(lang)
    const showOriginal = this._showOriginal.has(obj.handle)
    const parts = []
    if (this.edit) {
      for (const t of translations) {
        parts.push(html`<span>
          <a href="/note/${t.note.gramps_id}">${languageName(t.lang, lang)}</a>
          ${t.machine
            ? html`·
                <span class="machine"
                  >${this._(
                    'Machine translation, not reviewed by a person'
                  )}</span
                >
                ·
                <button class="link" @click="${() => this._markReviewed(t)}">
                  ${this._('Mark as reviewed')}
                </button>`
            : ''}
        </span>`)
      }
    } else if (translation) {
      if (translation.machine && !showOriginal) {
        parts.push(html`<span>${texts.notice}</span>`)
      }
      parts.push(html`<button
        class="link"
        @click="${() => this._toggleOriginal(obj.handle)}"
      >
        ${showOriginal ? texts.showTranslation : texts.showOriginal}
      </button>`)
    } else if (
      this.appState.frontendConfig?.translateUrl &&
      canTranslateNote(obj, lang) &&
      !sameLanguage.has(`${lang}:${obj.handle}`)
    ) {
      parts.push(
        this._translating === obj.handle
          ? html`<span>${texts.translating}</span>`
          : html`<button
              class="link"
              @click="${() => this._translateNote(obj)}"
            >
              ${texts.translateNote}
            </button>`
      )
      if (this._failed === obj.handle) {
        parts.push(html`<span>${texts.failed}</span>`)
      }
    }
    return parts.length
      ? html`<div class="note-translation">${parts}</div>`
      : ''
  }

  // eslint-disable-next-line class-methods-use-this
  getUrl() {
    if (this.handles.length === 0) {
      return ''
    }
    const options = {
      link_format: `/{obj_class}/{gramps_id}`,
    }
    return `/api/notes/?locale=${
      this.appState.i18n.lang || 'en'
    }&profile=all&extend=all&backlinks=true&formats=html&handles=${this.handles.join(
      ','
    )}&format_options=${encodeURIComponent(JSON.stringify(options))}`
  }

  renderElements() {
    return html`${this._data.map((obj, i) => this.renderNote(obj, i))} `
  }

  // eslint-disable-next-line class-methods-use-this
  renderLoading() {
    const skeleton =
      '<p><span class="skeleton" style="width:100%;">&nbsp;</span></p>'
    const skeletonNotes = Array(this.numberOfNotes)
      .fill()
      .map(
        () => html` <div class="note-content">
          <grampsjs-note-content
            framed
            content="${skeleton}"
          ></grampsjs-note-content>
        </div>`
      )
    return html`${skeletonNotes}`
  }

  renderEdit() {
    return html`
      <div>
        <md-icon-button class="edit" @click="${this._handleShareClick}">
          <grampsjs-icon
            path="${mdiLinkPlus}"
            color="var(--mdc-theme-secondary)"
          ></grampsjs-icon>
        </md-icon-button>
        <md-icon-button class="edit" @click="${this._handleAddClick}">
          <grampsjs-icon
            path="${mdiPlus}"
            color="var(--mdc-theme-secondary)"
          ></grampsjs-icon>
        </md-icon-button>
      </div>
    `
  }

  _handleAddClick() {
    this.dialogContent = html`
      <grampsjs-form-new-note
        @object:save="${this._handleNewNoteSave}"
        @object:cancel="${this._handleNoteCancel}"
        .appState="${this.appState}"
        dialogTitle="${this._('Create and add a new note')}"
        objType="${this.objType}"
      >
      </grampsjs-form-new-note>
    `
  }

  _handleShareClick() {
    this.dialogContent = html`
      <grampsjs-form-noteref
        new
        @object:save="${this._handleNoteRefSave}"
        @object:cancel="${this._handleNoteCancel}"
        .appState="${this.appState}"
        objType="${this.objType}"
        dialogTitle=${this._('Select an existing note')}
      >
      </grampsjs-form-noteref>
    `
  }

  renderNote(obj, i) {
    const translations = this._translations.get(obj.handle) ?? []
    const translation = translationFor(translations, this.appState.i18n.lang)
    const shown =
      translation && !this.edit && !this._showOriginal.has(obj.handle)
        ? translationHtml(
            translation.note.formatted?.html || translation.note.text?.string
          )
        : obj?.formatted?.html || obj?.text?.string || ''
    return html`
      <div class="note-content">
        <grampsjs-note-content
          framed
          grampsId="${obj.gramps_id}"
          content="${shown}"
        ></grampsjs-note-content>
      </div>
      ${this._renderTranslation(obj, translation, translations)}
      ${this.edit || !obj.gramps_id
        ? ''
        : html`<div class="note-meta">
            <md-text-button href="/note/${obj.gramps_id}">
              ${this._('Details')}
            </md-text-button>
          </div>`}
      <div class="note-edit-meta">
        ${this.edit && obj.gramps_id
          ? html`
              <md-icon-button
                @click="${() => this._handleNoteEditClick(obj)}"
                id="edit-note-${i}"
                aria-label="${this._('Edit Note')}"
              >
                <grampsjs-icon
                  path="${mdiPencil}"
                  class="edit"
                  color="var(--mdc-theme-secondary)"
                ></grampsjs-icon>
              </md-icon-button>
              <grampsjs-tooltip
                for="edit-note-${i}"
                content="${this._('Edit Note')}"
              ></grampsjs-tooltip>
            `
          : ''}
        ${this.edit
          ? html`
              <md-icon-button
                @click="${() => this._handleNoteRefDel(i)}"
                id="del-note-${i}"
                aria-label="${this._('Remove note')}"
              >
                <grampsjs-icon
                  path="${mdiLinkOff}"
                  class="edit"
                  color="var(--mdc-theme-secondary)"
                  icon="delete"
                ></grampsjs-icon>
              </md-icon-button>
              <grampsjs-tooltip
                for="del-note-${i}"
                content="${this._('Remove note')}"
              ></grampsjs-tooltip>
            `
          : ''}
      </div>
    `
  }

  _handleNoteEditClick(obj) {
    // backlinks lists the handles of the referencing objects by class
    const referrers = new Set(Object.values(obj.backlinks ?? {}).flat())
    this.dialogContent = html`
      <grampsjs-form-edit-note
        noReset
        ?shared="${referrers.size > 1}"
        @object:save="${this._handleNoteEditSave}"
        @object:cancel="${this._handleNoteCancel}"
        .appState="${this.appState}"
        .data="${toWritableObject(obj)}"
        dialogTitle="${this._('Edit Note')}"
      >
      </grampsjs-form-edit-note>
    `
  }

  // The note is saved on its own, not as part of the object being edited.
  // The dialog stays open until the save succeeded; saving is disabled while
  // a save is pending, so that an older text never overwrites a newer one.
  async _handleNoteEditSave(e) {
    e.preventDefault()
    e.stopPropagation()
    const form = e.target
    const {editor} = form
    const {data} = e.detail
    if (form.saving) {
      return
    }
    form.saving = true
    const res = await this.appState.apiPut(`/api/notes/${data.handle}`, data)
    form.saving = false
    if ('error' in res) {
      fireEvent(this, 'grampsjs:error', {message: res.error})
      return
    }
    this._reloadNotes()
    // Keep editing if the text changed in the meantime
    if (editor.data !== data.text) {
      form.markSaved(data.text)
      return
    }
    // The dialog may have been cancelled, and another opened, meanwhile
    if (form.isConnected) {
      editor.discardDraft()
      this.dialogContent = ''
    }
  }

  // Fetch the notes again without showing the loading skeleton
  async _reloadNotes() {
    const res = await this.appState.apiGet(this.getUrl())
    if ('data' in res) {
      this._arrangeData(res.data)
    }
  }

  _handleNoteRefDel(index) {
    fireEvent(this, 'edit:action', {action: 'delNoteRef', index})
  }

  _handleNewNoteSave(e) {
    const handle = makeHandle()
    fireEvent(this, 'edit:action', {
      action: 'newNote',
      data: {handle, ...e.detail.data},
    })
    e.preventDefault()
    e.stopPropagation()
    this.dialogContent = ''
  }

  _handleNoteRefSave(e) {
    fireEvent(this, 'edit:action', {action: 'addNoteRef', ...e.detail})
    e.preventDefault()
    e.stopPropagation()
    this.dialogContent = ''
  }

  _handleNoteCancel() {
    this.dialogContent = ''
  }
}

window.customElements.define(
  'grampsjs-view-object-notes',
  GrampsjsViewObjectNotes
)
