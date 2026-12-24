// An essay in Markdown (see essay.js) with its table of contents, as shown
// on the page of a blog post and in the preview of its editor. It fires
// `essay:objects` with {objects} once the objects it refers to are loaded.

import {html, css, LitElement} from 'lit'
import {unsafeHTML} from 'lit/directives/unsafe-html.js'

import './GrampsjsImg.js'
import {sharedStyles} from '../SharedStyles.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {
  essayMarkup,
  essayReferences,
  fetchEssayObjects,
  renderEssay,
  sectionId,
} from '../essay.js'
import {fireEvent} from '../util.js'

// the contents are shown from this many headings on
const TOC_MIN_HEADINGS = 2

export class GrampsjsEssay extends GrampsjsAppStateMixin(LitElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        :host {
          display: block;
          font-size: 17px;
          line-height: 1.6;
          color: var(--grampsjs-body-font-color);
        }

        /* printing, or saving as PDF: a document like a report */
        @media print {
          :host {
            font-size: 11pt;
            line-height: 1.5;
            color: #000;
          }

          nav.toc {
            break-inside: avoid;
            background: none !important;
            border: 1px solid #ccc;
          }

          .essay h2,
          .essay h3 {
            break-after: avoid;
          }

          .essay h2 {
            break-before: auto;
          }

          .essay p {
            orphans: 3;
            widows: 3;
          }

          .essay figure,
          .essay .callout,
          .essay tr {
            break-inside: avoid;
          }

          .essay a,
          .essay a.ref,
          nav.toc a {
            color: #000 !important;
            text-decoration: none !important;
          }

          .essay a.ref {
            border-bottom: 1px dotted #888;
          }

          .essay .callout,
          .essay th {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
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
      `,
    ]
  }

  static get properties() {
    return {
      markdown: {type: String},
      _objects: {type: Object},
    }
  }

  constructor() {
    super()
    this.markdown = ''
    this._objects = {}
    this._essay = {html: '', toc: []}
  }

  willUpdate(changed) {
    if (changed.has('markdown') || changed.has('_objects')) {
      this._essay = renderEssay(this.markdown, this._objects)
    }
  }

  updated(changed) {
    if (changed.has('markdown')) {
      this._fetchObjects()
    }
  }

  async _fetchObjects() {
    const {markdown} = this
    const objects =
      Object.keys(essayReferences(markdown)).length === 0
        ? {}
        : await fetchEssayObjects(this.appState, markdown)
    if (markdown === this.markdown) {
      this._objects = objects
      fireEvent(this, 'essay:objects', {objects})
    }
  }

  render() {
    return html`
      ${this._renderToc()}
      <div class="essay">${unsafeHTML(this._essay.html)}</div>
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
                  href="${window.location.pathname}#${entry.id}"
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

  // Shows the section a link names (see sectionId in essay.js), once the
  // essay is there. The images above load late and move it, so it is put
  // back in place for a moment, unless the reader moves on.
  async showSection(name, originalMarkdown = this.markdown) {
    await this.updateComplete
    const id = sectionId(
      name,
      this._essay.toc,
      essayMarkup(originalMarkdown).toc
    )
    if (!id) {
      return
    }
    const stops = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    const timers = [0, 300, 900, 1800].map(delay =>
      setTimeout(() => {
        this.renderRoot
          .querySelector(`.essay [id="${CSS.escape(id)}"]`)
          ?.scrollIntoView({block: 'start'})
      }, delay)
    )
    const stop = () => {
      timers.forEach(clearTimeout)
      stops.forEach(type => window.removeEventListener(type, stop))
    }
    stops.forEach(type => window.addEventListener(type, stop, {passive: true}))
    setTimeout(stop, 2000)
  }

  // the app's router would treat the link as a new page
  _scrollTo(e, id) {
    e.preventDefault()
    e.stopPropagation()
    this.renderRoot
      .querySelector(`.essay [id="${CSS.escape(id)}"]`)
      ?.scrollIntoView({behavior: 'smooth', block: 'start'})
  }
}

window.customElements.define('grampsjs-essay', GrampsjsEssay)
