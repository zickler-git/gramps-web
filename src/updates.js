// The site's updates: short entries on what is new (essays, documents,
// changes of the site), kept by the family's service (translateUrl/updates).
// Everyone signed in reads them, editors write them.

// how many of the latest entries the home page shows
export const LATEST_UPDATE_COUNT = 3

export const UPDATE_TITLE_MAX = 200
export const UPDATE_TEXT_MAX = 2000

// fired on the window with {updates} when the entries have changed
export const UPDATES_CHANGED = 'updates:changed'

export function updatesAvailable(appState) {
  return !!appState?.frontendConfig?.translateUrl
}

export function canEditUpdates(appState) {
  return updatesAvailable(appState) && !!appState?.permissions?.canEdit
}

// A link as it is stored: a page of this site by its path, so it works
// under any address of the site, others as they are. '' if there is none,
// null if it is no link.
export function normalizeUpdateLink(link, origin = window.location.origin) {
  const value = String(link ?? '').trim()
  if (!value) return ''
  if (/\s/.test(value)) return null
  if (value.startsWith('/')) return /^\/[/\\]/.test(value) ? null : value
  if (!/^https?:\/\//i.test(value)) return null
  try {
    const url = new URL(value)
    return url.origin === origin
      ? `${url.pathname}${url.search}${url.hash}`
      : url.href
  } catch {
    return null
  }
}

// Links in a text are written as [label](address)
const TEXT_LINK = /\[([^\][\n]+)\]\(([^()\s]+)\)/g

// The text with the addresses of its links replaced by numbers, and the
// addresses, so a translation can't change them
export function splitTextLinks(text) {
  const links = []
  const numbered = String(text ?? '').replace(
    TEXT_LINK,
    (match, label, address) => {
      const link = normalizeUpdateLink(address)
      if (!link) return match
      links.push(link)
      return `[${label}](${links.length})`
    }
  )
  return {text: numbered, links}
}

// The parts of a numbered text as strings and {label, link}, or null if it
// has not each of the links once, as in a translation that lost one
export function textLinkParts(numbered, links) {
  const parts = []
  const seen = new Set()
  let end = 0
  for (const match of numbered.matchAll(/\[([^\][\n]+)\]\((\d+)\)/g)) {
    const link = links[Number(match[2]) - 1]
    if (!link || seen.has(match[2])) return null
    seen.add(match[2])
    parts.push(numbered.slice(end, match.index), {label: match[1], link})
    end = match.index + match[0].length
  }
  parts.push(numbered.slice(end))
  return seen.size === links.length ? parts : null
}

// The text as it is stored, with links to pages of this site by their path
export function normalizeTextLinks(text, origin = window.location.origin) {
  return String(text ?? '').replace(
    TEXT_LINK,
    (match, label, address) =>
      `[${label}](${normalizeUpdateLink(address, origin) || address})`
  )
}

// Today's date where the user is, as YYYY-MM-DD
export function today(date = new Date()) {
  const pad = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}`
}

export function formatUpdateDate(date, locale) {
  const value = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(value.getTime())) return date
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(value)
}

// The date in numbers, with the abbreviated "year" where it is customary
export function formatShortDate(date, locale) {
  const value = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(value.getTime())) return date
  const text = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(value)
  const suffix = {uk: 'р.', ru: 'г.'}[String(locale).split(/[-_]/)[0]]
  return suffix ? `${text}\u00a0${suffix}` : text
}

async function request(appState, method, id = '', body = undefined) {
  const base = appState.frontendConfig.translateUrl.replace(/\/$/, '')
  const token = await appState.refreshTokenIfNeeded()
  const resp = await fetch(`${base}/updates${id ? `/${id}` : ''}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? {'Content-Type': 'application/json'} : {}),
    },
    ...(body ? {body: JSON.stringify(body)} : {}),
  })
  const result = await resp.json().catch(() => ({}))
  if (!resp.ok) {
    throw new Error(result.error || resp.statusText)
  }
  return result.updates ?? []
}

export function fetchUpdates(appState) {
  return request(appState, 'GET')
}

function announce(updates) {
  window.dispatchEvent(new CustomEvent(UPDATES_CHANGED, {detail: {updates}}))
  return updates
}

// Adds an entry {date, title, text, link}, or changes it if it has an id
export async function saveUpdate(appState, {id = '', ...entry}) {
  return announce(await request(appState, id ? 'PUT' : 'POST', id, entry))
}

export async function deleteUpdate(appState, id) {
  return announce(await request(appState, 'DELETE', id))
}
