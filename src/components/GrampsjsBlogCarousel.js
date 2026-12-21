// A carousel of blog posts for the home page: each slide shows the post's
// cover image, title, date and the start of its text, and opens the post.

import {html, css, LitElement} from 'lit'
import '@awesome.me/webawesome/dist/components/carousel/carousel.js'
import '@awesome.me/webawesome/dist/components/carousel-item/carousel-item.js'

import {sharedStyles} from '../SharedStyles.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {essayPlainText} from '../essay.js'
import {blogPostNote, formatBlogPostDate} from '../blog.js'
import {postVersionFor} from '../blogTranslations.js'
import {fireEvent} from '../util.js'
import './GrampsjsImg.js'

// The start of a post's text, cut at a word after about `length` characters
export function blogExcerpt(source, length = 160, lang = '') {
  const text = essayPlainText(
    lang
      ? postVersionFor(source, lang).markdown
      : blogPostNote(source)?.text?.string
  )
  if (text.length <= length) {
    return text
  }
  const cut = text.slice(0, length)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > length / 2 ? cut.slice(0, lastSpace) : cut).replace(
    /[\s.,;:!?-]+$/,
    ''
  )} …`
}

// The cover of a post: its first media object that is an image, with the
// crop of its reference, else the first image of its essay, or null
export function blogCover(source) {
  const media = source?.extended?.media ?? []
  const refs = source?.media_list ?? []
  for (const ref of refs) {
    const obj = media.find(m => m?.handle === ref.ref)
    if (obj?.mime?.startsWith('image')) {
      return {obj, rect: ref.rect ?? []}
    }
  }
  return source?.essayCover ? {obj: source.essayCover, rect: []} : null
}

export class GrampsjsBlogCarousel extends GrampsjsAppStateMixin(LitElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
        }

        wa-carousel {
          --aspect-ratio: auto;
          --slide-gap: 16px;
        }

        /* every card as tall as the tallest, so a short one starts at the
           top instead of floating in the middle */
        wa-carousel::part(scroll-container) {
          align-items: stretch;
        }

        wa-carousel::part(pagination) {
          margin-top: 8px;
        }

        wa-carousel::part(navigation-button) {
          color: var(--md-sys-color-primary);
        }

        a.slide {
          display: flex;
          flex-direction: column;
          flex: 1 1 auto;
          width: 100%;
          color: inherit;
          text-decoration: none;
          border-radius: 12px;
          overflow: hidden;
          background-color: var(--md-sys-color-surface-container-low, #fff);
        }

        a.slide:focus-visible {
          outline: 2px solid var(--md-sys-color-primary);
          outline-offset: 2px;
        }

        .cover {
          height: 180px;
          background: linear-gradient(
            135deg,
            var(--md-sys-color-primary-container, #ddd),
            var(--md-sys-color-secondary-container, #eee)
          );
        }

        .cover grampsjs-img {
          height: 100%;
        }

        .text {
          padding: 12px 16px 16px 16px;
        }

        .title {
          font-family: var(--grampsjs-heading-font-family);
          font-weight: var(--grampsjs-font-weight-heading);
          font-size: 18px;
          line-height: 1.3em;
          margin: 0 0 4px 0;
          color: var(--grampsjs-body-font-color);
        }

        .date {
          font-size: 13px;
          color: var(--grampsjs-text-secondary-color);
          margin: 0 0 8px 0;
        }

        .excerpt {
          font-size: 15px;
          line-height: 1.45em;
          margin: 0;
          color: var(--grampsjs-body-font-color);
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `,
    ]
  }

  static get properties() {
    return {
      posts: {type: Array},
      autoplayInterval: {type: Number},
    }
  }

  constructor() {
    super()
    this.posts = []
    this.autoplayInterval = 8000
  }

  render() {
    if (!this.posts.length) {
      return ''
    }
    if (this.posts.length === 1) {
      return this._renderSlide(this.posts[0])
    }
    return html`
      <wa-carousel
        loop
        navigation
        pagination
        autoplay
        autoplay-interval="${this.autoplayInterval}"
        mouse-dragging
        aria-label="${this._('Blog')}"
      >
        ${this.posts.map(
          post =>
            html`<wa-carousel-item
              >${this._renderSlide(post)}</wa-carousel-item
            >`
        )}
      </wa-carousel>
    `
  }

  _renderSlide(post) {
    const path = `blog/${post.gramps_id}`
    const cover = blogCover(post)
    return html`
      <a
        class="slide"
        href="/${path}"
        @click="${e => this._handleClick(e, path)}"
      >
        <div class="cover">
          ${cover
            ? html`<grampsjs-img
                handle="${cover.obj.handle}"
                size="600"
                cover
                .rect="${cover.rect}"
                mime="${cover.obj.mime}"
                checksum="${cover.obj.checksum}"
              ></grampsjs-img>`
            : ''}
        </div>
        <div class="text">
          <p class="title">
            ${postVersionFor(post, this.appState.i18n.lang).title}
          </p>
          <p class="date">
            ${formatBlogPostDate(post, this.appState.i18n.lang)}
          </p>
          <p class="excerpt">
            ${blogExcerpt(post, 160, this.appState.i18n.lang)}
          </p>
        </div>
      </a>
    `
  }

  // Open the post inside the app; a click with a modifier key or a middle
  // click keeps the browser's own behaviour (e.g. a new tab)
  _handleClick(e, path) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return
    }
    e.preventDefault()
    fireEvent(this, 'nav', {path})
  }
}

window.customElements.define('grampsjs-blog-carousel', GrampsjsBlogCarousel)
