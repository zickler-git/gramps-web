import {describe, it, expect} from 'vitest'
import {
  dashboardContact,
  dashboardContactTexts,
} from '../../src/dashboardContact.js'
import {frontendLanguages} from '../../src/strings.js'

describe('dashboard contact', () => {
  it('takes the name and e-mail from the frontend config', () => {
    expect(
      dashboardContact({contact: {name: ' Admin ', email: 'a@example.org '}})
    ).toEqual({name: 'Admin', email: 'a@example.org'})
    expect(dashboardContact({contact: {email: 'a@example.org'}})).toEqual({
      name: '',
      email: 'a@example.org',
    })
  })

  it('is left out without a valid e-mail', () => {
    expect(dashboardContact({})).toBeNull()
    expect(dashboardContact(undefined)).toBeNull()
    expect(dashboardContact({contact: {name: 'Admin'}})).toBeNull()
    expect(dashboardContact({contact: {email: 'not an address'}})).toBeNull()
  })

  it('has texts for every language of the interface', () => {
    const english = dashboardContactTexts('en')
    for (const lang of frontendLanguages) {
      const texts = dashboardContactTexts(lang)
      expect(texts.title, lang).toBeTruthy()
      if (!lang.startsWith('en')) {
        expect(texts.text, lang).not.toBe(english.text)
      }
    }
    expect(dashboardContactTexts('uk').title).toBe('Потрібна допомога?')
    expect(dashboardContactTexts('de_AT').title).toBe('Brauchen Sie Hilfe?')
    expect(dashboardContactTexts('xx').title).toBe('Need help?')
  })
})
