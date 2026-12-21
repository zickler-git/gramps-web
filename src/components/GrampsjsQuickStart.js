/* The "Quick start" section of the home page: the family names among the
tags, as links to their blog posts and to their branches in the tree. Editors
also see the families of the blog that have no founder yet, with the oldest
person of that surname as a candidate. */

import {LitElement, css, html} from 'lit'
import {mdiFamilyTree, mdiRss} from '@mdi/js'

import {sharedStyles} from '../SharedStyles.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {GrampsjsStaleDataMixin} from '../mixins/GrampsjsStaleDataMixin.js'
import {blogRules, blogUrlWithTag} from '../blog.js'
import {fetchAllTags} from '../tags.js'
import {needsLatin, transliterate} from '../latinScript.js'
import {founderCandidates, quickStartFamilies} from '../quickStart.js'
import './GrampsjsIcon.js'

const PEOPLE_KEYS = 'handle,gramps_id,tag_list,primary_name,alternate_names'

export class GrampsjsQuickStart extends GrampsjsStaleDataMixin(
  GrampsjsAppStateMixin(LitElement)
) {
  static get styles() {
    return [
      sharedStyles,
      css`
        .intro {
          margin: 0 0 12px 0;
          font-size: 14px;
          color: var(--grampsjs-text-secondary-color);
        }

        section + section {
          margin-top: 16px;
        }

        h4 {
          display: flex;
          align-items: center;
          gap: 6px;
          margin: 0 0 8px 0;
          font-size: 14px;
          font-weight: 500;
          color: var(--grampsjs-text-secondary-color);
        }

        .links {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .links a {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 14px;
          text-decoration: none;
          color: var(--md-sys-color-on-surface);
          background-color: var(--md-sys-color-surface);
          border: 1px solid var(--md-sys-color-outline-variant);
        }

        .links a:hover,
        .links a:focus-visible {
          border-color: var(--md-sys-color-primary);
          color: var(--md-sys-color-primary);
        }

        .count {
          color: var(--grampsjs-text-secondary-color);
        }

        .missing {
          margin-top: 12px;
          font-size: 13px;
          color: var(--grampsjs-text-secondary-color);
        }

        .missing ul {
          margin: 4px 0 0 0;
          padding-left: 18px;
        }

        .missing li {
          margin: 2px 0;
        }

        .missing a {
          color: var(--md-sys-color-primary);
        }
      `,
    ]
  }

  static get properties() {
    return {
      // reflected: the home page hides the panel while there is nothing
      empty: {type: Boolean, reflect: true},
      _families: {state: true},
      _names: {state: true},
      _candidates: {state: true},
    }
  }

  constructor() {
    super()
    this.active = true
    this.empty = true
    this._families = {blog: [], tree: [], missing: []}
    this._names = {}
    this._candidates = {}
  }

  firstUpdated() {
    this._fetchData()
  }

  handleUpdateStaleData() {
    this._fetchData()
  }

  async _fetchData() {
    const [tags, posts, people] = await Promise.all([
      fetchAllTags(this.appState),
      this.appState.apiGet(
        `/api/sources/?rules=${encodeURIComponent(
          JSON.stringify(blogRules)
        )}&keys=handle,tag_list`
      ),
      this.appState.apiGet(`/api/people/?keys=${PEOPLE_KEYS}`),
    ])
    if (!Array.isArray(people?.data)) {
      this.empty = true
      return
    }
    const families = quickStartFamilies({
      tags: Array.isArray(tags?.data) ? tags.data : [],
      posts: Array.isArray(posts?.data) ? posts.data : [],
      people: people.data,
    })
    this._names = Object.fromEntries(
      people.data.map(person => [person.handle, personName(person)])
    )
    this._families = families
    this.empty = !families.blog.length && !families.tree.length
    this._candidates = this.appState.permissions?.canEdit
      ? await this._fetchCandidates(families.missing, people.data)
      : {}
  }

  // the oldest person of each surname without a founder, by tag handle
  async _fetchCandidates(missing, people) {
    if (!missing.length) {
      return {}
    }
    const handles = [
      ...new Set(
        missing.flatMap(tag =>
          founderCandidates(tag.name, people).map(person => person.handle)
        )
      ),
    ]
    if (!handles.length) {
      return {}
    }
    const res = await this.appState.apiGet(
      `/api/people/?handles=${handles.join(
        ','
      )}&keys=${PEOPLE_KEYS},profile&profile=self&locale=${
        this.appState.i18n?.lang || 'en'
      }`
    )
    const withBirth = Array.isArray(res?.data) ? res.data : []
    return Object.fromEntries(
      missing
        .map(tag => [tag.handle, founderCandidates(tag.name, withBirth)[0]])
        .filter(([, person]) => person)
    )
  }

  // names as written, or in Latin letters for readers of a Latin script
  _display(text) {
    const lang = this.appState.i18n?.lang
    return needsLatin(text, lang) ? transliterate(text) : text
  }

  render() {
    if (this.empty) {
      return ''
    }
    const {blog, tree, missing} = this._families
    const canEdit = this.appState.permissions?.canEdit
    return html`
      <h3>${this._('Quick start')}</h3>
      <p class="intro">
        ${this._(
          'Families: their stories in the blog and their branches in the tree.'
        )}
      </p>
      ${blog.length
        ? html`
            <section>
              <h4>
                <grampsjs-icon
                  .path="${mdiRss}"
                  color="currentColor"
                  height="18"
                  width="18"
                ></grampsjs-icon>
                ${this._('Blog')}
              </h4>
              <div class="links">
                ${blog.map(
                  tag => html`
                    <a href="${blogUrlWithTag(tag.name)}"
                      >${this._display(tag.name)}
                      <span class="count">· ${tag.count}</span></a
                    >
                  `
                )}
              </div>
            </section>
          `
        : ''}
      ${tree.length || (canEdit && missing.length)
        ? html`
            <section>
              <h4>
                <grampsjs-icon
                  .path="${mdiFamilyTree}"
                  color="currentColor"
                  height="18"
                  width="18"
                ></grampsjs-icon>
                ${this._('Family Tree')}
              </h4>
              ${tree.length
                ? html`<div class="links">
                    ${tree.map(
                      entry => html`
                        <a
                          href="/tree/descendant/${entry.person.grampsId}"
                          title="${this._display(
                            this._names[entry.person.handle] ?? ''
                          )}"
                          >${this._display(entry.name)}</a
                        >
                      `
                    )}
                  </div>`
                : ''}
              ${canEdit && missing.length ? this._renderMissing(missing) : ''}
            </section>
          `
        : ''}
    `
  }

  // for editors: the families of the blog without a founder
  _renderMissing(missing) {
    return html`
      <div class="missing">
        ${this._(
          'No founder chosen yet. Add the family tag to the founder of the branch:'
        )}
        <ul>
          ${missing.map(tag => {
            const candidate = this._candidates[tag.handle]
            return html`<li>
              ${this._display(tag.name)}${candidate
                ? html` —
                    <a href="/person/${candidate.gramps_id}"
                      >${this._('oldest with this surname')}:
                      ${this._display(personName(candidate))}${candidate.profile
                        ?.birth?.date
                        ? ` (${candidate.profile.birth.date})`
                        : ''}</a
                    >`
                : ''}
            </li>`
          })}
        </ul>
      </div>
    `
  }
}

function personName(person) {
  const name = person?.primary_name ?? {}
  const surname = (name.surname_list ?? [])
    .map(s => s.surname)
    .filter(Boolean)
    .join(' ')
  return [name.first_name, surname].filter(Boolean).join(' ')
}

window.customElements.define('grampsjs-quick-start', GrampsjsQuickStart)
