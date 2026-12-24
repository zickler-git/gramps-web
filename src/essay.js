/*
Blog posts are essays written in Markdown, with a few additions:

- `![caption](media:O0017)` shows the media object with that Gramps ID and
  the caption under it; images on consecutive lines of one paragraph are
  shown side by side
- `[[person:I0042]]` links to the person, with their name from the tree;
  `[[person:I0042|great-grandfather]]` links with the given text. The other
  object types are family, event, place, source and media
- a quote starting with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or
  `[!CAUTION]` is shown as a coloured box
- the `##` and `###` headings make the table of contents
*/

import {Marked, Renderer} from 'marked'
import DOMPurify from 'dompurify'

import {openExternalLinkInNewTab} from './markdown.js'
import {blogPostNote, blogRules, sortBlogPosts} from './blog.js'
import {localizePlaceText, localizedPlaceName} from './placeNames.js'
import {readerProfile} from './personName.js'

// the object types a reference can link to, with their API endpoints
export const ESSAY_OBJECT_TYPES = {
  person: 'people',
  family: 'families',
  event: 'events',
  place: 'places',
  source: 'sources',
  media: 'media',
}

const REF_PATTERN =
  /^\[\[(person|family|event|place|source|media):([\w-]+)(?:\|([^\]\n]+))?\]\]/

const MEDIA_HREF = /^media:([\w-]+)$/

// the marker of a callout at the start of a quote's rendered HTML
const CALLOUT_HTML =
  /^<p>\[!(note|tip|important|warning|caution)\][ \t]*(?:<br>)?\s*/i
// callout markers anywhere in plain text
const CALLOUT_TEXT = /\[!(?:note|tip|important|warning|caution)\]\s*/gi

// marked inline extension turning [[type:ID|text]] into a reference token
const refExtension = {
  name: 'essayRef',
  level: 'inline',
  start: src => src.indexOf('[['),
  tokenizer(src) {
    const match = REF_PATTERN.exec(src)
    if (!match) {
      return undefined
    }
    return {
      type: 'essayRef',
      raw: match[0],
      objectType: match[1],
      grampsId: match[2],
      text: match[3]?.trim() ?? '',
    }
  },
}

// The objects an essay refers to, as {type: [Gramps IDs]}, the media both
// from images and references
export function essayReferences(markdown) {
  const refs = {}
  const add = (type, id) => {
    refs[type] = refs[type] ?? []
    if (!refs[type].includes(id)) {
      refs[type].push(id)
    }
  }
  const lexer = new Marked({extensions: [refExtension]})
  lexer.walkTokens(lexer.lexer(markdown ?? ''), token => {
    if (token.type === 'essayRef') {
      add(token.objectType, token.grampsId)
    } else if (token.type === 'image') {
      const match = MEDIA_HREF.exec(token.href)
      if (match) {
        add('media', match[1])
      }
    }
  })
  return refs
}

// The text a reference shows: the given text, else the object's label, else
// its Gramps ID
function refLabel(token, objects) {
  return (
    token.text ||
    objects?.[`${token.objectType}:${token.grampsId}`]?.label ||
    token.grampsId
  )
}

const escapeHtml = text =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

// The id of the section that a link to the essay names, such as the part
// after # in /blog/B1#name, in the version with the contents `toc`. Links
// are made with the original's headings; a translation has the same ones in
// its language, so the section is found by its place there. '' if none.
export function sectionId(name, toc, originalToc = toc) {
  if (!name) {
    return ''
  }
  if (toc.some(entry => entry.id === name)) {
    return name
  }
  const index = originalToc.findIndex(entry => entry.id === name)
  return index !== -1 && toc.length === originalToc.length ? toc[index].id : ''
}

// An id for a heading from its text, unique among `used`
export function headingSlug(text, used = new Set()) {
  const base =
    text
      .toLowerCase()
      .replace(/<[^>]*>/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  let slug = base
  for (let i = 2; used.has(slug); i += 1) {
    slug = `${base}-${i}`
  }
  used.add(slug)
  return slug
}

const isImageOnly = tokens =>
  tokens.some(t => t.type === 'image') &&
  tokens.every(
    t => t.type === 'image' || t.type === 'br' || /^\s*$/.test(t.raw ?? '')
  )

const PURIFY_CONFIG = {
  ALLOWED_TAGS: [
    'p',
    'br',
    'hr',
    'strong',
    'em',
    'del',
    'b',
    'i',
    'ul',
    'ol',
    'li',
    'blockquote',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'code',
    'pre',
    'a',
    'span',
    'div',
    'figure',
    'figcaption',
    'table',
    'thead',
    'tbody',
    'tr',
    'th',
    'td',
    'grampsjs-img',
  ],
  ALLOWED_ATTR: [
    'href',
    'id',
    'class',
    'align',
    'handle',
    'size',
    'mime',
    'checksum',
  ],
  CUSTOM_ELEMENT_HANDLING: {
    tagNameCheck: /^grampsjs-img$/,
    attributeNameCheck: /^(handle|size|mime|checksum)$/,
    allowCustomizedBuiltInElements: false,
  },
}

// own instance, so the hook applies to essays only
const purify = DOMPurify(window)
purify.addHook('afterSanitizeAttributes', openExternalLinkInNewTab)

// The essay as {html, toc}: its HTML before sanitising and the table of
// contents as [{id, text, level}]. `objects` are the referenced objects by
// "type:GrampsID", as {label, handle, mime, checksum} (see
// fetchEssayObjects).
export function essayMarkup(markdown, objects = {}) {
  const toc = []
  const slugs = new Set()
  const marked = new Marked({gfm: true, breaks: true})

  const renderImage = token => {
    const match = MEDIA_HREF.exec(token.href)
    const caption = token.text
      ? `<figcaption>${escapeHtml(token.text)}</figcaption>`
      : ''
    if (!match) {
      return `<figure class="missing"><div class="placeholder">${escapeHtml(
        token.href
      )}</div>${caption}</figure>`
    }
    const obj = objects[`media:${match[1]}`]
    if (!obj?.handle) {
      return `<figure class="missing"><div class="placeholder">${escapeHtml(
        match[1]
      )}</div>${caption}</figure>`
    }
    return `<figure><a href="/media/${escapeHtml(
      match[1]
    )}"><grampsjs-img handle="${escapeHtml(
      obj.handle
    )}" size="1000" mime="${escapeHtml(obj.mime ?? '')}" checksum="${escapeHtml(
      obj.checksum ?? ''
    )}"></grampsjs-img></a>${caption}</figure>`
  }

  marked.use({
    extensions: [
      {
        ...refExtension,
        renderer(token) {
          const label = escapeHtml(refLabel(token, objects))
          const found = objects[`${token.objectType}:${token.grampsId}`]
          if (!found) {
            return `<span class="ref missing">${label}</span>`
          }
          return `<a class="ref" href="/${token.objectType}/${escapeHtml(
            token.grampsId
          )}">${label}</a>`
        },
      },
    ],
    renderer: {
      heading({tokens, depth}) {
        const inner = this.parser.parseInline(tokens)
        const text = tokens.map(t => t.text ?? t.raw ?? '').join('')
        const id = headingSlug(text, slugs)
        if (depth === 2 || depth === 3) {
          toc.push({id, text: text.trim(), level: depth})
        }
        // the post's title is the only h1
        const level = Math.min(Math.max(depth, 2), 6)
        return `<h${level} id="${id}">${inner}</h${level}>\n`
      },
      paragraph({tokens}) {
        if (isImageOnly(tokens)) {
          const images = tokens.filter(t => t.type === 'image')
          const figures = images.map(renderImage).join('')
          return images.length > 1
            ? `<div class="gallery">${figures}</div>\n`
            : `${figures}\n`
        }
        return `<p>${this.parser.parseInline(tokens)}</p>\n`
      },
      image(token) {
        return renderImage(token)
      },
      blockquote(token) {
        const body = this.parser.parse(token.tokens)
        const match = CALLOUT_HTML.exec(body)
        if (match) {
          // the marker alone on its line leaves an empty paragraph
          const rest = body.slice(match[0].length)
          const content = rest.startsWith('</p>')
            ? rest.slice(4).trimStart()
            : `<p>${rest}`
          return `<div class="callout ${match[1].toLowerCase()}">${content}</div>\n`
        }
        return `<blockquote>${body}</blockquote>\n`
      },
      table(token) {
        // keep the default table, scrolled sideways on narrow screens
        const table = Renderer.prototype.table.call(this, token)
        return `<div class="table">${table}</div>\n`
      },
    },
  })

  return {html: marked.parse(markdown ?? ''), toc}
}

// The essay as {html, toc} with sanitised HTML, see essayMarkup
export function renderEssay(markdown, objects = {}) {
  const {html, toc} = essayMarkup(markdown, objects)
  return {html: purify.sanitize(html, PURIFY_CONFIG), toc}
}

// The essay as plain text, for previews: references become their text,
// images and headings' markup are left out
export function essayPlainText(markdown, objects = {}) {
  const parts = []
  const lexer = new Marked({extensions: [refExtension]})
  const inline = tokens => {
    for (const token of tokens ?? []) {
      if (token.type === 'essayRef') {
        parts.push(refLabel(token, objects))
      } else if (token.type === 'image') {
        // left out
      } else if (token.tokens) {
        inline(token.tokens)
      } else if (token.type === 'text' || token.type === 'codespan') {
        parts.push(token.text)
      } else if (token.type === 'br') {
        parts.push(' ')
      }
    }
  }
  const block = tokens => {
    for (const token of tokens ?? []) {
      if (token.type === 'table') {
        for (const cell of [...token.header, ...token.rows.flat()]) {
          inline(cell.tokens)
          parts.push(' ')
        }
      } else if (token.type === 'list') {
        for (const item of token.items) {
          block(item.tokens)
        }
      } else if (token.type === 'blockquote') {
        block(token.tokens)
      } else if (['paragraph', 'heading', 'text'].includes(token.type)) {
        inline(token.tokens ?? [token])
        parts.push(token.type === 'heading' ? '. ' : ' ')
      }
    }
  }
  block(lexer.lexer(markdown ?? ''))
  return parts
    .join('')
    .replace(CALLOUT_TEXT, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim()
}

// The label of an object from the API with its profile
export function objectLabel(type, obj) {
  const profile = obj?.profile ?? {}
  const personName = p => {
    const reader = readerProfile(p)
    return [reader?.name_given, reader?.name_surname].filter(Boolean).join(' ')
  }
  switch (type) {
    case 'person':
      return personName({...profile, handle: obj?.handle})
    case 'family':
      return [personName(profile.father), personName(profile.mother)]
        .filter(Boolean)
        .join(' і ')
    case 'event':
      return [profile.type, profile.date].filter(Boolean).join(' ')
    case 'place':
      return obj?.name?.value
        ? localizedPlaceName(obj)
        : localizePlaceText(profile.name)
    case 'source':
      return obj?.title || ''
    case 'media':
      return obj?.desc || ''
    default:
      return ''
  }
}

// The objects the essay refers to, by "type:GrampsID", as {label, handle,
// mime, checksum}; objects that are not found are left out
export async function fetchEssayObjects(appState, markdown) {
  const refs = essayReferences(markdown)
  const lang = appState.i18n?.lang || 'en'
  const results = await Promise.all(
    Object.entries(refs).map(async ([type, ids]) => {
      const rules = {
        function: 'or',
        rules: ids.map(id => ({name: 'HasIdOf', values: [id]})),
      }
      const keys =
        type === 'media'
          ? 'handle,gramps_id,mime,checksum,desc'
          : 'handle,gramps_id,title,name,profile'
      const data = await appState.apiGet(
        `/api/${ESSAY_OBJECT_TYPES[type]}/?rules=${encodeURIComponent(
          JSON.stringify(rules)
        )}&keys=${keys}&locale=${lang}${
          type === 'media' ? '' : '&profile=self'
        }`
      )
      return (data?.data ?? []).map(obj => [
        `${type}:${obj.gramps_id}`,
        {
          label: objectLabel(type, obj),
          handle: obj.handle,
          mime: obj.mime,
          checksum: obj.checksum,
        },
      ])
    })
  )
  return Object.fromEntries(results.flat())
}

// The Gramps ID of the first media image of the essay, or ''
export function essayFirstImageId(markdown) {
  let id = ''
  const lexer = new Marked({extensions: [refExtension]})
  lexer.walkTokens(lexer.lexer(markdown ?? ''), token => {
    if (!id && token.type === 'image') {
      id = MEDIA_HREF.exec(token.href)?.[1] ?? ''
    }
  })
  return id
}

// The posts, where a post has no media of its own but its essay shows an
// image, with that image as `essayCover`: {handle, mime, checksum}. The
// posts need their extended notes.
export async function withEssayCovers(appState, posts) {
  const ids = new Map()
  for (const post of posts) {
    if (!post.media_list?.length) {
      const id = essayFirstImageId(blogPostNote(post)?.text?.string)
      if (id) {
        ids.set(post.handle, id)
      }
    }
  }
  if (ids.size === 0) {
    return posts
  }
  const rules = {
    function: 'or',
    rules: [...new Set(ids.values())].map(id => ({
      name: 'HasIdOf',
      values: [id],
    })),
  }
  const data = await appState.apiGet(
    `/api/media/?rules=${encodeURIComponent(
      JSON.stringify(rules)
    )}&keys=handle,gramps_id,mime,checksum`
  )
  const media = new Map(
    (data?.data ?? [])
      .filter(obj => obj.mime?.startsWith('image'))
      .map(obj => [obj.gramps_id, obj])
  )
  return posts.map(post => {
    const obj = media.get(ids.get(post.handle))
    return obj
      ? {
          ...post,
          essayCover: {
            handle: obj.handle,
            mime: obj.mime,
            checksum: obj.checksum,
          },
        }
      : post
  })
}

// The posts whose essay refers to the object with the given API endpoint
// and Gramps ID, in the order given; a post does not mention itself
export function essaysMentioning(posts, endpoint, grampsId) {
  const type = Object.keys(ESSAY_OBJECT_TYPES).find(
    key => ESSAY_OBJECT_TYPES[key] === endpoint
  )
  if (!type || !grampsId) {
    return []
  }
  return (posts ?? []).filter(
    post =>
      post?.gramps_id !== grampsId &&
      (
        essayReferences(blogPostNote(post)?.text?.string ?? '')[type] ?? []
      ).includes(grampsId)
  )
}

// the posts with their essays, kept a little while, as every page of an
// object asks for them
const ESSAY_POSTS_TTL = 30000
let essayPostsCache = null

export function clearEssayPostsCache() {
  essayPostsCache = null
}

window.addEventListener('db:changed', clearEssayPostsCache)

// All blog posts, newest first, with their notes
export function fetchEssayPosts(appState) {
  const now = Date.now()
  if (essayPostsCache && now - essayPostsCache.time < ESSAY_POSTS_TTL) {
    return essayPostsCache.promise
  }
  const promise = appState
    .apiGet(
      `/api/sources/?rules=${encodeURIComponent(
        JSON.stringify(blogRules)
      )}&keys=handle,gramps_id,title,attribute_list,change,note_list,extended&extend=note_list`
    )
    .then(res => ('error' in res ? [] : sortBlogPosts(res.data ?? [])))
    .catch(() => [])
  essayPostsCache = {time: now, promise}
  return promise
}
