import {html, css, LitElement} from 'lit'
import {keyed} from 'lit/directives/keyed.js'
import {repeat} from 'lit/directives/repeat.js'
import '@material/web/button/outlined-button.js'
import '@material/web/select/filled-select.js'
import '@material/web/select/select-option.js'

import '@material/web/button/text-button.js'
import '@material/web/textfield/filled-text-field.js'

import './GrampsjsEssayEditor.js'
import './GrampsjsFormString.js'
import './GrampsjsFormPrivate.js'
import './GrampsjsGallery.js'
import {sharedStyles} from '../SharedStyles.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {GrampsjsNewObjectTagsMixin} from '../mixins/GrampsjsNewObjectTagsMixin.js'
import {clearDraftsWithPrefix} from '../api.js'
import {
  fireEvent,
  moveTo,
  reportRequiredField,
  toWritableObject,
} from '../util.js'
import {
  blogPostIsoDate,
  blogPostNote,
  isIsoDate,
  localIsoDate,
} from '../blog.js'
import {
  formTranslations,
  languageName,
  postLanguage,
  staleTranslations,
} from '../blogTranslations.js'
import {frontendLanguages} from '../strings.js'

export const EMPTY_TEXT = {_class: 'StyledText', string: '', tags: []}

// the Blog tag makes a source a blog post, and saving always keeps it
const BLOG_HIDDEN_TAGS = ['Blog']

// The values of the form for a post, or for a new post without one, which
// starts with the given author
function initialData(source, defaultAuthor = '') {
  if (!source) {
    return {
      title: '',
      author: defaultAuthor,
      date: localIsoDate(),
      text: EMPTY_TEXT,
      media_list: [],
      media_updates: [],
      tag_list: [],
      private: false,
      language: '',
      translations: [],
    }
  }
  return {
    title: source.title ?? '',
    author: source.author ?? '',
    date: blogPostIsoDate(source) || localIsoDate(),
    text: blogPostNote(source)?.text ?? EMPTY_TEXT,
    media_list: source.media_list ?? [],
    media_updates: [],
    tag_list: source.tag_list ?? [],
    private: Boolean(source.private),
    language: postLanguage(source),
    translations: formTranslations(source),
  }
}

// The form of a blog post, used to add a post and to edit one. Its `data`
// are the values entered, {title, author, date, text, media_list,
// media_updates, tag_list, private}, where media_updates are the media
// objects of the post with a changed privacy; it fires
// `blog-post-form:changed` when they change. The form starts with the values
// of `source`, a post with its extended notes and media, or empty without
// one. A new post starts with `defaultAuthor`, the name of the user writing
// it, which stays editable: a post is a source that outlives the user
// account, and may be written by someone else. The text is saved by the page
// holding the form, which saves the other values too.
export class GrampsjsBlogPostForm extends GrampsjsNewObjectTagsMixin(
  GrampsjsAppStateMixin(LitElement)
) {
  static get styles() {
    return [
      sharedStyles,
      css`
        div.spacer {
          margin-top: 2em;
        }

        h3 {
          font-size: 1.35em;
        }

        #source-name {
          width: 100%;
        }

        h4 {
          margin: 0;
          font-size: 1.1em;
          flex-grow: 1;
        }

        .translation {
          margin: 1.5em 0;
          padding: 16px;
          border: 1px solid var(--grampsjs-color-shade-220, #ddd);
          border-radius: 12px;
        }

        .translation-head {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .machine-badge {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px 16px;
          padding: 8px 12px;
          margin-bottom: 12px;
          border-radius: 8px;
          background-color: rgba(194, 122, 18, 0.11);
          border-left: 4px solid #c27a12;
        }

        .machine-badge span {
          flex-grow: 1;
        }

        .translation-title {
          width: 100%;
          margin-bottom: 12px;
        }

        .language-row {
          margin: 1em 0;
        }

        .stale-hint {
          padding: 10px 14px;
          border-left: 4px solid #c27a12;
          background-color: rgba(194, 122, 18, 0.11);
          border-radius: 0 6px 6px 0;
        }

        .add-translation {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
          margin-bottom: 1.5em;
        }

        #post-language,
        #new-translation-lang {
          min-width: 260px;
        }
      `,
    ]
  }

  static get properties() {
    return {
      source: {type: Object},
      defaultAuthor: {type: String},
      data: {type: Object},
      // the media objects of the post by handle, as saved
      _media: {type: Object},
      // the languages being translated by Claude
      _translating: {type: Object},
      _newTranslationLang: {type: String},
    }
  }

  constructor() {
    super()
    this.source = null
    this.defaultAuthor = ''
    this.data = initialData(null)
    // the text as saved, the editor's initialData; data.text is the text
    // being edited
    this._savedText = this.data.text
    this._media = {}
    this._translating = new Set()
    this._newTranslationLang = ''
    // the text of each translation as saved or translated, by language: the
    // value of its editor
    this._translationBase = {}
    // changes when the form starts afresh, so the fields are created anew
    this._formKey = 0
    this._boundHandleFormData = this._handleFormData.bind(this)
  }

  get valid() {
    return Boolean(this.data.title.trim()) && isIsoDate(this.data.date)
  }

  willUpdate(changed) {
    if (changed.has('source')) {
      this._start()
    } else if (changed.has('defaultAuthor') && !this.source) {
      this._fillAuthor()
    }
  }

  firstUpdated() {
    this._fetchAllTags()
  }

  // The fields keep what is entered, so the values bound to them only matter
  // when they are created
  render() {
    return keyed(this._formKey, this._renderFields())
  }

  _renderFields() {
    return html`
      <h3 class="label">${this._('Title')}</h3>
      <p>
        <md-filled-text-field
          required
          supporting-text="&nbsp;"
          .value="${this.data.title}"
          @input="${this._handleTitle}"
          @blur="${this._handleTitle}"
          id="source-name"
        ></md-filled-text-field>
      </p>

      <h3 class="label">${this._('Author')}</h3>
      <p>
        <grampsjs-form-string
          fullwidth
          id="author"
          value="${this.data.author}"
        ></grampsjs-form-string>
      </p>

      <h3 class="label">${this._('Date')}</h3>
      <p>
        <md-filled-text-field
          required
          type="date"
          .value="${this.data.date}"
          @input="${this._handleDate}"
          @change="${this._handleDate}"
          id="blog-post-date"
        ></md-filled-text-field>
      </p>

      <h3 class="label">${this._('Content')}</h3>
      <p>
        <grampsjs-essay-editor
          @essay-editor:changed="${this._handleEditor}"
          id="blog-post-content-editor"
          .value="${this._savedText.string ?? ''}"
          .appState="${this.appState}"
        ></grampsjs-essay-editor>
      </p>

      ${this.source ? this._renderTranslations() : ''}
      <h3 class="label">${this._('Media')}</h3>
      <grampsjs-gallery
        edit
        firstTileLabel="${this._('Cover image')}"
        .media="${this._galleryMedia()}"
        .mediaRef="${this.data.media_list}"
        .appState="${this.appState}"
        @edit:action="${this._handleGalleryAction}"
      ></grampsjs-gallery>

      ${this._renderTagsForm(BLOG_HIDDEN_TAGS)}

      <div class="spacer"></div>
      <grampsjs-form-private
        id="private"
        ?checked="${this.data.private}"
        .appState="${this.appState}"
      ></grampsjs-form-private>
      ${this.source?.gramps_id ? this._renderSourceLink() : ''}
    `
  }

  // The language of the original and its translations, each with its title
  // and text, which Claude can draft from the original
  _renderTranslations() {
    const lang = this.appState?.i18n?.lang ?? 'en'
    const used = new Set([
      this.data.language,
      ...this.data.translations.map(t => t.lang),
    ])
    const available = frontendLanguages
      .filter(code => !used.has(code))
      .map(code => ({code, name: languageName(code, lang)}))
      .sort((a, b) => a.name.localeCompare(b.name, lang.replace('_', '-')))
    return html`
      <h3 class="label">${this._('Translations')}</h3>
      <div class="language-row">
        <md-filled-select
          id="post-language"
          label="${this._('Language of the original')}"
          @change="${this._handleLanguage}"
        >
          <md-select-option value="" ?selected="${!this.data.language}">
            <div slot="headline">—</div>
          </md-select-option>
          ${frontendLanguages.map(
            code => html`<md-select-option
              value="${code}"
              ?selected="${code === this.data.language}"
            >
              <div slot="headline">${languageName(code, lang)}</div>
            </md-select-option>`
          )}
        </md-filled-select>
      </div>
      ${this._renderStaleHint(lang)}
      ${repeat(
        this.data.translations,
        t => t.lang,
        t => this._renderTranslation(t, lang)
      )}
      <div class="add-translation">
        <md-filled-select
          id="new-translation-lang"
          label="${this._('Add translation')}"
          @change="${e => {
            this._newTranslationLang = e.target.value
          }}"
        >
          ${available.map(
            ({code, name}) => html`<md-select-option
              value="${code}"
              ?selected="${code === this._newTranslationLang}"
            >
              <div slot="headline">${name}</div>
            </md-select-option>`
          )}
        </md-filled-select>
        <md-outlined-button
          ?disabled="${!this._newTranslationLang}"
          @click="${this._addTranslation}"
          >${this._('Add')}</md-outlined-button
        >
      </div>
    `
  }

  // The original was changed, but these translations were not
  _renderStaleHint(lang) {
    const stale = staleTranslations(this.source, this.data)
    if (!stale.length) {
      return ''
    }
    return html`
      <p class="stale-hint">
        ${this._(
          'The original was changed. Changes are not carried over to translations: translate them again or edit them by hand.'
        )}
        (${stale.map(code => languageName(code, lang)).join(', ')})
      </p>
    `
  }

  _renderTranslation(translation, lang) {
    const {lang: code} = translation
    const busy = this._translating.has(code)
    const canTranslate = Boolean(
      this.appState?.frontendConfig?.translateUrl &&
        this.data.text?.string?.trim()
    )
    return html`
      <div class="translation" data-lang="${code}">
        <div class="translation-head">
          <h4>${languageName(code, lang)}</h4>
          ${canTranslate
            ? html`<md-outlined-button
                class="translate"
                ?disabled="${busy}"
                @click="${() => this._translate(code)}"
                >${busy
                  ? this._('Translating…')
                  : this._('Translate with Claude')}</md-outlined-button
              >`
            : ''}
          <md-text-button
            class="remove-translation"
            ?disabled="${busy}"
            @click="${() => this._removeTranslation(code)}"
            >${this._('Remove translation')}</md-text-button
          >
        </div>
        ${translation.machine
          ? html`<div class="machine-badge">
              <span
                >${this._(
                  'Machine translation, not reviewed by a person'
                )}</span
              >
              <md-outlined-button
                class="mark-reviewed"
                ?disabled="${busy}"
                @click="${() => this._setTranslation(code, {machine: false})}"
                >${this._('Mark as reviewed')}</md-outlined-button
              >
            </div>`
          : ''}
        <md-filled-text-field
          class="translation-title"
          label="${this._('Title')}"
          .value="${translation.title}"
          ?disabled="${busy}"
          @input="${e => this._setTranslation(code, {title: e.target.value})}"
        ></md-filled-text-field>
        <grampsjs-essay-editor
          id="translation-${code}"
          ?inert="${busy}"
          .value="${this._translationBase[code] ?? ''}"
          .appState="${this.appState}"
          @essay-editor:changed="${e => {
            e.stopPropagation()
            this._setTranslation(code, {
              text: {
                _class: 'StyledText',
                string: e.detail?.markdown ?? '',
                tags: [],
              },
            })
          }}"
        ></grampsjs-essay-editor>
      </div>
    `
  }

  _handleLanguage(e) {
    this._set({language: e.target.value})
  }

  _addTranslation() {
    const code = this._newTranslationLang
    if (!code || this.data.translations.some(t => t.lang === code)) {
      return
    }
    this._newTranslationLang = ''
    this._translationBase = {...this._translationBase, [code]: ''}
    this._set({
      translations: [
        ...this.data.translations,
        {lang: code, title: '', text: EMPTY_TEXT, machine: false},
      ],
    })
  }

  _removeTranslation(code) {
    this.renderRoot.querySelector(`#translation-${code}`)?.discardDraft?.()
    this._set({
      translations: this.data.translations.filter(t => t.lang !== code),
    })
  }

  _setTranslation(code, values) {
    this._set({
      translations: this.data.translations.map(t =>
        t.lang === code ? {...t, ...values} : t
      ),
    })
  }

  // A draft of the translation by Claude, from the original as it is in the
  // form; it replaces the translation's title and text, which are saved only
  // with the post
  async _translate(code) {
    const url = this.appState?.frontendConfig?.translateUrl
    if (!url || this._translating.has(code)) {
      return
    }
    this._translating = new Set([...this._translating, code])
    try {
      const token = await this.appState.refreshTokenIfNeeded()
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: this.data.title,
          markdown: this.data.text?.string ?? '',
          source: languageName(this.data.language, 'en'),
          target: languageName(code, 'en'),
        }),
      })
      const result = await resp.json().catch(() => ({}))
      if (!resp.ok || typeof result.markdown !== 'string') {
        throw new Error(result.error || resp.statusText)
      }
      this._translationBase = {
        ...this._translationBase,
        [code]: result.markdown,
      }
      this._setTranslation(code, {
        title: result.title || '',
        text: {_class: 'StyledText', string: result.markdown, tags: []},
        machine: true,
      })
      // the editor takes the new text as its value; its draft starts anew
      await this.updateComplete
      this.renderRoot.querySelector(`#translation-${code}`)?.discardDraft?.()
    } catch (err) {
      fireEvent(this, 'grampsjs:error', {
        message: `${this._('Translation failed')}: ${err.message}`,
      })
    } finally {
      const translating = new Set(this._translating)
      translating.delete(code)
      this._translating = translating
    }
  }

  // the record of the post, for what the form doesn't edit
  _renderSourceLink() {
    const grampsId = this.source.gramps_id
    return html`
      <div class="spacer"></div>
      <md-text-button id="source-link" href="/source/${grampsId}"
        >${this._('Source')} ${grampsId}</md-text-button
      >
    `
  }

  // The media objects of the gallery, aligned with the media references. A
  // media object not loaded yet, or missing, has only its handle.
  _galleryMedia() {
    return this.data.media_list.map(ref => {
      const update = this.data.media_updates.find(m => m.handle === ref.ref)
      return update ?? this._media[ref.ref] ?? {handle: ref.ref}
    })
  }

  // The name of the user usually arrives after the form is shown, so it only
  // fills the author while nothing was entered there
  _fillAuthor() {
    if (!this.data.author && this.defaultAuthor) {
      this._set({author: this.defaultAuthor})
    }
  }

  // Starts afresh with the values of the source
  _start() {
    this.data = initialData(this.source, this.defaultAuthor)
    this._savedText = this.data.text
    this._translationBase = Object.fromEntries(
      this.data.translations.map(t => [t.lang, t.text?.string ?? ''])
    )
    this._newTranslationLang = ''
    this._media = Object.fromEntries(
      (this.source?.extended?.media ?? [])
        .filter(Boolean)
        .map(obj => [obj.handle, obj])
    )
    this._formKey += 1
    this._tagDialogContent = ''
  }

  // Starts afresh and discards the draft of the text
  reset() {
    clearDraftsWithPrefix(this._draftPrefix)
    this._start()
    this._changed()
  }

  get _draftPrefix() {
    const {page, pageId} = this.appState?.path ?? {page: '', pageId: ''}
    return `${page}:${pageId}:`
  }

  _set(values) {
    this.data = {...this.data, ...values}
    this._changed()
  }

  _changed() {
    fireEvent(this, 'blog-post-form:changed', {data: this.data})
  }

  _handleTitle(e) {
    reportRequiredField(e.target, this._('This field is mandatory'))
    this._set({title: e.target.value})
  }

  _handleDate(e) {
    this._set({date: e.target.value})
  }

  // the essay is Markdown, kept as a note's plain text
  _handleEditor(e) {
    e.stopPropagation()
    this._set({
      text: {_class: 'StyledText', string: e.detail?.markdown ?? '', tags: []},
    })
  }

  // the form handles the data of its fields, which the page doesn't see
  _handleFormData(e) {
    const {id} = e.composedPath()[0]
    if (id === 'author') {
      this._set({author: e.detail.data})
    } else if (id === 'private') {
      this._set({private: e.detail.checked})
    } else {
      return
    }
    e.stopPropagation()
  }

  // The gallery's changes are kept until the post is saved
  _handleGalleryAction(e) {
    e.stopPropagation()
    const {action, index, to, data, media} = e.detail
    const list = this.data.media_list
    if (action === 'addMediaRef') {
      this._set({media_list: [...list, data]})
      this._fetchMedia(data.ref)
    } else if (action === 'delMediaRef') {
      this._set({media_list: list.filter((_, i) => i !== index)})
    } else if (action === 'moveListItem') {
      this._set({media_list: moveTo(list, index, to)})
    } else if (action === 'updateMediaRef') {
      this._set({
        media_list: list.map((ref, i) =>
          i === index ? {...ref, ...data} : ref
        ),
      })
    } else if (action === 'updateLinkedMedia') {
      this._setMediaPrivacy(media.handle, Boolean(data.private))
    }
  }

  async _fetchMedia(handle) {
    if (this._media[handle]) {
      return
    }
    const res = await this.appState.apiGet(`/api/media/${handle}`)
    if ('data' in res) {
      this._media = {...this._media, [handle]: res.data}
    }
  }

  // A media object whose privacy is changed back is no longer updated
  _setMediaPrivacy(handle, isPrivate) {
    const saved = this._media[handle]
    if (!saved) {
      return
    }
    const updates = this.data.media_updates.filter(m => m.handle !== handle)
    this._set({
      media_updates:
        Boolean(saved.private) === isPrivate
          ? updates
          : [...updates, {...toWritableObject(saved), private: isPrivate}],
    })
  }

  async _handleSaveTag(e) {
    await super._handleSaveTag(e)
    this._changed()
  }

  _handleTagAction(e) {
    e.stopPropagation()
    super._handleTagAction(e)
    this._changed()
  }

  connectedCallback() {
    super.connectedCallback()
    this.addEventListener('formdata:changed', this._boundHandleFormData)
  }

  disconnectedCallback() {
    this.removeEventListener('formdata:changed', this._boundHandleFormData)
    super.disconnectedCallback()
  }
}

window.customElements.define('grampsjs-blog-post-form', GrampsjsBlogPostForm)
