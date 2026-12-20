import {describe, it, expect} from 'vitest'
import {withStringFixes} from '../../src/stringFixes.js'

describe('string fixes', () => {
  it('correct the official translation for the language only', () => {
    expect(withStringFixes({Bold: 'Pogubienie'}, 'pl').Bold).toBe('Pogrubienie')
    expect(withStringFixes({Bold: 'Fett'}, 'de').Bold).toBe('Fett')
  })
})
