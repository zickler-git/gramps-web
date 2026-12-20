import {describe, it, expect} from 'vitest'
import {
  siteGuideLanguage,
  fillSiteGuide,
  loadSiteGuide,
} from '../../src/views/GrampsjsViewSiteGuide.js'

const LANGS = ['uk', 'ru', 'en', 'de', 'pl', 'he']

describe('site guide', () => {
  it('is shown in the reader language, else in English', () => {
    expect(siteGuideLanguage('uk')).toBe('uk')
    expect(siteGuideLanguage('de-AT')).toBe('de')
    expect(siteGuideLanguage('fr')).toBe('en')
    expect(siteGuideLanguage(undefined)).toBe('en')
  })

  it('names the administrator from the contact', () => {
    const text = 'A: {{admin}}. C: {{contact}}.'
    expect(
      fillSiteGuide(text, 'en', {name: 'Ann', email: 'ann@example.org'})
    ).toBe('A: Ann. C: Ann, [ann@example.org](mailto:ann@example.org).')
    expect(fillSiteGuide(text, 'uk', {})).toBe(
      'A: адміністратор сайту. C: адміністратор сайту.'
    )
  })

  it.each(LANGS)('has the eight sections in %s', async lang => {
    const {markdown} = await loadSiteGuide(lang)
    const sections = markdown.match(/^## \d\. /gm) ?? []
    expect(sections).toHaveLength(8)
    expect(markdown).toContain('{{admin}}')
    expect(markdown).toContain('{{contact}}')
    expect(markdown).toContain('`[[person:I0042]]`')
  })
})
