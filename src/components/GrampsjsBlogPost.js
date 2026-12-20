import {html, css, LitElement} from 'lit'
import {sharedStyles} from '../SharedStyles.js'

import './GrampsjsImg.js'
import {isPlayableMime} from './GrampsjsMediaPlayer.js'
import './GrampsjsGallery.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {formatBlogPostDate} from '../blog.js'
import './GrampsjsEssay.js'

export class GrampsjsBlogPost extends GrampsjsAppStateMixin(LitElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        h1 {
          color: var(--grampsjs-body-font-color);
          font-family: var(--grampsjs-heading-font-family);
          font-weight: 700;
          font-size: 34px;
          line-height: 1.15;
          margin: 0.5em 0 0.2em 0;
        }

        .date {
          font-size: 15px;
          color: var(--grampsjs-text-secondary-color);
          margin: 0 0 2em 0;
        }

        #img-container grampsjs-img,
        #img-container grampsjs-media-player {
          display: flex;
          justify-content: center;
        }

        #image {
          margin-bottom: 2em;
        }

        article {
          margin: 0 auto 4em auto;
          max-width: 46rem;
        }

        @media (min-width: 768px) {
          h1 {
            font-size: 44px;
          }
        }
      `,
    ]
  }

  static get properties() {
    return {
      source: {type: Object},
      note: {type: Object},
      _objects: {type: Object},
    }
  }

  constructor() {
    super()
    this.source = {}
    this.note = {}
    // the objects the essay refers to
    this._objects = {}
  }

  render() {
    if (Object.keys(this.source).length === 0) {
      return html``
    }
    return html`
      <article>
        <h1>${this.source.title}</h1>
        <p class="date">
          ${[
            this.source.author,
            formatBlogPostDate(this.source, this.appState.i18n.lang),
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
        ${this.source?.media_list?.length
          ? html`<div id="image">${this._renderImage()}</div>`
          : ''}
        <grampsjs-essay
          .markdown="${this.note?.text?.string ?? ''}"
          .appState="${this.appState}"
          @essay:objects="${this._handleEssayObjects}"
        ></grampsjs-essay>
        ${this._renderGallery()}
      </article>
    `
  }

  _handleEssayObjects(e) {
    this._objects = e.detail.objects
  }

  // the media of the post besides its cover that the essay does not show
  _renderGallery() {
    const shown = new Set(
      Object.entries(this._objects)
        .filter(([key]) => key.startsWith('media:'))
        .map(([, obj]) => obj.handle)
    )
    const refs = (this.source?.media_list ?? [])
      .slice(1)
      .filter(ref => !shown.has(ref.ref))
    if (!refs.length) {
      return ''
    }
    const media = this.source?.extended?.media ?? []
    return html`
      <grampsjs-gallery
        .appState="${this.appState}"
        .media=${refs.map(ref => media.find(m => m?.handle === ref.ref))}
        .mediaRef=${refs}
      ></grampsjs-gallery>
    `
  }

  _renderImage() {
    const ref = this.source.media_list[0]
    const obj = this.source.extended.media[0]
    return html`
      <div id="img-container">
        ${isPlayableMime(obj.mime)
          ? html`<grampsjs-media-player
              handle="${obj.handle}"
              mime="${obj.mime}"
            ></grampsjs-media-player>`
          : html`<grampsjs-img
              handle="${obj.handle}"
              size="1000"
              .rect="${ref.rect || []}"
              mime="${obj.mime}"
              checksum="${obj.checksum}"
            ></grampsjs-img>`}
      </div>
    `
  }
}

window.customElements.define('grampsjs-blog-post', GrampsjsBlogPost)
