import {describe, it, expect} from 'vitest'
import {
  DEFAULT_DASHBOARD_LAYOUT,
  TREE_CONFIG_DASHBOARD_LAYOUT,
  getDashboardLayout,
  isDefaultDashboardLayout,
  moveSectionInColumn,
  moveSectionToColumn,
  normalizeDashboardLayout,
  toggleSectionHidden,
} from '../../src/dashboardLayout.js'

const defaults = normalizeDashboardLayout(DEFAULT_DASHBOARD_LAYOUT)

describe('normalizeDashboardLayout', () => {
  it('returns the default layout for nothing stored', () => {
    expect(normalizeDashboardLayout(undefined)).toEqual(defaults)
    expect(normalizeDashboardLayout('garbage')).toEqual(defaults)
    expect(getDashboardLayout({})).toEqual(defaults)
  })

  it('keeps a stored order and appends sections it does not mention', () => {
    const layout = normalizeDashboardLayout({
      columns: {first: ['statistics', 'homePerson'], second: [], third: []},
      hidden: ['anniversaries'],
    })
    expect(layout.columns.first).toEqual([
      'statistics',
      'homePerson',
      'getStarted',
      'quickStart',
      'anniversaries',
    ])
    expect(layout.columns.second).toEqual(['latestUpdates', 'recentlyChanged'])
    expect(layout.columns.third).toEqual(['contact', 'recentBlog', 'plugins'])
    expect(layout.hidden).toEqual(['anniversaries'])
  })

  it('drops unknown ids and duplicates', () => {
    const layout = normalizeDashboardLayout({
      columns: {first: ['nope', 'homePerson'], second: ['homePerson']},
      hidden: ['nope', 'statistics', 'statistics'],
    })
    expect(layout.columns.first).not.toContain('nope')
    expect(layout.columns.second).not.toContain('homePerson')
    expect(layout.hidden).toEqual(['statistics'])
  })

  it('reads the layout from the tree config key', () => {
    const layout = getDashboardLayout({
      [TREE_CONFIG_DASHBOARD_LAYOUT]: {
        columns: {first: [], second: ['homePerson'], third: []},
      },
    })
    expect(layout.columns.second[0]).toBe('homePerson')
  })
})

describe('layout edits', () => {
  it('moves a section within its column and stops at the ends', () => {
    const down = moveSectionInColumn(defaults, 'getStarted', 1)
    expect(down.columns.first.slice(0, 2)).toEqual(['homePerson', 'getStarted'])
    expect(moveSectionInColumn(defaults, 'getStarted', -1)).toBe(defaults)
    // the input is not changed
    expect(defaults.columns.first[0]).toBe('getStarted')
  })

  it('moves past sections that are not shown', () => {
    const isShown = id => !['homePerson', 'quickStart'].includes(id)
    const down = moveSectionInColumn(defaults, 'getStarted', 1, isShown)
    expect(down.columns.first).toEqual([
      'anniversaries',
      'homePerson',
      'quickStart',
      'getStarted',
    ])
    const up = moveSectionInColumn(defaults, 'anniversaries', -1, isShown)
    expect(up.columns.first[0]).toBe('anniversaries')
    // nothing shown below the last shown section: no change
    const last = moveSectionInColumn(
      defaults,
      'anniversaries',
      1,
      id => id !== 'nothing'
    )
    expect(last).toBe(defaults)
  })

  it('moves a section to the next or previous column', () => {
    const moved = moveSectionToColumn(defaults, 'statistics', -1)
    expect(moved.columns.third).not.toContain('statistics')
    expect(moved.columns.second.at(-1)).toBe('statistics')
    expect(moveSectionToColumn(defaults, 'homePerson', -1)).toBe(defaults)
  })

  it('toggles hidden sections', () => {
    const hidden = toggleSectionHidden(defaults, 'statistics')
    expect(hidden.hidden).toEqual(['statistics'])
    expect(toggleSectionHidden(hidden, 'statistics').hidden).toEqual([])
  })

  it('recognizes the default layout', () => {
    expect(isDefaultDashboardLayout(defaults)).toBe(true)
    expect(
      isDefaultDashboardLayout(toggleSectionHidden(defaults, 'statistics'))
    ).toBe(false)
  })
})
