/* The "Quick start" section of the home page: the family names among the
tags, with the blog posts and the branch in the tree of each.

A tag is a family name when a person in the tree has that surname, compared
loosely (see surnameKey). The branch of a family is the person who has the
tag: its founder. Tags such as places or periods stay on the blog page. */

// Ukrainian, Russian and old spellings of one surname, and its male and
// female forms, give the same key: Явлінський, Явлинский, Евлинскій →
// явлинский, евлинский; Явлінська → явлинский
export function surnameKey(name) {
  return (name ?? '')
    .toLowerCase()
    .normalize('NFC')
    .trim()
    .replace(/ё/g, 'е')
    .replace(/[іїы]/g, 'и')
    .replace(/[єэ]/g, 'е')
    .replace(/ґ/g, 'г')
    .replace(/[ьъ'’ʼ]/g, '')
    .replace(/(ск|цк|зк)(ая|а)$/, '$1ий')
    .replace(/(ск|цк|зк)(ій|ый|ой)$/, '$1ий')
    .replace(/(ов|ев|ин)а$/, '$1')
}

// The surnames of a person: of the primary name and of the alternate names.
// A surname may hold variants, e.g. "Липскі (Lipsky)" or "Фрімен / Freeman".
export function personSurnames(person) {
  const names = [person?.primary_name, ...(person?.alternate_names ?? [])]
  const surnames = []
  for (const name of names) {
    for (const surname of name?.surname_list ?? []) {
      for (const part of (surname?.surname ?? '').split(/[()/,]/)) {
        if (part.trim()) {
          surnames.push(part.trim())
        }
      }
    }
  }
  return surnames
}

// The keys of all surnames in the tree
export function surnameKeys(people) {
  const keys = new Set()
  for (const person of people ?? []) {
    for (const surname of personSurnames(person)) {
      keys.add(surnameKey(surname))
    }
  }
  return keys
}

// The year in a date as the API shows it, for sorting: "1914-04-14",
// "about 1776", "between 1725 and 1755"; Infinity without one
export function dateYear(date) {
  const match = /(\d{3,4})/.exec(date ?? '')
  return match ? Number(match[1]) : Infinity
}

function byName(a, b) {
  return a.name.localeCompare(b.name)
}

/* The families for the section:
- tags: all tags of the tree, {handle, name}
- posts: the blog posts, {tag_list}
- people: all people, {handle, gramps_id, tag_list, primary_name,
  alternate_names}

blog: the family tags of the posts with the number of posts, by name.
tree: the families with a founder, one entry per person with the tag.
missing: the family tags of the posts that no person has yet. */
export function quickStartFamilies({tags, posts, people}) {
  const keys = surnameKeys(people)
  const isFamily = tag => tag.name !== 'Blog' && keys.has(surnameKey(tag.name))
  const familyTags = (tags ?? []).filter(isFamily)
  const byHandle = new Map(familyTags.map(tag => [tag.handle, tag]))

  const postCounts = new Map()
  for (const post of posts ?? []) {
    for (const handle of new Set(post.tag_list ?? [])) {
      if (byHandle.has(handle)) {
        postCounts.set(handle, (postCounts.get(handle) ?? 0) + 1)
      }
    }
  }
  const blog = [...postCounts]
    .map(([handle, count]) => ({...byHandle.get(handle), count}))
    .sort(byName)

  const tree = []
  for (const person of people ?? []) {
    for (const handle of new Set(person.tag_list ?? [])) {
      const tag = byHandle.get(handle)
      if (tag) {
        tree.push({
          handle: tag.handle,
          name: tag.name,
          person: {handle: person.handle, grampsId: person.gramps_id},
        })
      }
    }
  }
  tree.sort(
    (a, b) => byName(a, b) || a.person.grampsId.localeCompare(b.person.grampsId)
  )

  const withFounder = new Set(tree.map(entry => entry.handle))
  const missing = blog
    .filter(tag => !withFounder.has(tag.handle))
    .map(({handle, name}) => ({handle, name}))

  return {blog, tree, missing}
}

// The people whose surname matches the tag, oldest first by the year of
// birth (people without one last), as candidates for the founder.
// people need {profile: {birth: {date}}}.
export function founderCandidates(tagName, people) {
  const key = surnameKey(tagName)
  return (people ?? [])
    .filter(person =>
      personSurnames(person).some(surname => surnameKey(surname) === key)
    )
    .sort(
      (a, b) =>
        dateYear(a.profile?.birth?.date) - dateYear(b.profile?.birth?.date)
    )
}
