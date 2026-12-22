/*
Element for selecting a Gramps type
*/

import {html, css, LitElement} from 'lit'
import '@material/web/select/filled-select.js'
import '@material/web/select/select-option.js'
import '@material/web/checkbox/checkbox.js'
import {keyed} from 'lit/directives/keyed.js'

import {sharedStyles} from '../SharedStyles.js'
import './GrampsjsFormString.js'
import './GrampsjsFormSelectObjectList.js'
import './GrampsjsHelpButton.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'

export const userRoles = {
  '-2': 'unconfirmed',
  '-1': 'disabled',
  0: 'Guest',
  1: 'Member',
  2: 'Contributor',
  3: 'Editor',
  4: 'Owner',
  5: 'Administrator',
}

const defaultRole = 0

class GrampsjsFormUser extends GrampsjsAppStateMixin(LitElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        .hide {
          display: none;
        }

        /* the picker's own paragraphs add the space below */
        h3.label {
          margin-top: 24px;
          margin-bottom: 0;
        }

        label.checkbox {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        p.role {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        p.role md-filled-select {
          flex: 1;
          min-width: 0;
        }

        md-filled-select#lang {
          width: 100%;
        }

        p.hint {
          margin-top: 4px;
          font-size: 14px;
          color: var(--grampsjs-body-font-color-60, inherit);
        }
      `,
    ]
  }

  static get properties() {
    return {
      data: {type: Object},
      ismulti: {type: Boolean},
      isFormValid: {type: Boolean},
      newUser: {type: Boolean},
      personLink: {type: Boolean},
      canwelcome: {type: Boolean},
      // the account's settings (language, home person) the tree owner may
      // set, or null when they cannot be set here
      accountPrefs: {type: Object},
      _translations: {type: Array},
    }
  }

  constructor() {
    super()
    this.data = {role: defaultRole}
    this.ismulti = false
    this.isFormValid = false
    this.newUser = false
    this.personLink = false
    this.canwelcome = false
    this.accountPrefs = null
    this._translations = []
  }

  firstUpdated() {
    if (this.accountPrefs) {
      this._fetchTranslations()
    }
  }

  async _fetchTranslations() {
    const res = await this.appState.apiGet('/api/translations/')
    if (Array.isArray(res?.data)) {
      this._translations = res.data
    }
  }

  // Whether the new user chooses their password with the link in a welcome
  // e-mail, so that the form asks for none
  get welcome() {
    return this.newUser && this.canwelcome && (this.data.welcome ?? true)
  }

  render() {
    return html`
      <p>
        <grampsjs-form-string
          required
          @formdata:changed="${this._handleFormData}"
          fullwidth
          id="name"
          ?hidden="${!this.newUser}"
          label="${this._('Username: ').replace(':', '')}"
          value="${this.data.name || ''}"
        ></grampsjs-form-string>
      </p>
      ${this.newUser && this.canwelcome
        ? html`
            <p>
              <label class="checkbox">
                <md-checkbox
                  touch-target="wrapper"
                  .checked="${this.welcome}"
                  @change="${this._handleWelcomeChange}"
                ></md-checkbox>
                <span>${this._('Send welcome e-mail')}</span>
              </label>
            </p>
          `
        : ''}
      ${this.newUser && !this.welcome
        ? html`
            <p>
              <grampsjs-form-string
                required
                @formdata:changed="${this._handleFormData}"
                fullwidth
                id="password"
                type="password"
                label="${this._('Password: ').replace(':', '')}"
                value="${this.data.password || ''}"
              ></grampsjs-form-string>
            </p>
          `
        : ''}
      <p>
        <grampsjs-form-string
          required
          @formdata:changed="${this._handleFormData}"
          fullwidth
          id="full_name"
          label="${this._('Full Name')}"
          value="${this.data.full_name || ''}"
        ></grampsjs-form-string>
      </p>
      <p>
        <grampsjs-form-string
          required
          @formdata:changed="${this._handleFormData}"
          fullwidth
          id="email"
          label="${this._('E-mail')}"
          type="email"
          value="${this.data.email || ''}"
        ></grampsjs-form-string>
      </p>
      <p class="role">
        <md-filled-select @change="${this._handleRoleChange}" id="role">
          ${Object.keys(userRoles)
            .map(Number)
            .sort((a, b) => a - b)
            .filter(x => x <= 4 || this.ismulti)
            .map(
              role => html`
                <md-select-option
                  value="${role}"
                  ?selected="${role === (this.data.role ?? defaultRole)}"
                >
                  <div slot="headline">${this._(userRoles[role])}</div>
                </md-select-option>
              `
            )}
        </md-filled-select>
        <!-- what each role may do -->
        <grampsjs-help-button
          path="install_setup/users/"
          .appState="${this.appState}"
        ></grampsjs-help-button>
      </p>
      ${this.personLink ? this._renderPerson() : ''}
      ${this.accountPrefs ? this._renderAccountPrefs() : ''}
    `
  }

  _renderPerson() {
    const handle = this.data.person_handle
    return html`
      <h3 class="label">${this._('Person')}</h3>
      <grampsjs-form-select-object-list
        id="person"
        objectType="person"
        fixedMenuPosition
        .defaultQuery="${this.data.full_name || ''}"
        .objectsInitial="${handle ? [{object_type: 'person', handle}] : []}"
        .appState="${this.appState}"
        @select-object:changed="${this._handlePersonChange}"
        @object-list:changed="${this._handlePersonChange}"
      ></grampsjs-form-select-object-list>
    `
  }

  // The language and home person the user gets on every device
  _renderAccountPrefs() {
    const {lang = '', homePersonHandle = ''} = this.accountPrefs
    return html`
      <h3 class="label">${this._('Settings on every device')}</h3>
      <p class="hint">
        ${this._(
          'Used wherever this user signs in; the user can change them. Without a home person, the linked person is used.'
        )}
      </p>
      <p>
        ${keyed(
          this._translations.length,
          html`<md-filled-select
            id="lang"
            label="${this._('Language')}"
            @change="${this._handleLangChange}"
          >
            <md-select-option value="" ?selected="${!lang}">
              <div slot="headline">${this._('Not set')}</div>
            </md-select-option>
            ${this._translations.map(
              t => html`<md-select-option
                value="${t.language}"
                ?selected="${t.language === lang}"
              >
                <div slot="headline">${t.native}</div>
              </md-select-option>`
            )}
          </md-filled-select>`
        )}
      </p>
      <h3 class="label">${this._('Account home person')}</h3>
      <grampsjs-form-select-object-list
        id="home-person"
        objectType="person"
        fixedMenuPosition
        .objectsInitial="${homePersonHandle
          ? [{object_type: 'person', handle: homePersonHandle}]
          : []}"
        .appState="${this.appState}"
        @select-object:changed="${this._handleHomePersonChange}"
        @object-list:changed="${this._handleHomePersonChange}"
      ></grampsjs-form-select-object-list>
    `
  }

  _handleLangChange(e) {
    this.accountPrefs = {...this.accountPrefs, lang: e.target.value}
  }

  _handleHomePersonChange(e) {
    e.stopPropagation()
    const [obj] = e.detail.objects
    const handle = obj?.handle ?? obj?.object?.handle ?? ''
    this.accountPrefs = {...this.accountPrefs, homePersonHandle: handle}
  }

  _handlePersonChange(e) {
    e.stopPropagation()
    const [obj] = e.detail.objects
    const handle = obj?.handle ?? obj?.object?.handle ?? null
    this.data = {...this.data, person_handle: handle}
  }

  reset() {
    this.shadowRoot
      .querySelectorAll('grampsjs-form-string')
      .forEach(element => element.reset())
  }

  _handleFormData(e) {
    const originalTarget = e.composedPath()[0]
    this.data = {...this.data, [originalTarget.id]: e.detail.data}
    e.stopPropagation()
    this._checkFormValid()
  }

  _handleRoleChange(e) {
    const role = parseInt(e.target.value, 10)
    this.data = {...this.data, role}
    this._checkFormValid()
  }

  isEmailValid() {
    return !!this.shadowRoot.getElementById('email')?.isValid()
  }

  _handleWelcomeChange(e) {
    this.data = {...this.data, welcome: e.target.checked}
    this.updateComplete.then(() => this._checkFormValid())
  }

  _checkFormValid() {
    const fields = Array.from(
      this.shadowRoot.querySelectorAll('grampsjs-form-string')
    )
    this.isFormValid = fields.every(el => el.isValid())
  }
}

window.customElements.define('grampsjs-form-user', GrampsjsFormUser)
