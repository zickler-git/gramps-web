import {describe, it, expect, vi, afterEach} from 'vitest'
import {
  fetchMachineTranslation,
  needsMachineTranslation,
  readerTranslationTexts,
} from '../../src/readerTranslation.js'
import {frontendLanguages} from '../../src/strings.js'

const versions = [
  {lang: 'uk', title: 'Назва', markdown: 'Текст', original: true},
  {lang: 'en', title: 'Title', markdown: 'Text', original: false},
]

describe('reader translations', () => {
  it('are offered only without a version in the reader language', () => {
    expect(needsMachineTranslation(versions, 'de')).toBe(true)
    expect(needsMachineTranslation(versions, 'en')).toBe(false)
    expect(needsMachineTranslation(versions, 'en_GB')).toBe(false)
    expect(needsMachineTranslation(versions, 'uk')).toBe(false)
    expect(needsMachineTranslation(versions, '')).toBe(false)
    expect(
      needsMachineTranslation(
        [{lang: 'uk', markdown: ' ', original: true}],
        'de'
      )
    ).toBe(false)
  })

  it('have texts in every language of the interface', () => {
    const english = readerTranslationTexts('en')
    for (const lang of frontendLanguages) {
      const texts = readerTranslationTexts(lang)
      expect(Object.values(texts).every(Boolean), lang).toBe(true)
      if (!lang.startsWith('en')) {
        expect(texts.notice, lang).not.toBe(english.notice)
      }
    }
    expect(readerTranslationTexts('pt_BR').translating).toBe('Traduzindo…')
    expect(readerTranslationTexts('xx')).toBe(english)
  })
})

describe('fetching a machine translation', () => {
  const appState = {
    frontendConfig: {translateUrl: 'http://t.test/translate'},
    refreshTokenIfNeeded: async () => 'token',
  }

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('asks the service for the post in the language', async () => {
    const fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({title: 'Titel', markdown: 'Text'}),
    }))
    vi.stubGlobal('fetch', fetch)
    const result = await fetchMachineTranslation(appState, 'S0009', 'de', {
      targetName: 'German',
    })
    expect(result).toEqual({
      lang: 'de',
      title: 'Titel',
      markdown: 'Text',
      original: false,
      machine: true,
    })
    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe('http://t.test/translate/post')
    expect(options.headers.Authorization).toBe('Bearer token')
    expect(JSON.parse(options.body)).toMatchObject({
      grampsId: 'S0009',
      target: 'de',
      targetName: 'German',
    })
  })

  it('keeps a reviewed translation the post already has', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({title: 'T', markdown: 'M', machine: false}),
      }))
    )
    const result = await fetchMachineTranslation(appState, 'S0009', 'de')
    expect(result.machine).toBe(false)
  })

  it('throws the service error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: false,
        status: 429,
        json: async () => ({error: 'Daily translation limit reached'}),
      }))
    )
    await expect(
      fetchMachineTranslation(appState, 'S0009', 'de')
    ).rejects.toThrow('Daily translation limit reached')
  })

  it('does nothing without a translation service', async () => {
    expect(
      await fetchMachineTranslation({frontendConfig: {}}, 'S0009', 'de')
    ).toBeNull()
  })
})
