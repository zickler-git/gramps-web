import {html, css} from 'lit'

import {GrampsjsView} from './GrampsjsView.js'
import {getTreeBookmarks} from '../api.js'
import {objectTypeToEndpoint} from '../util.js'
import '@material/web/list/list.js'
import '@material/web/list/list-item.js'
import {mdiRss} from '@mdi/js'
import {BLOG_BOOKMARKS, formatBlogPostDate} from '../blog.js'
import {postVersionFor} from '../blogTranslations.js'
import {withEssayCovers} from '../essay.js'
import {listAvatarStyles} from '../SharedStyles.js'
import '../components/GrampsjsSearchResultList.js'
import '../components/GrampsjsImg.js'
import '../components/GrampsjsIcon.js'

export class GrampsjsViewBookmarks extends GrampsjsView {
  static get styles() {
    return [
      super.styles,
      listAvatarStyles,
      css`
        h2 {
          font-size: 22px;
          margin: 0 0 8px 0;
        }

        h2.objects {
          margin-top: 24px;
        }

        md-list {
          --md-list-container-color: transparent;
          padding: 0;
        }

        grampsjs-icon[slot='start'] {
          background: var(--md-sys-color-surface-container-high);
        }
      `,
    ]
  }

  static get properties() {
    return {
      _data: {type: Object},
      _searchResult: {type: Array},
      _posts: {type: Array},
      _blogSources: {type: Array},
      _isStale: {type: Boolean},
    }
  }

  constructor() {
    super()
    this._searchResult = []
    this._posts = []
    // bookmarked sources that turned out to be essays
    this._blogSources = []
    this._data = {}
    this._isStale = false
  }

  connectedCallback() {
    super.connectedCallback()
    this._boundStorageHandler = this._handleStorage.bind(this)
    window.addEventListener('bookmark:changed', this._boundStorageHandler)
    window.addEventListener('storage', this._boundStorageHandler)
    this._handleStorage()
  }

  disconnectedCallback() {
    window.removeEventListener('bookmark:changed', this._boundStorageHandler)
    window.removeEventListener('storage', this._boundStorageHandler)
    super.disconnectedCallback()
  }

  _handleStorage() {
    this._data = getTreeBookmarks() ?? {}
    if (this._hasFirstUpdated) {
      if (this.active) {
        this._fetchData(this.appState.i18n.lang)
      } else {
        this._isStale = true
      }
    }
  }

  // Bookmarked objects of the tree, without the essays
  get _objectBookmarks() {
    return Object.entries(this._data).filter(
      ([key, values]) => key !== BLOG_BOOKMARKS && values?.length
    )
  }

  get _postHandles() {
    return this._data[BLOG_BOOKMARKS] ?? []
  }

  // Bookmarked objects as shown under "Family Tree": essays bookmarked on
  // their source page are shown with the other essays
  get _treeResults() {
    return this._searchResult.filter(
      result =>
        !(
          result.object_type === 'source' &&
          this._blogSources.includes(result.object.handle)
        )
    )
  }

  render() {
    const hasPosts = this._postHandles.length > 0 || this._posts.length > 0
    const hasObjects =
      this._objectBookmarks.length > 0 && this._treeResults.length > 0
    if (!hasPosts && !hasObjects) {
      return html`<p>${this._('None')}.</p>`
    }
    return html`
      ${hasPosts
        ? html`
            <h2 class="blog">${this._('Blog')}</h2>
            <md-list class="posts">
              ${this._posts
                .slice()
                .reverse()
                .map(post => this._renderPost(post))}
            </md-list>
          `
        : ''}
      ${hasObjects
        ? html`
            ${hasPosts
              ? html`<h2 class="objects">${this._('Family Tree')}</h2>`
              : ''}
            <grampsjs-search-result-list
              .data="${this._treeResults.slice().reverse()}"
              .appState="${this.appState}"
              showTags
              large
              noSep
              linked
            ></grampsjs-search-result-list>
          `
        : ''}
    `
  }

  // An essay as a row like the other bookmarks: its image, title in the
  // reader's language, author and date
  _renderPost(post) {
    const {title} = postVersionFor(post, this.appState.i18n.lang)
    const ref = post.media_list?.[0]
    const cover = ref ? post.extended?.media?.[0] : post.essayCover
    return html`
      <md-list-item type="link" href="/blog/${post.gramps_id}">
        ${cover
          ? html`<grampsjs-img
              slot="start"
              handle="${cover.handle}"
              circle
              square
              size="40"
              .rect="${ref?.rect ?? []}"
              mime="${cover.mime}"
              checksum="${cover.checksum}"
            ></grampsjs-img>`
          : html`<grampsjs-icon
              slot="start"
              path="${mdiRss}"
              color="var(--grampsjs-body-font-color-50)"
            ></grampsjs-icon>`}
        <span class="one-line">${title}</span>
        <span slot="supporting-text">
          ${[post.author, formatBlogPostDate(post, this.appState.i18n.lang)]
            .filter(Boolean)
            .join(' · ')}
        </span>
      </md-list-item>
    `
  }

  async _fetchData(lang) {
    const endpointToObjectType = Object.fromEntries(
      Object.entries(objectTypeToEndpoint).map(([k, v]) => [v, k])
    )
    // set placeholders for loading animation before actually fetching data
    this._searchResult = this._objectBookmarks.flatMap(([key, values]) =>
      values.map(value => ({
        object_type: endpointToObjectType[key],
        object: {handle: value},
        loading: true,
      }))
    )
    this._searchResult.forEach(result =>
      this._fetchDataObject(lang, result.object_type, result.object.handle)
    )
    this._fetchPosts(lang)
  }

  // The bookmarked essays, in the order they were bookmarked; deleted ones
  // are left out
  async _fetchPosts(lang) {
    const fetchSource = async handle => {
      const data = await this.appState.apiGet(
        `/api/sources/${handle}?locale=${lang || 'en'}&extend=all`
      )
      return data?.data ?? null
    }
    const sourceHandles = (this._data.sources ?? []).filter(
      handle => !this._postHandles.includes(handle)
    )
    const [posts, sources, blogTag] = await Promise.all([
      Promise.all(this._postHandles.map(fetchSource)),
      Promise.all(sourceHandles.map(fetchSource)),
      sourceHandles.length ? this._fetchBlogTag() : null,
    ])
    const blogSources = sources.filter(
      source => blogTag && source?.tag_list?.includes(blogTag)
    )
    this._blogSources = blogSources.map(source => source.handle)
    this._posts = await withEssayCovers(this.appState, [
      ...blogSources,
      ...posts.filter(Boolean),
    ])
  }

  // The handle of the tag that marks sources as essays
  async _fetchBlogTag() {
    const data = await this.appState.apiGet('/api/tags/?keys=handle,name', {
      background: true,
    })
    return (data?.data ?? []).find(tag => tag.name === 'Blog')?.handle ?? null
  }

  async _fetchDataObject(lang, objectType, handle) {
    const endpoint = objectTypeToEndpoint[objectType]
    const data = await this.appState.apiGet(
      `/api/${endpoint}/${handle}?locale=${lang || 'en'}&profile=self`
    )
    if ('data' in data) {
      const objResult = {object_type: objectType, object: data.data}
      this._searchResult = [
        ...this._searchResult.map(result =>
          result.object?.handle === handle ? objResult : result
        ),
      ]
    }
  }

  _onLangChanged(lang) {
    this._fetchData(lang)
  }

  update(changed) {
    super.update(changed)
    if (changed.has('active') && this.active && this._isStale) {
      this._fetchData(this.appState.i18n.lang)
      this._isStale = false
    }
  }
}

window.customElements.define('grampsjs-view-bookmarks', GrampsjsViewBookmarks)
