/*
The list of main navigation destinations shown in the navigation drawer
*/

import {html, css, LitElement} from 'lit'
import '@material/web/ripple/ripple.js'
import '@material/web/focus/md-focus-ring.js'

import {
  mdiFamilyTree,
  mdiCreation,
  mdiCreationOutline,
  mdiDna,
  mdiHome,
  mdiHomeOutline,
  mdiBookOpenPageVariant,
  mdiBookOpenPageVariantOutline,
  mdiImage,
  mdiImageOutline,
  mdiRss,
  mdiBullhorn,
  mdiBullhornOutline,
  mdiFormatListBulleted,
  mdiMap,
  mdiMapOutline,
  mdiHistory,
  mdiBookmark,
  mdiBookmarkOutline,
  mdiFormatListChecks,
  mdiDownload,
  mdiDownloadOutline,
  mdiFileExport,
  mdiFileExportOutline,
  mdiSourceCommit,
  mdiTimeline,
  mdiTimelineOutline,
  mdiPuzzleOutline,
  mdiChevronDown,
  mdiChevronUp,
} from '@mdi/js'
import {sharedStyles} from '../SharedStyles.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {LISTS_PAGES} from '../routing.js'
import {TREE_CONFIG_PLUGIN_MENU} from '../api.js'
import {updatesAvailable} from '../updates.js'
import {getViews, translate} from '../plugins/registry.js'
import './GrampsjsIcon.js'
import './GrampsjsTooltip.js'

// The destinations: the main ones always shown, the rest under "More". Each
// has the pages it is selected on: the page it leads to and the pages below
// it, such as a task under the tasks. Object pages are reached from many
// places, so they select no destination. The icon is an outline one, and the
// filled one when selected.
export const MAIN_ITEMS = [
  {id: 'home', href: '/', pages: ['home'], label: 'Home'},
  {
    id: 'updates',
    href: '/updates',
    pages: ['updates'],
    label: 'Latest updates',
  },
  {id: 'guide', href: '/guide', pages: ['guide'], label: 'Site Instruction'},
  {id: 'blog', href: '/blog', pages: ['blog'], label: 'Blog'},
  {id: 'tree', href: '/tree', pages: ['tree'], label: 'Family Tree'},
  {
    id: 'timeline',
    href: '/timeline',
    pages: ['timeline'],
    label: 'Timeline',
  },
  {id: 'map', href: '/map', pages: ['map'], label: 'Map'},
  {
    id: 'bookmarks',
    href: '/bookmarks',
    pages: ['bookmarks'],
    label: '_Bookmarks',
  },
  {id: 'tasks', href: '/tasks', pages: ['tasks', 'task'], label: 'Tasks'},
  {id: 'chat', href: '/chat', pages: ['chat'], label: 'AI Assistant'},
]

export const MORE_ITEMS = [
  {id: 'media', href: '/medialist', pages: ['medialist'], label: 'Media'},
  {id: 'lists', href: '/people', pages: LISTS_PAGES, label: 'Lists'},
  {
    id: 'dna',
    href: '/dna-matches',
    pages: ['dna-matches', 'dna-chromosome', 'ydna'],
    label: 'DNA',
  },
  {id: 'recent', href: '/recent', pages: ['recent'], label: 'History'},
  {
    id: 'revisions',
    href: '/revisions',
    pages: ['revisions', 'revision'],
    label: 'Revisions',
  },
  {
    id: 'reports',
    href: '/reports',
    pages: ['reports', 'report'],
    label: '_Reports',
  },
  {id: 'export', href: '/export', pages: ['export'], label: 'Export'},
]

// whether "More" was left open, kept per browser
const MORE_OPEN_KEY = 'grampsjs_menu_more'

// [outline, filled] icons; a single one where MDI has no outline variant
const ICONS = {
  home: [mdiHomeOutline, mdiHome],
  guide: [mdiBookOpenPageVariantOutline, mdiBookOpenPageVariant],
  blog: [mdiRss],
  updates: [mdiBullhornOutline, mdiBullhorn],
  tree: [mdiFamilyTree],
  timeline: [mdiTimelineOutline, mdiTimeline],
  map: [mdiMapOutline, mdiMap],
  dna: [mdiDna],
  lists: [mdiFormatListBulleted],
  media: [mdiImageOutline, mdiImage],
  chat: [mdiCreationOutline, mdiCreation],
  recent: [mdiHistory],
  bookmarks: [mdiBookmarkOutline, mdiBookmark],
  tasks: [mdiFormatListChecks],
  reports: [mdiFileExportOutline, mdiFileExport],
  export: [mdiDownloadOutline, mdiDownload],
  revisions: [mdiSourceCommit],
}

class GrampsjsMainMenu extends GrampsjsAppStateMixin(LitElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
        }

        nav {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 8px 12px 12px 12px;
        }

        .group + .group,
        .group + .more {
          margin-top: 28px;
        }

        .group,
        .more {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        /* the toggle looks like an entry, in the secondary text colour */
        .more-toggle {
          border: none;
          background: none;
          width: 100%;
          font-family: inherit;
          cursor: pointer;
        }

        a,
        a:link,
        a:visited,
        a:hover,
        .more-toggle {
          position: relative;
          display: flex;
          align-items: center;
          gap: 16px;
          height: 40px;
          padding: 0 12px;
          border-radius: 8px;
          color: var(--md-sys-color-on-surface);
          text-decoration: none;
          font-size: 14px;
          font-weight: var(--grampsjs-font-weight-medium);
          outline: none;
          white-space: nowrap;
          overflow: hidden;
          --md-ripple-hover-color: var(--md-sys-color-on-surface);
          --md-ripple-pressed-color: var(--md-sys-color-on-surface);
          --md-focus-ring-shape: 8px;
        }

        .more-toggle {
          color: var(--md-sys-color-on-surface-variant);
        }

        a grampsjs-icon,
        .more-toggle grampsjs-icon {
          flex: 0 0 auto;
          color: var(--md-sys-color-on-surface-variant);
        }

        a[aria-current='page'] {
          background-color: var(--grampsjs-drawer-selected-color);
          color: var(--grampsjs-drawer-selected-font-color);
          font-weight: var(--grampsjs-font-weight-heading);
        }

        a[aria-current='page'] grampsjs-icon {
          color: var(--md-sys-color-primary);
        }

        .label {
          overflow: hidden;
          text-overflow: ellipsis;
          transition: opacity 150ms linear;
        }

        /* the rail is the same menu, as wide as an item's icon and padding,
           so the drawer can animate between the two by its width alone */
        :host([rail]) .label {
          opacity: 0;
        }

        @media (prefers-reduced-motion: reduce) {
          .label {
            transition: none;
          }
        }
      `,
    ]
  }

  static get properties() {
    return {
      rail: {type: Boolean, reflect: true},
      _moreOpen: {state: true},
    }
  }

  constructor() {
    super()
    this.rail = false
    this._moreOpen = readMoreOpen()
    this._handlePluginsChanged = () => this.requestUpdate()
  }

  _toggleMore() {
    this._moreOpen = !this._moreOpen
    try {
      localStorage.setItem(MORE_OPEN_KEY, this._moreOpen ? '1' : '0')
    } catch {
      // storage unavailable: the choice lasts until reload
    }
  }

  // "More" is open when the user left it open, and always while one of its
  // destinations is the current page, so the selected entry stays in view
  _isMoreShown(items) {
    return (
      this._moreOpen ||
      items.some(item => item.pages.includes(this.appState.path.page))
    )
  }

  _moreToggle(open) {
    const text = this._('More')
    return html`
      <button
        id="nav-more"
        class="more-toggle"
        aria-expanded="${open ? 'true' : 'false'}"
        aria-controls="nav-more-group"
        aria-label="${text}"
        @click="${this._toggleMore}"
      >
        <md-focus-ring inward></md-focus-ring>
        <md-ripple></md-ripple>
        <grampsjs-icon
          path="${open ? mdiChevronUp : mdiChevronDown}"
          color="currentColor"
        ></grampsjs-icon>
        <span class="label">${text}</span>
      </button>
      ${this.rail
        ? html`<grampsjs-tooltip
            for="nav-more"
            placement="right"
            .appState="${this.appState}"
            >${text}</grampsjs-tooltip
          >`
        : ''}
    `
  }

  connectedCallback() {
    super.connectedCallback()
    window.addEventListener('plugins:changed', this._handlePluginsChanged)
  }

  disconnectedCallback() {
    window.removeEventListener('plugins:changed', this._handlePluginsChanged)
    super.disconnectedCallback()
  }

  _isShown(id) {
    if (id === 'updates') return updatesAvailable(this.appState)
    if (id === 'dna') return !this.appState.frontendConfig.hideDNALink
    if (id === 'chat') return this.canUseChat
    if (id === 'revisions') return this.appState.permissions.canViewPrivate
    return true
  }

  _item({id, href, pages, label}) {
    const [outline, filled = outline] = ICONS[id]
    return this._link({
      id,
      href,
      selected: pages.includes(this.appState.path.page),
      text: this._(label),
      outline,
      filled,
    })
  }

  // The plugin views the owner put in the menu, in the order they loaded
  _pluginItems() {
    const shown = this.appState.treeConfig?.[TREE_CONFIG_PLUGIN_MENU]
    if (!Array.isArray(shown)) {
      return []
    }
    const {page, pageId, pageId2} = this.appState.path
    return getViews()
      .filter(view => shown.includes(view.id))
      .map(view =>
        this._link({
          id: `plugin-${view.key}-${view.name}`,
          href: `/plugin/${view.key}/${view.name}`,
          selected:
            page === 'plugin' && pageId === view.key && pageId2 === view.name,
          text: translate(view.key, view.title, this.appState.i18n),
          outline: view.icon || mdiPuzzleOutline,
        })
      )
  }

  _link({id, href, selected, text, outline, filled = outline}) {
    return html`
      <a
        id="nav-${id}"
        href="${href}"
        aria-current="${selected ? 'page' : 'false'}"
        aria-label="${text}"
      >
        <md-focus-ring inward></md-focus-ring>
        <md-ripple></md-ripple>
        <grampsjs-icon
          path="${selected ? filled : outline}"
          color="currentColor"
        ></grampsjs-icon>
        <span class="label">${text}</span>
      </a>
      ${this.rail
        ? html`<grampsjs-tooltip
            for="nav-${id}"
            placement="right"
            .appState="${this.appState}"
            >${text}</grampsjs-tooltip
          >`
        : ''}
    `
  }

  render() {
    const shown = items => items.filter(item => this._isShown(item.id))
    const more = shown(MORE_ITEMS)
    const moreOpen = this._isMoreShown(more)
    return html`
      <nav aria-label="${this._('Menu')}">
        ${[shown(MAIN_ITEMS).map(item => this._item(item)), this._pluginItems()]
          .filter(group => group.length > 0)
          .map(group => html`<div class="group">${group}</div>`)}
        ${more.length > 0
          ? html`<div class="more">
              ${this._moreToggle(moreOpen)}
              ${moreOpen
                ? html`<div class="group" id="nav-more-group">
                    ${more.map(item => this._item(item))}
                  </div>`
                : ''}
            </div>`
          : ''}
      </nav>
    `
  }
}

function readMoreOpen() {
  try {
    return localStorage.getItem(MORE_OPEN_KEY) === '1'
  } catch {
    return false
  }
}

window.customElements.define('grampsjs-main-menu', GrampsjsMainMenu)
