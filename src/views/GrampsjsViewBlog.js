import {css, html} from 'lit'
import {mdiPlus} from '@mdi/js'

import '@material/web/fab/fab.js'
import '@material/web/button/filled-tonal-button.js'
import '@material/web/button/text-button.js'
import '@material/web/chips/chip-set.js'
import '@material/web/chips/filter-chip.js'
import {GrampsjsView} from './GrampsjsView.js'
import '../components/GrampsjsBlogPostPreview.js'
import '../components/GrampsjsIcon.js'

import {GrampsjsStaleDataMixin} from '../mixins/GrampsjsStaleDataMixin.js'

import {fireEvent} from '../util.js'
import {
  blogPostTags,
  blogRules,
  blogTagFromSearch,
  blogUrlWithTag,
  filterBlogPostsByTag,
  grampsIdRules,
  selectedTagFirst,
  sortBlogPosts,
} from '../blog.js'
import {fetchAllTags} from '../tags.js'
import {withEssayCovers} from '../essay.js'

// the tag bar shows this many rows of tags until it is expanded
const TAG_ROWS = 2

export class GrampsjsViewBlog extends GrampsjsStaleDataMixin(GrampsjsView) {
  static get styles() {
    return [
      super.styles,
      css`
        h2 {
          margin-left: 15px;
        }

        #posts {
          display: grid;
          gap: 40px 24px;
          grid-template-columns: repeat(
            auto-fill,
            minmax(min(420px, 100%), 1fr)
          );
        }

        .post {
          display: block;
          padding: 16px;
          border-radius: 8px;
          cursor: pointer;
          outline: none;
          transition: background-color 150ms;
        }

        /* the whole post is the link: a neutral hover layer shows it */
        .post:hover {
          background-color: var(--grampsjs-body-font-color-5);
        }

        a.post:link,
        a.post:visited,
        a.post:hover {
          color: inherit;
          text-decoration: none;
        }

        .post:focus-visible {
          background-color: var(--grampsjs-body-font-color-5);
          outline: 2px solid var(--md-sys-color-primary);
          outline-offset: -2px;
        }

        #tags {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin: 0 16px 24px 16px;
        }

        md-chip-set {
          flex: 1;
          overflow: hidden;
          /* rows of 32px chips with 8px between them */
          max-height: calc(${TAG_ROWS} * 32px + ${TAG_ROWS - 1} * 8px);
        }

        #tags.expanded md-chip-set {
          max-height: none;
        }

        md-filter-chip {
          --md-filter-chip-selected-container-color: var(
            --md-sys-color-secondary-container
          );
        }

        md-fab {
          position: fixed;
          bottom: 32px;
          right: 32px;
        }
      `,
    ]
  }

  static get properties() {
    return {
      _dataSources: {type: Array},
      _dataNotes: {type: Array},
      _totalCount: {type: Number},
      _tags: {type: Array},
      _tag: {type: String},
      _tagsExpanded: {type: Boolean},
      _tagsOverflow: {type: Boolean},
      _page: {type: Number},
      _pages: {type: Number},
    }
  }

  constructor() {
    super()
    this._dataSources = []
    this._dataNotes = []
    this._page = 1
    this._pageSize = 6
    this._firstLoaded = false
    this._totalCount = -1
    this._pages = -1
    this._tags = []
    this._tag = ''
    // the tag name in the address, applied once the tags are loaded
    this._urlTag = ''
    this._tagsExpanded = false
    this._tagsOverflow = false
    this._resizeObserver = new ResizeObserver(() => this._checkTagsOverflow())
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this._resizeObserver.disconnect()
  }

  renderContent() {
    return html`
      ${this.renderTags()} ${this.renderPosts()}
      ${this._totalCount > 0 ? this.renderPagination() : ''}
      ${this.appState.permissions.canAdd ? this.renderFab() : ''}
    `
  }

  renderFab() {
    return html`
      <md-fab variant="primary" @click=${this._handleClickAdd}>
        <grampsjs-icon
          slot="icon"
          .path="${mdiPlus}"
          color="currentColor"
        ></grampsjs-icon>
      </md-fab>
    `
  }

  // The tags of the posts as chips: a click shows only the posts with the
  // tag, another click shows all posts again
  renderTags() {
    if (!this._tags.length) {
      return ''
    }
    return html`
      <div id="tags" class="${this._tagsExpanded ? 'expanded' : ''}">
        <md-chip-set aria-label="${this._('Tags')}">
          ${selectedTagFirst(this._tags, this._tag).map(
            tag => html`
              <md-filter-chip
                label="${tag.name} · ${tag.count}"
                ?selected="${tag.handle === this._tag}"
                @click="${e => this._handleClickTag(e, tag.handle)}"
              ></md-filter-chip>
            `
          )}
        </md-chip-set>
        ${this._tagsOverflow || this._tagsExpanded
          ? html`<md-text-button @click="${this._toggleTagsExpanded}"
              >${this._tagsExpanded
                ? this._('Show less')
                : this._('All tags')}</md-text-button
            >`
          : ''}
      </div>
    `
  }

  _toggleTagsExpanded() {
    this._tagsExpanded = !this._tagsExpanded
  }

  _handleClickTag(e, handle) {
    // the chip's own state follows _tag
    e.preventDefault()
    this._tag = this._tag === handle ? '' : handle
    this._urlTag = this._tags.find(tag => tag.handle === this._tag)?.name ?? ''
    window.history.replaceState({}, '', blogUrlWithTag(this._urlTag))
    this._page = 1
    this._fetchData()
  }

  // A link to /blog?tag=… opens the page with that tag selected, also when
  // the blog page is already open
  _applyUrlTag() {
    const name = blogTagFromSearch(window.location.search)
    if (name === this._urlTag) {
      return false
    }
    this._urlTag = name
    this._tag = ''
    this._page = 1
    return true
  }

  updated(changed) {
    super.updated?.(changed)
    if (
      this._hasFetched &&
      (changed.has('active') || changed.has('appState')) &&
      this._applyUrlTag()
    ) {
      this._fetchData()
    }
    if (changed.has('_tags')) {
      const chipSet = this.renderRoot.querySelector('md-chip-set')
      this._resizeObserver.disconnect()
      if (chipSet) {
        this._resizeObserver.observe(chipSet)
      }
      this._checkTagsOverflow()
    }
  }

  // whether the tags need more rows than are shown
  _checkTagsOverflow() {
    const chipSet = this.renderRoot?.querySelector('md-chip-set')
    if (!chipSet || this._tagsExpanded) {
      return
    }
    this._tagsOverflow = chipSet.scrollHeight > chipSet.clientHeight + 1
  }

  _handleClickAdd() {
    fireEvent(this, 'nav', {path: 'new_blog_post'})
  }

  renderPosts() {
    if (this._firstLoaded && this._dataSources.length === 0) {
      if (!this.appState.permissions.canAdd) {
        return ''
      }
      return html`
        <md-filled-tonal-button href="/new_blog_post">
          <grampsjs-icon
            slot="icon"
            .path="${mdiPlus}"
            color="currentColor"
          ></grampsjs-icon>
          ${this._('New Blog Post')}
        </md-filled-tonal-button>
      `
    }
    if (this.loading) {
      return html``
    }
    return html`
      <div id="posts">
        ${this._dataSources.map(
          (source, i) => this.renderPost(source, this._dataNotes[i]),
          this
        )}
      </div>
    `
  }

  renderPagination() {
    return html`
      <grampsjs-pagination
        page="${this._page}"
        pages="${this._pages}"
        total="${this._totalCount}"
        pageSize="${this._pageSize}"
        @page:changed="${this._handlePageChanged}"
        .appState="${this.appState}"
      ></grampsjs-pagination>
    `
  }

  _handlePageChanged(event) {
    this._page = event.detail.page
    this._fetchData()
  }

  // eslint-disable-next-line no-dupe-class-members
  renderPost(source) {
    return html`
      <a class="post" href="/blog/${source.gramps_id}">
        <div>
          <grampsjs-blog-post-preview
            .data="${source}"
            .appState="${this.appState}"
          ></grampsjs-blog-post-preview>
        </div>
      </a>
    `
  }

  firstUpdated() {
    this._applyUrlTag()
    this._hasFetched = true
    this._fetchData()
  }

  handleUpdateStaleData() {
    this._fetchData()
  }

  // The API can't sort by the date attribute, so this fetches the dates of
  // all posts, sorts them here and then fetches the full posts of the page.
  async _fetchData() {
    this.loading = true
    try {
      const allPosts = await this._fetchSortedPosts()
      if (allPosts === null) {
        return
      }
      await this._updateTags(allPosts)
      const posts = filterBlogPostsByTag(allPosts, this._tag)
      this._totalCount = posts.length
      this._pages = Math.ceil(this._totalCount / this._pageSize)
      const start = (this._page - 1) * this._pageSize
      this._dataSources = await this._fetchPosts(
        posts.slice(start, start + this._pageSize)
      )
    } finally {
      this.loading = false
      this._firstLoaded = true
    }
  }

  // the tags of all posts; a selected tag no post has any more is cleared
  async _updateTags(posts) {
    const tags = await fetchAllTags(this.appState)
    this._tags = blogPostTags(posts, Array.isArray(tags?.data) ? tags.data : [])
    if (this._urlTag && !this._tag) {
      this._tag =
        this._tags.find(tag => tag.name === this._urlTag)?.handle ?? ''
    }
    if (this._tag && !this._tags.some(tag => tag.handle === this._tag)) {
      this._tag = ''
    }
  }

  async _fetchSortedPosts() {
    const data = await this.appState.apiGet(
      `/api/sources/?rules=${encodeURIComponent(
        JSON.stringify(blogRules)
      )}&keys=handle,gramps_id,attribute_list,change,tag_list`
    )
    if ('error' in data) {
      this.error = true
      this._errorMessage = data.error
      return null
    }
    this.error = false
    return sortBlogPosts(data.data ?? [])
  }

  // the full posts in the order of the given ones
  async _fetchPosts(posts) {
    if (posts.length === 0) {
      return []
    }
    const data = await this.appState.apiGet(
      `/api/sources/?rules=${encodeURIComponent(
        JSON.stringify(grampsIdRules(posts.map(post => post.gramps_id)))
      )}&locale=${this.appState.i18n.lang || 'en'}&profile=all&extend=all`
    )
    if ('error' in data) {
      this.error = true
      this._errorMessage = data.error
      return []
    }
    const byHandle = Object.fromEntries(
      (data.data ?? []).map(source => [source.handle, source])
    )
    return withEssayCovers(
      this.appState,
      posts.map(post => byHandle[post.handle]).filter(Boolean)
    )
  }
}

window.customElements.define('grampsjs-view-blog', GrampsjsViewBlog)
