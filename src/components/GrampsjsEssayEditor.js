// The editor of an essay in Markdown (see essay.js): the text, a preview
// and buttons that insert headings, callouts, tables, images of the tree and
// links to its people, families, places and sources. It starts with `value`,
// the text as saved, and fires `essay-editor:changed` with {markdown} when
// the text changes. Like the rich text editor it keeps a draft while the
// text is not saved.

import {html, css, LitElement} from 'lit'
import '@material/web/iconbutton/icon-button.js'
import '@material/web/tabs/tabs.js'
import '@material/web/tabs/primary-tab.js'
import {
  mdiAccount,
  mdiAccountMultiple,
  mdiAlertOutline,
  mdiBookOpenVariant,
  mdiFormatBold,
  mdiFormatHeader2,
  mdiFormatHeader3,
  mdiFormatItalic,
  mdiFormatListBulleted,
  mdiImageOutline,
  mdiImagePlus,
  mdiInformationOutline,
  mdiMapMarker,
  mdiTable,
} from '@mdi/js'

import './GrampsjsIcon.js'
import './GrampsjsEssay.js'
import './GrampsjsFormSelectReference.js'
import './GrampsjsFormNewMedia.js'
import {sharedStyles} from '../SharedStyles.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {clearDraft, getDraft, saveDraft} from '../api.js'
import {fireEvent} from '../util.js'
import {
  callout,
  tableTemplate,
  imageMarkup,
  insertBlock,
  insertInline,
  makeHeading,
  referenceMarkup,
  wrapSelection,
} from '../essayEdit.js'
import {ESSAY_OBJECT_TYPES} from '../essay.js'

const DRAFT_DELAY = 1000

const DIALOG_TITLES = {
  media: 'Image from the tree',
  person: 'Person',
  family: 'Family',
  place: 'Place',
  source: 'Source',
}

// an image alone on the line before the cursor: another image goes next to it
const IMAGE_BEFORE = /!\[[^\]\n]*\]\(media:[\w-]+\)[ \t]*$/

export class GrampsjsEssayEditor extends GrampsjsAppStateMixin(LitElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
        }

        md-tabs {
          margin-bottom: 8px;
          --md-primary-tab-container-color: transparent;
        }

        .toolbar {
          position: sticky;
          top: 64px;
          z-index: 2;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 2px;
          padding: 4px;
          border-radius: 8px 8px 0 0;
          background-color: var(--md-sys-color-surface-container-high, #eee);
        }

        .toolbar .sep {
          width: 1px;
          height: 24px;
          margin: 0 6px;
          background-color: var(--grampsjs-body-font-color-20);
        }

        md-icon-button {
          --md-icon-button-icon-size: 22px;
        }

        textarea {
          display: block;
          box-sizing: border-box;
          width: 100%;
          min-height: 30rem;
          padding: 12px 14px;
          border: none;
          border-bottom: 1px solid var(--grampsjs-body-font-color-40);
          border-radius: 0 0 4px 4px;
          background-color: var(
            --md-sys-color-surface-container-highest,
            #f4f4f4
          );
          color: var(--grampsjs-body-font-color);
          font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
          font-size: 14.5px;
          line-height: 1.6;
          resize: none;
          overflow: hidden;
          tab-size: 2;
        }

        textarea:focus {
          outline: none;
          border-bottom: 2px solid var(--md-sys-color-primary);
        }

        .hint {
          font-size: 13px;
          line-height: 1.5;
          color: var(--grampsjs-text-secondary-color);
          margin: 6px 2px 0 2px;
        }

        .hint code {
          font-size: 12.5px;
        }

        .preview {
          min-height: 30rem;
          padding: 4px 2px;
        }

        .empty {
          color: var(--grampsjs-text-secondary-color);
          font-style: italic;
        }
      `,
    ]
  }

  static get properties() {
    return {
      value: {type: String},
      _text: {type: String},
      _tab: {type: String},
      _dialog: {type: String},
    }
  }

  constructor() {
    super()
    this.value = ''
    this._text = ''
    this._tab = 'write'
    this._dialog = ''
    this._draftTimer = null
    this._boundSaveDraftNow = this._saveDraftNow.bind(this)
  }

  willUpdate(changed) {
    if (changed.has('value')) {
      this._text = this.value ?? ''
    }
  }

  firstUpdated() {
    this._restoreDraft()
  }

  updated() {
    this._fitTextarea()
  }

  // the text area grows with the text, so the page scrolls, not the area
  _fitTextarea() {
    const area = this._textarea
    if (!area) {
      return
    }
    const {scrollY} = window
    area.style.height = 'auto'
    area.style.height = `${area.scrollHeight + 2}px`
    window.scrollTo(window.scrollX, scrollY)
  }

  connectedCallback() {
    super.connectedCallback()
    window.addEventListener('beforeunload', this._boundSaveDraftNow)
  }

  disconnectedCallback() {
    window.removeEventListener('beforeunload', this._boundSaveDraftNow)
    // the form drops the editor when it starts afresh and discards the draft
    clearTimeout(this._draftTimer)
    super.disconnectedCallback()
  }

  render() {
    return html`
      <md-tabs
        .activeTabIndex="${this._tab === 'write' ? 0 : 1}"
        @change="${this._handleTab}"
      >
        <md-primary-tab>${this._('Write')}</md-primary-tab>
        <md-primary-tab>${this._('Preview')}</md-primary-tab>
      </md-tabs>
      ${this._tab === 'write' ? this._renderWrite() : this._renderPreview()}
      ${this._renderDialog()}
    `
  }

  _renderWrite() {
    const button = (path, label, handler) => html`
      <md-icon-button
        title="${label}"
        aria-label="${label}"
        @click="${handler}"
      >
        <grampsjs-icon
          path="${path}"
          color="var(--md-sys-color-on-surface-variant)"
        ></grampsjs-icon>
      </md-icon-button>
    `
    return html`
      <div class="toolbar" role="toolbar">
        ${button(mdiFormatHeader2, this._('Section'), () =>
          this._edit(s =>
            makeHeading(this._text, s, 2, this._('Section title'))
          )
        )}
        ${button(mdiFormatHeader3, this._('Subsection'), () =>
          this._edit(s =>
            makeHeading(this._text, s, 3, this._('Section title'))
          )
        )}
        ${button(mdiFormatBold, this._('Bold'), () =>
          this._edit(s =>
            wrapSelection(this._text, s, '**', '**', this._('text'))
          )
        )}
        ${button(mdiFormatItalic, this._('Italic'), () =>
          this._edit(s =>
            wrapSelection(this._text, s, '*', '*', this._('text'))
          )
        )}
        ${button(mdiFormatListBulleted, this._('List'), () =>
          this._edit(s =>
            insertBlock(
              this._text,
              s,
              `- ${this._('first')}\n- ${this._('second')}`,
              this._('first')
            )
          )
        )}
        <span class="sep"></span>
        ${button(mdiInformationOutline, this._('Note box'), () =>
          this._edit(s =>
            insertBlock(
              this._text,
              s,
              callout('NOTE', this._('What is established.'), this._('Text')),
              this._('Text')
            )
          )
        )}
        ${button(mdiAlertOutline, this._('Warning box'), () =>
          this._edit(s =>
            insertBlock(
              this._text,
              s,
              callout('WARNING', this._('Weakest point.'), this._('Text')),
              this._('Text')
            )
          )
        )}
        ${button(mdiTable, this._('Table'), () =>
          this._edit(s =>
            insertBlock(
              this._text,
              s,
              tableTemplate([
                this._('Date'),
                this._('Event'),
                this._('Source'),
              ]),
              this._('Date')
            )
          )
        )}
        <span class="sep"></span>
        ${button(mdiImageOutline, this._('Image from the tree'), () =>
          this._openDialog('media')
        )}
        ${button(mdiImagePlus, this._('Upload an image'), () =>
          this._openDialog('upload')
        )}
        <span class="sep"></span>
        ${button(mdiAccount, this._('Person'), () =>
          this._openDialog('person')
        )}
        ${button(mdiAccountMultiple, this._('Family'), () =>
          this._openDialog('family')
        )}
        ${button(mdiMapMarker, this._('Place'), () =>
          this._openDialog('place')
        )}
        ${button(mdiBookOpenVariant, this._('Source'), () =>
          this._openDialog('source')
        )}
      </div>
      <textarea
        id="essay-text"
        spellcheck="true"
        .value="${this._text}"
        @input="${this._handleInput}"
        aria-label="${this._('Content')}"
      ></textarea>
      <p class="hint">
        <code>## ${this._('Section title')}</code> —
        ${this._('a section in the contents')} ·
        <code>**${this._('bold')}**</code> ·
        <code>*${this._('italics')}*</code> ·
        ${this._('an empty line starts a new paragraph')} ·
        ${this._('photos on adjacent lines stand side by side')} ·
        <code>[[person:I0042|${this._('your text')}]]</code> —
        ${this._('a link with your own text')}
      </p>
    `
  }

  _renderPreview() {
    return html`
      <div class="preview">
        ${this._text.trim()
          ? html`<grampsjs-essay
              .markdown="${this._text}"
              .appState="${this.appState}"
            ></grampsjs-essay>`
          : html`<p class="empty">${this._('Nothing to show right now')}</p>`}
      </div>
    `
  }

  _renderDialog() {
    if (this._dialog === 'upload') {
      return html`
        <grampsjs-form-new-media
          @object:save="${this._handleUploadSave}"
          @object:cancel="${this._closeDialog}"
          .appState="${this.appState}"
          dialogTitle="${this._('Add a new media object')}"
        ></grampsjs-form-new-media>
      `
    }
    if (this._dialog) {
      return html`
        <grampsjs-form-select-reference
          objectType="${this._dialog}"
          @object:save="${this._handleReferenceSave}"
          @object:cancel="${this._closeDialog}"
          .appState="${this.appState}"
          dialogTitle="${this._(DIALOG_TITLES[this._dialog] ?? 'Select')}"
        ></grampsjs-form-select-reference>
      `
    }
    return ''
  }

  get _textarea() {
    return this.renderRoot.getElementById('essay-text')
  }

  _handleTab(e) {
    this._tab = e.target.activeTabIndex === 1 ? 'preview' : 'write'
  }

  _handleInput(e) {
    this._setText(e.target.value)
    this._fitTextarea()
  }

  _setText(text) {
    this._text = text
    fireEvent(this, 'essay-editor:changed', {markdown: text})
    this._saveDraftLater()
  }

  // An edit of the text by a button, keeping the selection it returns
  _edit(fn, selection = null) {
    const textarea = this._textarea
    const current = selection ?? {
      start: textarea?.selectionStart ?? this._text.length,
      end: textarea?.selectionEnd ?? this._text.length,
    }
    const {text, start, end} = fn(current)
    this._setText(text)
    this.updateComplete.then(() => {
      const area = this._textarea
      if (!area) {
        return
      }
      area.value = text
      this._fitTextarea()
      area.focus({preventScroll: true})
      area.setSelectionRange(start, end)
    })
  }

  // the dialogs lose the selection, so it is kept while they are open
  _openDialog(type) {
    const textarea = this._textarea
    this._selection = {
      start: textarea?.selectionStart ?? this._text.length,
      end: textarea?.selectionEnd ?? this._text.length,
    }
    this._dialog = type
  }

  _closeDialog() {
    this._dialog = ''
  }

  async _handleReferenceSave(e) {
    e.stopPropagation()
    const type = this._dialog
    this._dialog = ''
    const {handle} = e.detail.data ?? {}
    if (handle) {
      await this._insertObject(type, handle)
    }
  }

  async _handleUploadSave(e) {
    e.preventDefault()
    e.stopPropagation()
    const form = this.renderRoot.querySelector('grampsjs-form-new-media')
    const result = await form.upload(e.detail.data)
    this._dialog = ''
    if (result && 'data' in result) {
      await this._insertObject('media', result.data.handle)
    }
  }

  // The image or the link of an object, at the place the dialog was opened
  async _insertObject(type, handle) {
    const keys = type === 'media' ? 'gramps_id,desc' : 'gramps_id'
    const res = await this.appState.apiGet(
      `/api/${ESSAY_OBJECT_TYPES[type]}/${handle}?keys=${keys}`
    )
    const grampsId = res?.data?.gramps_id
    if (!grampsId) {
      return
    }
    const selection = this._selection
    if (type === 'media') {
      const markup = imageMarkup(grampsId, res.data.desc)
      this._edit(s => {
        const before = this._text.slice(0, s.start)
        return IMAGE_BEFORE.test(before)
          ? insertInline(this._text, s, `\n${markup}`)
          : insertBlock(this._text, s, markup)
      }, selection)
    } else {
      this._edit(
        s => insertInline(this._text, s, referenceMarkup(type, grampsId)),
        selection
      )
    }
  }

  get _draftKey() {
    const {page, pageId} = this.appState?.path ?? {page: '', pageId: ''}
    return `${page}:${pageId}:${this.id}`
  }

  // a draft of this text, not saved yet, is taken up again
  _restoreDraft() {
    const draft = getDraft(this._draftKey)
    if (!draft) {
      return
    }
    if (draft.base !== this.value || draft.data === this.value) {
      clearDraft(this._draftKey)
      return
    }
    this._setText(draft.data)
  }

  _saveDraftLater() {
    clearTimeout(this._draftTimer)
    this._draftTimer = setTimeout(this._boundSaveDraftNow, DRAFT_DELAY)
  }

  _saveDraftNow() {
    clearTimeout(this._draftTimer)
    if (this._text === this.value || !this._text.trim()) {
      clearDraft(this._draftKey)
    } else {
      saveDraft(this._draftKey, this._text, this.value)
    }
  }

  // drops the draft, after the text was saved or the edit cancelled
  discardDraft() {
    clearTimeout(this._draftTimer)
    clearDraft(this._draftKey)
  }
}

window.customElements.define('grampsjs-essay-editor', GrampsjsEssayEditor)
