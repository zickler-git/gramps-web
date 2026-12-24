import {html, css} from 'lit'
import {html as staticHtml, unsafeStatic} from 'lit/static-html.js'

import '@material/web/button/text-button'
import '@material/web/button/filled-tonal-button.js'
import '@material/web/iconbutton/icon-button.js'

import {
  mdiArrowDown,
  mdiArrowLeft,
  mdiArrowRight,
  mdiArrowUp,
  mdiEye,
  mdiEyeOff,
  mdiViewDashboardEdit,
} from '@mdi/js'

import {GrampsjsView} from './GrampsjsView.js'
import './GrampsjsViewRecentlyChanged.js'
import './GrampsjsViewRecentBlogPosts.js'
import './GrampsjsViewAnniversaries.js'
import '../components/GrampsjsHomePerson.js'
import '../components/GrampsjsLatestUpdates.js'
import '../components/GrampsjsStatistics.js'
import '../components/GrampsjsConnectedNote.js'
import '../components/GrampsjsImg.js'
import '../components/GrampsjsGetStarted.js'
import '../components/GrampsjsQuickStart.js'
import '../components/GrampsjsIcon.js'
import {
  TREE_CONFIG_HOME_PAGE_NOTE,
  TREE_CONFIG_HOME_PAGE_IMAGE,
  getTreeName,
} from '../api.js'
import {fireEvent, treeIsEmpty} from '../util.js'
import {dashboardContact, dashboardContactTexts} from '../dashboardContact.js'
import {updatesAvailable} from '../updates.js'
import {getCards} from '../plugins/registry.js'
import {
  DASHBOARD_COLUMNS,
  DEFAULT_DASHBOARD_LAYOUT,
  TREE_CONFIG_DASHBOARD_LAYOUT,
  findSection,
  getDashboardLayout,
  moveSectionInColumn,
  moveSectionToColumn,
  normalizeDashboardLayout,
  toggleSectionHidden,
} from '../dashboardLayout.js'

// the names shown for the sections while the layout is edited
const SECTION_LABELS = {
  getStarted: 'Get started',
  contact: 'Contact',
  homePerson: 'Home Person',
  quickStart: 'Quick start',
  anniversaries: 'Anniversaries',
  latestUpdates: 'Latest updates',
  recentlyChanged: 'Recently changed',
  recentBlog: 'Blog',
  statistics: 'Statistics',
  plugins: 'Plugins',
}

export class GrampsjsViewDashboard extends GrampsjsView {
  static get properties() {
    return {
      dbInfo: {type: Object},
      homePersonDetails: {type: Object},
      homePersonMissing: {type: Boolean},
      homePersonGrampsId: {type: String},
      _editing: {state: true},
      _draftLayout: {state: true},
      _saving: {state: true},
    }
  }

  constructor() {
    super()
    this.dbInfo = {}
    this.homePersonDetails = {}
    this.homePersonMissing = false
    this.homePersonGrampsId = ''
    this._editing = false
    this._draftLayout = null
    this._saving = false
    this._handlePluginsChanged = () => this.requestUpdate()
  }

  connectedCallback() {
    super.connectedCallback()
    window.addEventListener('plugins:changed', this._handlePluginsChanged)
  }

  disconnectedCallback() {
    window.removeEventListener('plugins:changed', this._handlePluginsChanged)
    super.disconnectedCallback()
  }

  // The registry only accepts valid custom element names, so the tag is
  // safe to put into the template
  _renderPluginCards() {
    return getCards().map(card => {
      const tag = unsafeStatic(card.tag)
      return staticHtml`
        <div>
          <${tag} .appState="${this.appState}"></${tag}>
        </div>
      `
    })
  }

  static get styles() {
    return [
      super.styles,
      css`
        /* less space above the page title than other views have */
        :host {
          margin-top: 16px;
        }

        /* the tree's name, with the button to customize the page on the
           same row at the end side, so it takes no height of its own */
        .header {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          justify-content: space-between;
          column-gap: 16px;
          row-gap: 8px;
          margin-bottom: 16px;
        }

        /* the title takes the room the button leaves; on narrow screens
           the button wraps below it */
        .header > .welcome {
          flex: 1 1 0;
          min-width: min(100%, 120px);
        }

        /* the column count follows the width beside the navigation */
        .dashboard-container {
          container-type: inline-size;
        }

        .dashboard {
          max-width: 1200px;
        }

        /* two columns: the first column on the start side, the second and
           third stacked on the end side. The first column spans both rows,
           and the 1fr row lets the third column follow the second directly */
        .columns {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          grid-template-rows: auto 1fr;
          column-gap: 16px;
          align-items: start;
        }

        .column {
          overflow-x: hidden;
        }

        .contact p {
          line-height: 1.5;
        }

        .contact .contact-person a {
          color: var(--md-sys-color-primary);
          overflow-wrap: anywhere;
        }

        .column.first {
          grid-column: 1;
          grid-row: 1 / span 2;
        }

        .column.second {
          grid-column: 2;
          grid-row: 1;
        }

        .column.third {
          grid-column: 2;
          grid-row: 2;
        }

        /* three columns, each at most 560px wide */
        @container (min-width: 1500px) {
          .dashboard {
            max-width: calc(3 * 560px + 2 * 16px);
          }

          .columns {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            grid-template-rows: auto;
          }

          .column.first,
          .column.second,
          .column.third {
            grid-column: auto;
            grid-row: auto;
          }
        }

        /* one column once two would be narrower than 360px each */
        @container (max-width: 743px) {
          .columns {
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: auto;
          }

          .column.first,
          .column.second,
          .column.third {
            grid-column: auto;
            grid-row: auto;
          }
        }

        /* each block on a panel in the light primary tint; while the layout
           is edited, the blocks sit inside an edit item */
        .column > div,
        .column > .edit-item > div {
          margin-bottom: 16px;
          /* lists bring their own 16px inset, which the title and other
             content match, so all start 24px from the panel's edge */
          padding: 20px 8px 12px 8px;
          border-radius: 12px;
          background-color: var(--grampsjs-panel-color);
          --grampsjs-h3-margin-top: 0;
          --grampsjs-h3-margin-bottom: 12px;
          --grampsjs-block-inset: 16px;
          /* panel titles: smaller than the page's section headings */
          --grampsjs-h3-font-size: 16px;
          /* lists inside show the panel through */
          --md-list-container-color: transparent;
          --md-list-item-container-color: transparent;
        }

        /* a block that failed to load renders nothing; so does its panel,
           and so does the panel of a block with nothing to show */
        .column > div:has(> [error]),
        .column > div:has(> [empty]) {
          display: none;
        }

        /* the bar to edit the layout, above the columns */
        .layout-bar {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: flex-end;
          align-items: center;
          /* the end of the header row; while editing, a row of its own */
          margin-left: auto;
        }

        /* the editing controls and their hint take a row of their own */
        .layout-bar.editing {
          flex-basis: 100%;
        }

        .layout-bar .hint {
          margin-right: auto;
          color: var(--grampsjs-body-font-color-60, inherit);
          font-size: 14px;
        }

        .edit-item {
          margin-bottom: 16px;
          border: 2px dashed var(--md-sys-color-outline-variant, #ccc);
          border-radius: 14px;
          padding: 4px;
        }

        .edit-item > div {
          margin-bottom: 0;
          max-height: 220px;
          overflow: hidden;
          pointer-events: none;
        }

        .edit-item.hidden > div {
          opacity: 0.35;
        }

        .edit-toolbar {
          display: flex;
          align-items: center;
          gap: 2px;
          padding: 0 4px 4px 12px;
          font-weight: 500;
        }

        .edit-toolbar .label {
          flex: 1;
        }

        .buttons {
          display: flex;
          gap: 1em;
          flex-wrap: wrap;
          margin: 1em 16px 0 16px;
        }

        /* the header: the tree's name, with the welcome image the owner set
           to its left and the welcome note below it */
        .welcome {
          display: grid;
          grid-template-columns: auto minmax(0, 70ch);
          grid-template-areas:
            'image title'
            'image note';
          grid-template-rows: auto 1fr;
          column-gap: 24px;
          align-items: start;
          /* auto columns would stretch to fill the width */
          justify-content: start;
          margin: 0;
        }

        .welcome.no-image {
          grid-template-columns: minmax(0, 70ch);
          grid-template-areas:
            'title'
            'note';
        }

        .welcome h2 {
          grid-area: title;
          margin: 0 0 12px 0;
        }

        /* without a note the title alone sits above the blocks */
        .welcome.no-note h2 {
          margin-bottom: 0;
        }

        .welcome.no-note {
          grid-template-rows: auto;
        }

        /* the title alone needs no grid, whose empty rows would add gaps
           on narrow screens */
        .welcome.no-note.no-image {
          display: block;
        }

        .welcome-image {
          grid-area: image;
          max-width: 100%;
        }

        /* the negative margins cancel the outer paragraphs' margins, so the
           text follows the title closely */
        .welcome-note {
          grid-area: note;
          margin: -1.2em 0;
        }

        /* narrow screens: the title first, the image below it */
        @media screen and (max-width: 600px) {
          .welcome,
          .welcome.no-image {
            grid-template-columns: minmax(0, 1fr);
            grid-template-areas:
              'title'
              'image'
              'note';
            grid-template-rows: auto;
            row-gap: 16px;
          }

          .welcome h2 {
            margin-bottom: 0;
          }
        }
      `,
    ]
  }

  // The tree's name, with the welcome image and note an owner can set for
  // the home page
  _renderWelcome(treeName) {
    const noteHandle =
      this.appState.treeConfig?.[TREE_CONFIG_HOME_PAGE_NOTE] ?? ''
    const imageHandle =
      this.appState.treeConfig?.[TREE_CONFIG_HOME_PAGE_IMAGE] ?? ''
    if (!treeName && !noteHandle && !imageHandle) {
      return ''
    }
    return html`
      <div
        class="welcome ${imageHandle ? '' : 'no-image'} ${noteHandle
          ? ''
          : 'no-note'}"
      >
        ${treeName ? html`<h2>${treeName}</h2>` : ''}
        ${imageHandle
          ? html`<div class="welcome-image">
              <grampsjs-img
                handle="${imageHandle}"
                size="300"
                displayHeight="180"
                radius="12"
              ></grampsjs-img>
            </div>`
          : ''}
        ${noteHandle
          ? html`<div class="welcome-note">
              <grampsjs-connected-note
                handle="${noteHandle}"
                .framed="${false}"
                .appState="${this.appState}"
              ></grampsjs-connected-note>
            </div>`
          : ''}
      </div>
    `
  }

  // True while the tree holds no objects of any kind, so the dashboard can drop
  // the panels that would render as a row of blanks.
  get _treeIsEmpty() {
    return treeIsEmpty(this.appState.dbInfo)
  }

  // Onboarding guidance that advances with the tree: create the first person,
  // then connect people into families. It ends once families exist.
  _renderGetStarted() {
    const counts = this.appState.dbInfo?.object_counts
    if (!counts || !this.appState.permissions.canAdd) {
      return ''
    }
    if (counts.people === 0) {
      return html`
        <div>
          <h3>${this._('Get started')}</h3>
          <grampsjs-get-started
            .appState="${this.appState}"
          ></grampsjs-get-started>
        </div>
      `
    }
    // adding a family links existing people, which needs edit permission
    if (!counts.families && this.appState.permissions.canEdit) {
      return this._renderGetStartedCard(
        this._('Connect the people in your tree by adding a family.'),
        html`<md-filled-tonal-button href="/new_family"
          >${this._('New Family')}</md-filled-tonal-button
        >`
      )
    }
    return ''
  }

  _renderGetStartedCard(text, buttons) {
    return html`
      <div>
        <h3>${this._('Get started')}</h3>
        <p>${text}</p>
        <div class="buttons">${buttons}</div>
      </div>
    `
  }

  // Whom to write to with questions, when the server names a contact
  _renderContact() {
    const contact = dashboardContact(this.appState.frontendConfig)
    if (!contact) {
      return ''
    }
    const {title, text} = dashboardContactTexts(this.appState.i18n?.lang)
    return html`
      <div class="contact">
        <h3>${title}</h3>
        <p>${text}</p>
        <p class="contact-person">
          ${contact.name ? html`<strong>${contact.name}</strong><br />` : ''}
          <a href="mailto:${contact.email}">${contact.email}</a>
        </p>
      </div>
    `
  }

  // The content of each section by id, or '' when it has nothing to show.
  // Each section brings its own panel <div>.
  _renderSections() {
    const counts = this.appState.dbInfo?.object_counts
    return {
      getStarted: this._renderGetStarted(),
      contact: this._renderContact(),
      homePerson:
        counts?.people || this.homePersonGrampsId
          ? html`
              <div>
                <grampsjs-home-person
                  id="homeperson"
                  .appState="${this.appState}"
                  .homePersonDetails=${this.homePersonDetails}
                  .homePersonMissing=${this.homePersonMissing}
                  .homePersonGrampsId=${this.homePersonGrampsId}
                >
                </grampsjs-home-person>
              </div>
            `
          : '',
      quickStart: this._treeIsEmpty
        ? ''
        : html`
            <div>
              <grampsjs-quick-start
                id="quick-start"
                .appState="${this.appState}"
              ></grampsjs-quick-start>
            </div>
          `,
      anniversaries: counts?.events
        ? html`
            <div>
              <grampsjs-view-anniversaries
                id="anniversaries"
                .appState="${this.appState}"
              >
              </grampsjs-view-anniversaries>
            </div>
          `
        : '',
      latestUpdates: updatesAvailable(this.appState)
        ? html`
            <div>
              <grampsjs-latest-updates
                id="latest-updates"
                .appState="${this.appState}"
              ></grampsjs-latest-updates>
            </div>
          `
        : '',
      recentlyChanged: this._treeIsEmpty
        ? ''
        : html`
            <div>
              <grampsjs-view-recently-changed
                id="recently-changed"
                .appState="${this.appState}"
              >
              </grampsjs-view-recently-changed>
            </div>
          `,
      recentBlog: this._treeIsEmpty
        ? ''
        : html`
            <div>
              <grampsjs-view-recent-blog-posts
                id="recent-blog"
                .appState="${this.appState}"
              >
              </grampsjs-view-recent-blog-posts>
            </div>
          `,
      statistics: this._treeIsEmpty
        ? ''
        : html`
            <div>
              <grampsjs-statistics
                .data="${this.dbInfo?.object_counts || {}}"
                id="statistics"
                .appState="${this.appState}"
              >
              </grampsjs-statistics>
            </div>
          `,
      plugins: getCards().length ? this._renderPluginCards() : '',
    }
  }

  get _layout() {
    return this._editing && this._draftLayout
      ? this._draftLayout
      : getDashboardLayout(this.appState.treeConfig)
  }

  _renderColumn(column, layout, sections) {
    return layout.columns[column].map(id => {
      if (this._editing) {
        // sections with nothing to show keep their place but are not
        // offered for editing
        return sections[id] ? this._renderEditItem(id, layout, sections) : ''
      }
      return layout.hidden.includes(id) ? '' : sections[id]
    })
  }

  // A section while the layout is edited: its name and the buttons to move
  // or hide it above a preview of its content
  _renderEditItem(id, layout, sections) {
    const content = sections[id]
    const isShown = sectionId => !!sections[sectionId]
    const {column} = findSection(layout, id)
    const shownIds = layout.columns[column].filter(isShown)
    const index = shownIds.indexOf(id)
    const columnIndex = DASHBOARD_COLUMNS.indexOf(column)
    const isHidden = layout.hidden.includes(id)
    const label = this._(SECTION_LABELS[id] ?? id)
    const button = (path, ariaLabel, disabled, handler) => html`
      <md-icon-button
        aria-label="${ariaLabel}"
        title="${ariaLabel}"
        ?disabled="${disabled}"
        @click="${handler}"
      >
        <grampsjs-icon
          path="${path}"
          color="var(--md-sys-color-on-surface-variant)"
        ></grampsjs-icon>
      </md-icon-button>
    `
    return html`
      <section class="edit-item ${isHidden ? 'hidden' : ''}">
        <header class="edit-toolbar">
          <span class="label">${label}</span>
          ${button(mdiArrowUp, this._('Move up'), index === 0, () =>
            this._updateDraft(moveSectionInColumn(layout, id, -1, isShown))
          )}
          ${button(
            mdiArrowDown,
            this._('Move down'),
            index === shownIds.length - 1,
            () => this._updateDraft(moveSectionInColumn(layout, id, 1, isShown))
          )}
          ${button(
            mdiArrowLeft,
            this._('Previous column'),
            columnIndex === 0,
            () => this._updateDraft(moveSectionToColumn(layout, id, -1))
          )}
          ${button(
            mdiArrowRight,
            this._('Next column'),
            columnIndex === DASHBOARD_COLUMNS.length - 1,
            () => this._updateDraft(moveSectionToColumn(layout, id, 1))
          )}
          ${button(
            isHidden ? mdiEyeOff : mdiEye,
            isHidden ? this._('Show') : this._('Hide'),
            false,
            () => this._updateDraft(toggleSectionHidden(layout, id))
          )}
        </header>
        ${content}
      </section>
    `
  }

  _renderLayoutBar() {
    if (!this.appState.permissions?.canEditTree) {
      return ''
    }
    if (!this._editing) {
      return html`
        <div class="layout-bar">
          <md-text-button @click="${this._startEditing}">
            <grampsjs-icon
              slot="icon"
              path="${mdiViewDashboardEdit}"
              color="var(--md-sys-color-primary)"
            ></grampsjs-icon>
            ${this._('Customize home page')}
          </md-text-button>
        </div>
      `
    }
    return html`
      <div class="layout-bar editing">
        <span class="hint"
          >${this._(
            'The layout is shared by everyone who uses this tree.'
          )}</span
        >
        <md-text-button @click="${this._resetDraft}" ?disabled="${this._saving}"
          >${this._('Reset to default')}</md-text-button
        >
        <md-text-button
          @click="${this._cancelEditing}"
          ?disabled="${this._saving}"
          >${this._('Cancel')}</md-text-button
        >
        <md-filled-tonal-button
          @click="${this._saveLayout}"
          ?disabled="${this._saving}"
          >${this._('Save')}</md-filled-tonal-button
        >
      </div>
    `
  }

  _startEditing() {
    this._draftLayout = getDashboardLayout(this.appState.treeConfig)
    this._editing = true
  }

  _updateDraft(layout) {
    this._draftLayout = layout
  }

  _resetDraft() {
    this._draftLayout = normalizeDashboardLayout(DEFAULT_DASHBOARD_LAYOUT)
  }

  _cancelEditing() {
    this._editing = false
    this._draftLayout = null
  }

  async _saveLayout() {
    this._saving = true
    const data = await this.appState.updateTreeConfig({
      [TREE_CONFIG_DASHBOARD_LAYOUT]: this._draftLayout,
    })
    this._saving = false
    if (data && 'error' in data) {
      fireEvent(this, 'grampsjs:error', {message: data.error})
      return
    }
    this._cancelEditing()
  }

  renderContent() {
    const treeName = getTreeName(this.appState)
    const layout = this._layout
    const sections = this._renderSections()
    return html`
      <div class="dashboard-container">
        <div class="dashboard">
          <div class="header">
            ${this._renderWelcome(treeName)} ${this._renderLayoutBar()}
          </div>
          <div class="columns">
            ${DASHBOARD_COLUMNS.map(
              column => html`
                <div class="column ${column}">
                  ${this._renderColumn(column, layout, sections)}
                </div>
              `
            )}
          </div>
        </div>
      </div>
    `
  }
}

window.customElements.define('grampsjs-view-dashboard', GrampsjsViewDashboard)
