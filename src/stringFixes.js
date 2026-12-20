// Corrections to the official Gramps translations, applied over the strings
// from the server: {lang: {original: corrected translation}}
export const STRING_FIXES = {
  pl: {
    Bold: 'Pogrubienie',
  },
}

// The strings with the corrections for the language applied
export function withStringFixes(strings, lang) {
  const base = String(lang ?? '').split(/[-_]/)[0]
  return Object.assign(strings, STRING_FIXES[base] ?? {})
}
