/*
The tree owner's overview of the time spent on the site, by section, in
total and for each user.
*/

import {html, css, LitElement} from 'lit'
import '@material/web/chips/chip-set.js'
import '@material/web/chips/filter-chip.js'

import {sharedStyles} from '../SharedStyles.js'
import {GrampsjsAppStateMixin} from '../mixins/GrampsjsAppStateMixin.js'
import {intlLocale} from '../util.js'
import {
  ACTIVITY_SECTIONS,
  ACTIVITY_SECTION_LABELS,
  fetchActivity,
} from '../activity.js'

// days; 0 is all the time
export const ACTIVITY_PERIODS = [7, 30, 90, 365, 0]

function periodLabel(days, translate) {
  if (days === 0) return translate('All time')
  if (days === 365) return translate('Past year')
  return translate('Last %s days', days)
}

// Seconds as "2 h 15 min" in the reader's language
export function formatDuration(seconds, locale) {
  const minutes = Math.round(seconds / 60)
  const unit = (value, name) =>
    new Intl.NumberFormat(locale, {
      style: 'unit',
      unit: name,
      unitDisplay: 'short',
    }).format(value)
  if (minutes < 60) return unit(minutes, 'minute')
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest
    ? `${unit(hours, 'hour')} ${unit(rest, 'minute')}`
    : unit(hours, 'hour')
}

// The total of every section over all users
export function activityTotals(users) {
  const totals = Object.fromEntries(ACTIVITY_SECTIONS.map(s => [s, 0]))
  for (const user of Object.values(users ?? {})) {
    for (const [section, seconds] of Object.entries(user.sections ?? {})) {
      if (section in totals) totals[section] += seconds
    }
  }
  return totals
}

function sum(sections) {
  return Object.values(sections ?? {}).reduce((a, b) => a + b, 0)
}

class GrampsjsActivity extends GrampsjsAppStateMixin(LitElement) {
  static get styles() {
    return [
      sharedStyles,
      css`
        md-chip-set {
          margin-bottom: 16px;
        }

        .bars {
          display: grid;
          grid-template-columns: max-content 1fr max-content;
          gap: 6px 12px;
          align-items: center;
          max-width: 640px;
          margin-bottom: 24px;
        }

        .bar {
          height: 12px;
          border-radius: 6px;
          background: var(--md-sys-color-primary);
          min-width: 2px;
        }

        .value {
          font-size: 14px;
          color: var(--grampsjs-text-secondary-color);
          white-space: nowrap;
        }

        .table-wrap {
          overflow-x: auto;
        }

        table {
          border-collapse: collapse;
          font-size: 14px;
        }

        th,
        td {
          text-align: left;
          padding: 8px 12px;
          border-bottom: 1px solid var(--grampsjs-color-shade-230, #e0e0e0);
          white-space: nowrap;
        }

        th {
          font-weight: 500;
          color: var(--grampsjs-text-secondary-color);
        }

        td.num,
        th.num {
          text-align: right;
        }

        .muted {
          color: var(--grampsjs-text-secondary-color);
        }
      `,
    ]
  }

  static get properties() {
    return {
      // the accounts of the tree, [{name, full_name, user_id}, ...]
      users: {type: Array},
      _days: {type: Number},
      _data: {type: Object},
      _error: {type: String},
    }
  }

  constructor() {
    super()
    this.users = []
    this._days = 30
    this._data = null
    this._error = ''
  }

  firstUpdated() {
    this._load()
  }

  async _load() {
    this._error = ''
    try {
      this._data = await fetchActivity(this.appState, this._days)
    } catch (err) {
      this._error = err.message
    }
  }

  get _locale() {
    return intlLocale(this.appState?.i18n?.lang || 'en')
  }

  render() {
    return html`
      <md-chip-set>
        ${ACTIVITY_PERIODS.map(
          days => html`
            <md-filter-chip
              label="${periodLabel(days, (...args) => this._(...args))}"
              ?selected="${days === this._days}"
              @click="${() => this._selectDays(days)}"
            ></md-filter-chip>
          `
        )}
      </md-chip-set>
      ${this._error ? html`<p>${this._error}</p>` : this._renderData()}
    `
  }

  _selectDays(days) {
    this._days = days
    this._data = null
    this._load()
  }

  _renderData() {
    if (!this._data) {
      return html`<p class="muted">${this._('Loading items...')}</p>`
    }
    const users = this._data.users ?? {}
    const totals = activityTotals(users)
    const total = sum(totals)
    if (total === 0 && Object.keys(users).length === 0) {
      return html`<p class="muted">${this._('No visits yet')}</p>`
    }
    return html`
      ${this._renderBars(totals, total)} ${this._renderTable(users)}
    `
  }

  _renderBars(totals, total) {
    const max = Math.max(...Object.values(totals), 1)
    return html`
      <div class="bars">
        ${ACTIVITY_SECTIONS.filter(s => totals[s] > 0).map(
          section => html`
            <span>${this._(ACTIVITY_SECTION_LABELS[section])}</span>
            <div
              class="bar"
              style="width: ${(100 * totals[section]) / max}%"
            ></div>
            <span class="value"
              >${formatDuration(totals[section], this._locale)} ·
              ${Math.round((100 * totals[section]) / total)}%</span
            >
          `
        )}
      </div>
    `
  }

  _renderTable(users) {
    const sections = ACTIVITY_SECTIONS.filter(section =>
      Object.values(users).some(user => user.sections?.[section])
    )
    const rows = this.users
      .filter(user => user.user_id)
      .map(user => ({user, activity: users[user.user_id] ?? {}}))
      .sort(
        (a, b) =>
          sum(b.activity.sections) - sum(a.activity.sections) ||
          (b.activity.lastSeen ?? 0) - (a.activity.lastSeen ?? 0)
      )
    const dateFormat = new Intl.DateTimeFormat(this._locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
    return html`
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${this._('Activity: user')}</th>
              <th>${this._('Last visit')}</th>
              <th class="num">${this._('Activity: days')}</th>
              <th class="num">${this._('Activity: total')}</th>
              ${sections.map(
                s => html`<th class="num">
                  ${this._(ACTIVITY_SECTION_LABELS[s])}
                </th>`
              )}
            </tr>
          </thead>
          <tbody>
            ${rows.map(
              ({user, activity}) => html`
                <tr>
                  <td>${user.full_name || user.name}</td>
                  <td class="${activity.lastSeen ? '' : 'muted'}">
                    ${activity.lastSeen
                      ? dateFormat.format(new Date(activity.lastSeen * 1000))
                      : this._('Activity: never')}
                  </td>
                  <td class="num">${activity.days || 0}</td>
                  <td class="num">
                    ${formatDuration(sum(activity.sections), this._locale)}
                  </td>
                  ${sections.map(
                    s => html`<td class="num">
                      ${activity.sections?.[s]
                        ? formatDuration(activity.sections[s], this._locale)
                        : html`<span class="muted">–</span>`}
                    </td>`
                  )}
                </tr>
              `
            )}
          </tbody>
        </table>
      </div>
    `
  }
}

window.customElements.define('grampsjs-activity', GrampsjsActivity)
