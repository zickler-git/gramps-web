import {html, css, LitElement} from 'lit'
import {unsafeHTML} from 'lit/directives/unsafe-html.js'
import {sharedStyles} from '../SharedStyles.js'

import './GrampsjsImg.js'
import {isPlayableMime} from './GrampsjsMediaPlayer.js'
import './GrampsjsGallery.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {formatBlogPostDate} from '../blog.js'
import {essayReferences, fetchEssayObjects, renderEssay} from '../essay.js'

// the contents are shown from this many headings on
const TOC_MIN_HEADINGS = 2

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
          font-size: 17px;
          line-height: 1.6;
          color: var(--grampsjs-body-font-color);
        }

        /* contents */
        nav.toc {
          margin: 0 0 2.5em 0;
          padding: 1em 1.25em;
          border-radius: 8px;
          background-color: var(--grampsjs-body-font-color-5);
        }

        nav.toc h2 {
          font-size: 13px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin: 0 0 0.5em 0;
          color: var(--grampsjs-text-secondary-color);
        }

        nav.toc ol {
          list-style: none;
          margin: 0;
          padding: 0;
        }

        nav.toc li.level-3 {
          padding-left: 1.25em;
          font-size: 0.93em;
        }

        nav.toc a {
          display: block;
          padding: 0.15em 0;
          color: var(--md-sys-color-primary);
          text-decoration: none;
        }

        nav.toc a:hover {
          text-decoration: underline;
        }

        /* the essay */
        .essay h2 {
          font-family: var(--grampsjs-heading-font-family);
          font-size: 24px;
          font-weight: 700;
          line-height: 1.25;
          margin: 1.8em 0 0.6em 0;
          padding-bottom: 0.25em;
          border-bottom: 2px solid var(--grampsjs-body-font-color);
          scroll-margin-top: 80px;
        }

        .essay h3 {
          font-size: 19px;
          font-weight: 650;
          margin: 1.4em 0 0.4em 0;
          scroll-margin-top: 80px;
        }

        .essay h4,
        .essay h5,
        .essay h6 {
          font-size: 17px;
          margin: 1.2em 0 0.3em 0;
        }

        .essay p {
          margin: 0.6em 0;
        }

        .essay a {
          color: var(--md-sys-color-primary);
          text-underline-offset: 0.15em;
        }

        .essay a.ref {
          text-decoration-style: dotted;
        }

        .essay .ref.missing {
          color: var(--grampsjs-text-secondary-color);
        }

        .essay figure {
          margin: 1.5em 0;
        }

        .essay figure grampsjs-img {
          --grampsjs-img-max-height: 70vh;
        }

        .essay figcaption {
          font-size: 14px;
          line-height: 1.45;
          margin-top: 0.4em;
          color: var(--grampsjs-text-secondary-color);
        }

        .essay figure.missing .placeholder {
          padding: 2em;
          text-align: center;
          border: 1px dashed var(--grampsjs-body-font-color-25);
          color: var(--grampsjs-text-secondary-color);
        }

        .essay .gallery {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(min(16rem, 100%), 1fr)
          );
          gap: 1.5em 1.25em;
          margin: 1.5em 0;
          align-items: start;
        }

        .essay .gallery figure {
          margin: 0;
        }

        .essay .gallery figure grampsjs-img {
          --grampsjs-img-max-height: 26rem;
        }

        .essay .table {
          overflow-x: auto;
          margin: 1.2em 0;
        }

        .essay table {
          border-collapse: collapse;
          width: 100%;
          font-size: 15px;
          line-height: 1.4;
        }

        .essay th,
        .essay td {
          border: 1px solid var(--grampsjs-body-font-color-15);
          padding: 0.45em 0.6em;
          text-align: left;
          vertical-align: top;
        }

        .essay th {
          background-color: var(--grampsjs-body-font-color-5);
          font-weight: 650;
        }

        .essay blockquote {
          margin: 1.2em 0;
          padding: 0.1em 1.2em;
          border-left: 3px solid var(--grampsjs-body-font-color-25);
          color: var(--grampsjs-text-secondary-color);
        }

        .essay .callout {
          margin: 1.4em 0;
          padding: 0.6em 1.1em;
          border-left: 4px solid var(--callout-color);
          background-color: var(--callout-background);
          border-radius: 0 6px 6px 0;
        }

        .essay .callout.note {
          --callout-color: #3b6ea5;
          --callout-background: rgba(59, 110, 165, 0.09);
        }

        .essay .callout.tip {
          --callout-color: #2e7d4f;
          --callout-background: rgba(46, 125, 79, 0.09);
        }

        .essay .callout.important {
          --callout-color: #7a4fb0;
          --callout-background: rgba(122, 79, 176, 0.09);
        }

        .essay .callout.warning {
          --callout-color: #c27a12;
          --callout-background: rgba(194, 122, 18, 0.11);
        }

        .essay .callout.caution {
          --callout-color: #b3362f;
          --callout-background: rgba(179, 54, 47, 0.09);
        }

        .essay ul,
        .essay ol {
          padding-left: 1.4em;
        }

        .essay li {
          margin: 0.25em 0;
        }

        .essay hr {
          border: none;
          border-top: 1px solid var(--grampsjs-body-font-color-15);
          margin: 2em 0;
        }

        .essay code {
          font-size: 0.9em;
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
    this._objects = {}
    this._essay = {html: '', toc: []}
  }

  get _markdown() {
    return this.note?.text?.string ?? ''
  }

  willUpdate(changed) {
    if (changed.has('note') || changed.has('_objects')) {
      this._essay = renderEssay(this._markdown, this._objects)
    }
  }

  updated(changed) {
    if (changed.has('note')) {
      this._fetchObjects()
    }
  }

  async _fetchObjects() {
    const {note} = this
    if (Object.keys(essayReferences(this._markdown)).length === 0) {
      this._objects = {}
      return
    }
    const objects = await fetchEssayObjects(this.appState, this._markdown)
    if (note === this.note) {
      this._objects = objects
    }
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
        ${this._renderToc()}
        <div class="essay">${unsafeHTML(this._essay.html)}</div>
        ${this._renderGallery()}
      </article>
    `
  }

  _renderToc() {
    const {toc} = this._essay
    if (toc.length < TOC_MIN_HEADINGS) {
      return ''
    }
    return html`
      <nav class="toc" aria-labelledby="toc-title">
        <h2 id="toc-title">${this._('Contents')}</h2>
        <ol>
          ${toc.map(
            entry => html`
              <li class="level-${entry.level}">
                <a
                  href="#${entry.id}"
                  @click="${e => this._scrollTo(e, entry.id)}"
                  >${entry.text}</a
                >
              </li>
            `
          )}
        </ol>
      </nav>
    `
  }

  // the app's router would treat the link as a new page
  _scrollTo(e, id) {
    e.preventDefault()
    e.stopPropagation()
    this.renderRoot
      .querySelector(`.essay [id="${CSS.escape(id)}"]`)
      ?.scrollIntoView({behavior: 'smooth', block: 'start'})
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
