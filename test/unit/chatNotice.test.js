import {describe, it, expect} from 'vitest'
import {chatNotice, modelDisplayName} from '../../src/chatNotice.js'
import {frontendLanguages} from '../../src/strings.js'

describe('model display name', () => {
  it('names Claude models', () => {
    expect(modelDisplayName('anthropic:claude-sonnet-5-5')).toBe(
      'Claude Sonnet 5.5'
    )
    expect(modelDisplayName('claude-opus-4-8')).toBe('Claude Opus 4.8')
    expect(modelDisplayName('anthropic:claude-haiku-4-5-20251001')).toBe(
      'Claude Haiku 4.5'
    )
  })

  it('shows other models as set, without a provider prefix', () => {
    expect(modelDisplayName('openai:gpt-4o')).toBe('gpt-4o')
    expect(modelDisplayName('qwen2.5:7b')).toBe('qwen2.5:7b')
    expect(modelDisplayName('')).toBe('')
    expect(modelDisplayName(undefined)).toBe('')
  })
})

describe('chat notice', () => {
  const model = 'anthropic:claude-sonnet-5-5'

  it('is in Ukrainian, Russian and English', () => {
    expect(chatNotice('uk', model)).toMatch(
      /^Модель: Claude Sonnet 5\.5\. Асистент бачить лише/
    )
    expect(chatNotice('ru', model)).toMatch(
      /^Модель: Claude Sonnet 5\.5\. Ассистент видит только/
    )
    expect(chatNotice('en', model)).toMatch(
      /^Model: Claude Sonnet 5\.5\. The assistant sees only/
    )
  })

  it('takes regional variants and falls back to English', () => {
    expect(chatNotice('ru_RU', model)).toMatch(/^Модель/)
    expect(chatNotice('en-GB', model)).toMatch(/^Model/)
    expect(chatNotice('de', model)).toMatch(/^Model/)
    expect(chatNotice(undefined, model)).toMatch(/^Model/)
  })

  it('says it has no internet access', () => {
    expect(chatNotice('uk', model)).toContain('інтернету')
    expect(chatNotice('ru', model)).toContain('интернету')
    expect(chatNotice('en', model)).toContain('internet')
  })

  it('leaves out the model when none is set', () => {
    expect(chatNotice('uk', '')).toMatch(/^Асистент/)
  })
})

describe('chat notice languages', () => {
  it('has a text for every language of the interface', () => {
    for (const lang of frontendLanguages) {
      const notice = chatNotice(lang, 'anthropic:claude-sonnet-5-5')
      expect(notice, lang).toContain('Claude Sonnet 5.5')
      if (!lang.startsWith('en')) {
        expect(notice, lang).not.toBe(
          chatNotice('en', 'anthropic:claude-sonnet-5-5')
        )
      }
    }
  })

  it('uses regional variants where they differ', () => {
    expect(chatNotice('pt_BR', '')).toContain('registros')
    expect(chatNotice('pt_PT', '')).toContain('registos')
    expect(chatNotice('zh_TW', '')).toContain('網際網路')
    expect(chatNotice('zh_HK', '')).toContain('網際網路')
    expect(chatNotice('zh_CN', '')).toContain('互联网')
    expect(chatNotice('de_AT', '')).toMatch(/^Der Assistent/)
  })
})
