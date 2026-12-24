// Layout of the home page (dashboard) sections: which column each section is
// in, in which order, and which sections are hidden. The layout is shared by
// everyone using the tree and is stored in the tree config.

export const TREE_CONFIG_DASHBOARD_LAYOUT = 'frontend.dashboardLayout'

export const DASHBOARD_COLUMNS = ['first', 'second', 'third']

// section ids in their default column and order
export const DEFAULT_DASHBOARD_LAYOUT = Object.freeze({
  columns: Object.freeze({
    first: Object.freeze([
      'getStarted',
      'homePerson',
      'quickStart',
      'anniversaries',
    ]),
    second: Object.freeze(['latestUpdates', 'recentlyChanged']),
    third: Object.freeze(['contact', 'recentBlog', 'statistics', 'plugins']),
  }),
  hidden: Object.freeze([]),
})

export const DASHBOARD_SECTIONS = DASHBOARD_COLUMNS.flatMap(
  column => DEFAULT_DASHBOARD_LAYOUT.columns[column]
)

function defaultColumnOf(id) {
  return DASHBOARD_COLUMNS.find(column =>
    DEFAULT_DASHBOARD_LAYOUT.columns[column].includes(id)
  )
}

function copyLayout(layout) {
  return {
    columns: Object.fromEntries(
      DASHBOARD_COLUMNS.map(column => [column, [...layout.columns[column]]])
    ),
    hidden: [...layout.hidden],
  }
}

// A complete, valid layout from whatever was stored: unknown ids and
// duplicates are dropped, and sections the stored layout does not mention
// (e.g. ones added in a later version) go to the end of their default column.
export function normalizeDashboardLayout(stored) {
  const columns = Object.fromEntries(DASHBOARD_COLUMNS.map(c => [c, []]))
  const seen = new Set()
  const storedColumns =
    stored && typeof stored === 'object' && stored.columns ? stored.columns : {}
  for (const column of DASHBOARD_COLUMNS) {
    const ids = Array.isArray(storedColumns[column])
      ? storedColumns[column]
      : []
    for (const id of ids) {
      if (DASHBOARD_SECTIONS.includes(id) && !seen.has(id)) {
        columns[column].push(id)
        seen.add(id)
      }
    }
  }
  for (const id of DASHBOARD_SECTIONS) {
    if (!seen.has(id)) {
      columns[defaultColumnOf(id)].push(id)
    }
  }
  const hidden = Array.isArray(stored?.hidden)
    ? [...new Set(stored.hidden.filter(id => DASHBOARD_SECTIONS.includes(id)))]
    : []
  return {columns, hidden}
}

export function getDashboardLayout(treeConfig) {
  return normalizeDashboardLayout(treeConfig?.[TREE_CONFIG_DASHBOARD_LAYOUT])
}

export function findSection(layout, id) {
  for (const column of DASHBOARD_COLUMNS) {
    const index = layout.columns[column].indexOf(id)
    if (index !== -1) {
      return {column, index}
    }
  }
  return null
}

// Move a section up (-1) or down (+1) within its column, past the sections
// for which `isShown` is false: those are not on screen, so swapping with
// them would look like nothing happened
export function moveSectionInColumn(layout, id, step, isShown = () => true) {
  const position = findSection(layout, id)
  if (!position) {
    return layout
  }
  const ids = layout.columns[position.column]
  let target = position.index + step
  while (target >= 0 && target < ids.length && !isShown(ids[target])) {
    target += step
  }
  if (target < 0 || target >= ids.length) {
    return layout
  }
  const next = copyLayout(layout)
  const nextIds = next.columns[position.column]
  ;[nextIds[position.index], nextIds[target]] = [
    nextIds[target],
    nextIds[position.index],
  ]
  return next
}

// Move a section to the end of the previous (-1) or next (+1) column
export function moveSectionToColumn(layout, id, step) {
  const position = findSection(layout, id)
  if (!position) {
    return layout
  }
  const targetIndex = DASHBOARD_COLUMNS.indexOf(position.column) + step
  if (targetIndex < 0 || targetIndex >= DASHBOARD_COLUMNS.length) {
    return layout
  }
  const next = copyLayout(layout)
  next.columns[position.column].splice(position.index, 1)
  next.columns[DASHBOARD_COLUMNS[targetIndex]].push(id)
  return next
}

export function toggleSectionHidden(layout, id) {
  if (!DASHBOARD_SECTIONS.includes(id)) {
    return layout
  }
  const next = copyLayout(layout)
  next.hidden = next.hidden.includes(id)
    ? next.hidden.filter(hiddenId => hiddenId !== id)
    : [...next.hidden, id]
  return next
}

export function isDefaultDashboardLayout(layout) {
  return (
    JSON.stringify(normalizeDashboardLayout(layout)) ===
    JSON.stringify(normalizeDashboardLayout(DEFAULT_DASHBOARD_LAYOUT))
  )
}
