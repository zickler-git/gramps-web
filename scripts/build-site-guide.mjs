// Turns the texts of the "Site Instruction" page, src/siteGuide/<lang>.md,
// into the modules the page loads, src/siteGuide/<lang>.js. Run after
// editing a text: node scripts/build-site-guide.mjs
import {readdirSync, readFileSync, writeFileSync} from 'node:fs'

const dir = new URL('../src/siteGuide/', import.meta.url)
for (const file of readdirSync(dir).filter(name => name.endsWith('.md'))) {
  const markdown = readFileSync(new URL(file, dir), 'utf8').replace(
    /\r\n/g,
    '\n'
  )
  const escaped = markdown
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$\{/g, '\\${')
  const lang = file.replace(/\.md$/, '')
  writeFileSync(
    new URL(`${lang}.js`, dir),
    `// Generated from ${file} by scripts/build-site-guide.mjs; edit that file.\nexport default \`${escaped}\`\n`
  )
}
