// The notice under the prompt of the AI assistant: which model answers, what
// it sees and that it has no internet access. The model comes from the
// frontend config (`chatModel` in config.js, written by the server from its
// LLM_MODEL setting); the texts are kept here, in the languages of the site's
// users, as they are not part of Gramps Web's translations.

const NOTICES = {
  en: {
    model: 'Model: {model}.',
    text: "The assistant sees only the family tree and the documents on this site. General background (history, archives, the languages of old records) comes from the model's own knowledge and is marked separately. It has no internet access.",
  },
  uk: {
    model: 'Модель: {model}.',
    text: 'Асистент бачить лише родинне дерево та документи цього сайту. Загальну довідку (історія, архіви, мови старих документів) він дає з власних знань моделі й позначає її окремо. Доступу до інтернету в нього немає.',
  },
  ru: {
    model: 'Модель: {model}.',
    text: 'Ассистент видит только семейное древо и документы этого сайта. Общую справку (история, архивы, языки старых документов) он даёт из собственных знаний модели и отмечает её отдельно. Доступа к интернету у него нет.',
  },
}

// The name to show for a model setting such as "anthropic:claude-sonnet-5-5"
// ("Claude Sonnet 5.5"); other models are shown as set, without a provider prefix
export function modelDisplayName(model) {
  const name = String(model ?? '')
    .trim()
    .replace(/^[a-z][a-z-]*:/, '')
  if (!/^claude-/.test(name)) {
    return name
  }
  const parts = name.split('-').filter(part => !/^\d{8}$/.test(part))
  const words = parts.filter(part => !/^\d+$/.test(part))
  const version = parts.filter(part => /^\d+$/.test(part)).join('.')
  return [
    ...words.map(word => word.charAt(0).toUpperCase() + word.slice(1)),
    version,
  ]
    .filter(Boolean)
    .join(' ')
}

// The notice in the given language ("uk", "ru_RU", "en-GB" …), English for
// others; without a model, it leaves the model out
export function chatNotice(lang, model) {
  const code = String(lang ?? '')
    .toLowerCase()
    .split(/[-_]/)[0]
  const notice = NOTICES[code] ?? NOTICES.en
  const name = modelDisplayName(model)
  return [name ? notice.model.replace('{model}', name) : '', notice.text]
    .filter(Boolean)
    .join(' ')
}
