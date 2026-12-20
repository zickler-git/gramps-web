// The blog posts whose essays mention an object, as links with their dates,
// shown on the object's page.

import {html, css, LitElement} from 'lit'
import {mdiTextBoxOutline} from '@mdi/js'
import {postVersionFor} from '../blogTranslations.js'

import './GrampsjsIcon.js'
import {sharedStyles} from '../SharedStyles.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {formatBlogPostDate} from '../blog.js'

export class GrampsjsEssayMentions extends GrampsjsAppStateMixin(LitElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        ul {
          list-style: none;
          margin: 0;
          padding: 0;
        }

        li {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 6px 0;
        }

        a {
          font-size: 16px;
        }

        .date {
          display: block;
          font-size: 13px;
          color: var(--grampsjs-text-secondary-color);
        }
      `,
    ]
  }

  static get properties() {
    return {
      posts: {type: Array},
    }
  }

  constructor() {
    super()
    this.posts = []
  }

  render() {
    const lang = this.appState?.i18n?.lang || 'en'
    return html`
      <ul>
        ${this.posts.map(
          post => html`
            <li>
              <grampsjs-icon
                path="${mdiTextBoxOutline}"
                color="var(--grampsjs-body-font-color-40)"
              ></grampsjs-icon>
              <span>
                <a href="/blog/${post.gramps_id}"
                  >${postVersionFor(post, lang).title}</a
                >
                <span class="date">${formatBlogPostDate(post, lang)}</span>
              </span>
            </li>
          `
        )}
      </ul>
    `
  }
}

window.customElements.define('grampsjs-essay-mentions', GrampsjsEssayMentions)
