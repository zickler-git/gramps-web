import {html, css} from 'lit'

import {GrampsjsConnectedComponent} from '../components/GrampsjsConnectedComponent.js'
import '../components/GrampsjsSearchResultList.js'
import '../components/GrampsjsBlogCarousel.js'
import {blogRules, sortBlogPosts} from '../blog.js'
import {withEssayCovers} from '../essay.js'

// how many of the latest posts the carousel shows
export const CAROUSEL_POST_COUNT = 5

export class GrampsjsViewRecentBlogPosts extends GrampsjsConnectedComponent {
  static get styles() {
    return [
      super.styles,
      css`
        .change {
          font-size: 0.8em;
          color: var(--grampsjs-text-secondary-color);
          margin-top: 0.3em;
        }

        h3 {
          margin-bottom: 15px;
        }

        .heading {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 8px;
        }

        .heading a {
          font-size: 14px;
          margin-right: 16px;
        }

        grampsjs-blog-carousel {
          margin: 0 var(--grampsjs-block-inset, 0);
        }
      `,
    ]
  }

  renderContent() {
    const posts = this._data?.data ?? []
    if (!posts.length) {
      return html`
        <h3>${this._('Latest Blog Post')}</h3>
        <p>${this._('None')}.</p>
      `
    }
    return html`
      <div class="heading">
        <h3>${this._(posts.length > 1 ? 'Blog' : 'Latest Blog Post')}</h3>
        <a href="/blog">${this._('All posts')}</a>
      </div>
      <grampsjs-blog-carousel
        .posts="${posts}"
        .appState="${this.appState}"
      ></grampsjs-blog-carousel>
    `
  }

  renderLoading() {
    return html`
      <h3>${this._('Latest Blog Post')}</h3>
      <grampsjs-search-result-list
        .data="${this._data.data}"
        .appState="${this.appState}"
        loading
        numberLoading="1"
        noSep
      ></grampsjs-search-result-list>
    `
  }

  getUrl() {
    return `/api/sources/?rules=${encodeURIComponent(
      JSON.stringify(blogRules)
    )}&keys=handle,attribute_list,change`
  }

  // The API can't sort by the date attribute, so this fetches the dates of
  // all posts, sorts them here and then fetches the latest posts with their
  // media and notes.
  async _updateGetData(url) {
    const list = await this.appState.apiGet(url)
    if ('error' in list) {
      this._setError(list)
      return
    }
    const latest = sortBlogPosts(list.data ?? []).slice(0, CAROUSEL_POST_COUNT)
    if (!latest.length) {
      this._setData([])
      return
    }
    const handles = latest.map(post => post.handle)
    const data = await this.appState.apiGet(
      `/api/sources/?handles=${handles.join(
        ','
      )}&extend=media_list,note_list&keys=handle,gramps_id,title,attribute_list,change,media_list,note_list,extended`
    )
    if ('error' in data) {
      this._setError(data)
      return
    }
    // the API returns the posts in its own order
    const byHandle = new Map((data.data ?? []).map(post => [post.handle, post]))
    this._setData(
      await withEssayCovers(
        this.appState,
        handles.map(handle => byHandle.get(handle)).filter(Boolean)
      )
    )
  }

  _setData(data) {
    this._data = {data}
    this.error = false
    this._fireUpdateEvent()
  }

  _setError(data) {
    this.error = true
    this._errorMessage = data.error
    this._errorDetail = data.errorDetail ?? {}
  }
}

window.customElements.define(
  'grampsjs-view-recent-blog-posts',
  GrampsjsViewRecentBlogPosts
)
