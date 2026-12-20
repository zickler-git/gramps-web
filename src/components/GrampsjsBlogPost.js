import {html, css, LitElement} from 'lit'
import {sharedStyles} from '../SharedStyles.js'

import './GrampsjsImg.js'
import {isPlayableMime} from './GrampsjsMediaPlayer.js'
import './GrampsjsGallery.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {mdiPrinterOutline} from '@mdi/js'
import '@material/web/button/text-button.js'
import './GrampsjsIcon.js'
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

        .date {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 4px 16px;
        }

        .date md-text-button {
          --md-text-button-label-text-color: var(
            --grampsjs-text-secondary-color
          );
          margin-left: -12px;
        }

        @media (min-width: 768px) {
          h1 {
            font-size: 44px;
          }
        }

        @media print {
          article {
            max-width: none;
            margin: 0;
          }

          h1 {
            font-size: 24pt;
            color: #000;
            margin-top: 0;
          }

          .date {
            color: #444;
            margin-bottom: 1.5em;
          }

          .no-print,
          grampsjs-gallery {
            display: none !important;
          }

          #image {
            break-inside: avoid;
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
        <div class="date">
          <span>
            ${[
              this.source.author,
              formatBlogPostDate(this.source, this.appState.i18n.lang),
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
          <md-text-button class="no-print" @click="${this._print}">
            <grampsjs-icon
              slot="icon"
              path="${mdiPrinterOutline}"
              color="currentColor"
            ></grampsjs-icon>
            ${this._('Print')} / PDF
          </md-text-button>
        </div>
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

  // The images further down load only when seen, so they are loaded before
  // printing: "Save as PDF" in the print dialog gives the PDF
  async _print() {
    const images = []
    const collect = root => {
      root.querySelectorAll('img').forEach(img => images.push(img))
      root.querySelectorAll('*').forEach(el => {
        if (el.shadowRoot) {
          collect(el.shadowRoot)
        }
      })
    }
    collect(this.renderRoot)
    images.forEach(img => {
      // eslint-disable-next-line no-param-reassign
      img.loading = 'eager'
    })
    await Promise.race([
      Promise.all(
        images.map(img =>
          img.complete
            ? null
            : new Promise(resolve => {
                img.addEventListener('load', resolve, {once: true})
                img.addEventListener('error', resolve, {once: true})
              })
        )
      ),
      new Promise(resolve => {
        setTimeout(resolve, 5000)
      }),
    ])
    window.print()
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
