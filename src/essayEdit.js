// Edits of an essay's Markdown made by the buttons of its editor. Each takes
// the text and the selection, {start, end}, and returns {text, start, end}:
// the new text and the selection after the edit.

// The selection wrapped in `before` and `after`, e.g. ** for bold; without
// a selection the placeholder is inserted and selected
export function wrapSelection(text, {start, end}, before, after, placeholder) {
  const selected = text.slice(start, end) || placeholder
  return {
    text: text.slice(0, start) + before + selected + after + text.slice(end),
    start: start + before.length,
    end: start + before.length + selected.length,
  }
}

// `block` on lines of its own with an empty line before and after it,
// replacing the selection; `select` is the part of the block selected
// afterwards, by default nothing, with the cursor after the block
export function insertBlock(text, {start, end}, block, select = '') {
  const head = text.slice(0, start).replace(/[ \t]*$/, '')
  const tail = text.slice(end).replace(/^[ \t]*/, '')
  let gapBefore = ''
  if (head) {
    gapBefore = head.endsWith('\n\n') ? '' : head.endsWith('\n') ? '\n' : '\n\n'
  }
  let gapAfter = '\n\n'
  if (tail.startsWith('\n\n')) {
    gapAfter = ''
  } else if (tail.startsWith('\n')) {
    gapAfter = '\n'
  }
  const blockStart = head.length + gapBefore.length
  const index = select ? block.indexOf(select) : -1
  const cursor = blockStart + block.length + (tail ? 0 : gapAfter.length)
  return {
    text: head + gapBefore + block + gapAfter + tail,
    start: index >= 0 ? blockStart + index : cursor,
    end: index >= 0 ? blockStart + index + select.length : cursor,
  }
}

// `inline` in place of the selection, with the cursor after it
export function insertInline(text, {start, end}, inline) {
  return {
    text: text.slice(0, start) + inline + text.slice(end),
    start: start + inline.length,
    end: start + inline.length,
  }
}

// The selection as a heading of the given level, the line it is on
export function makeHeading(
  text,
  {start, end},
  level,
  placeholder = 'Section'
) {
  const lineStart = text.lastIndexOf('\n', start - 1) + 1
  const lineEndIndex = text.indexOf('\n', end)
  const lineEnd = lineEndIndex < 0 ? text.length : lineEndIndex
  const line = text.slice(lineStart, lineEnd).replace(/^#+\s*/, '')
  const prefix = `${'#'.repeat(level)} `
  if (!line) {
    return insertBlock(
      text,
      {start, end},
      `${prefix}${placeholder}`,
      placeholder
    )
  }
  const newText = text.slice(0, lineStart) + prefix + line + text.slice(lineEnd)
  const cursor = lineStart + prefix.length + line.length
  return {text: newText, start: cursor, end: cursor}
}

// characters that would end a caption or a reference's text early
const cleanLabel = label =>
  String(label ?? '')
    .replace(/[[\]|\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// The image of a media object with its caption
export function imageMarkup(grampsId, caption = '') {
  return `![${cleanLabel(caption)}](media:${grampsId})`
}

// A reference to an object; without a label it shows the object's name
export function referenceMarkup(type, grampsId, label = '') {
  const text = cleanLabel(label)
  return text ? `[[${type}:${grampsId}|${text}]]` : `[[${type}:${grampsId}]]`
}

// the blocks the toolbar inserts
// a callout of the kind with a bold title and a text
export const callout = (kind, title, text) =>
  `> [!${kind}] **${title}** ${text}`

// a table of three columns with an empty row
export const tableTemplate = columns =>
  `| ${columns.join(' | ')} |\n|---|---|---|\n| | | |`
