// Generated from en.md by scripts/build-site-guide.mjs; edit that file.
export default `**What this is.** This page explains how our family website works and how to use it. The contents at the top lead to each section.

## 1. About the site

- **What is here.** The history of our family: a tree of people, families, events and places; photos, documents and other material; essays about people and branches of the family.
- **Accuracy.** Most of the research was done with the help of artificial intelligence, so there may be inaccuracies or mistakes.
- **Where it is.** At family.yavlinsky.me, on a rented server in Europe (OVH). The site runs on Gramps Web, an open-source genealogy program, with our own additions: the blog, translations and the assistant.
- **Who has access.** Only the family. The site is private: to see it you need an account, which the administrator creates.
- **Who runs it.** {{admin}}. The administrator creates accounts, assigns roles and looks after the backups.
- **Backups.** The tree and the media files are copied automatically every day, so the data can be restored even after a mistake or a failure.
- **New users.** To add someone from the family, write to the administrator: {{contact}}. Give their name, e-mail address and how they are related to the family.
- **Time on the site.** The site counts how much time each user spends in its sections (blog, tree, map, assistant and so on) and when they last visited, to show what the family finds interesting. Which pages you opened is not recorded. Only the owner of the tree sees the totals.

### The site on your phone

You can put the site on your phone like an app: a "Family Archives" icon appears on the screen, and the site opens full screen, without the address bar. No app store is needed, and updates arrive by themselves.

- **iPhone.** Open family.yavlinsky.me in Safari, tap "Share" → "Add to Home Screen" → "Add".
- **Android.** Open the site in Chrome, choose "Add to Home screen" (or "Install") in the ⋮ menu and confirm.

You may have to sign in once more from the icon. It is the same site with the same data, so you need the internet. The buttons on your phone may be named slightly differently.

## 2. The idea

The site is not just a database but a way to tell the family's story. It has three main parts:

- **Essays (the blog)** — stories about people, branches, moves and documents, with links to the tree and photos.
- **The tree** — how people are connected across generations.
- **Person pages** — everything known about a person: names, events, families, documents, photos, notes.

The **Assistant**, based on artificial intelligence, is a helper: it finds and connects information in the tree, raises new questions and notices links. But it does not replace the sources.

> [!NOTE]
> The tree and person pages are facts with sources. Essays are stories built on those facts. The Assistant is for searching and hints.

## 3. What users can do

The whole family fills the site: it is shared work, and every contribution counts. Please add:

- people, families, new branches and the links between them;
- events: births, marriages, moves, schooling, service, deaths;
- photos, scans of documents and letters, photos of family objects;
- memories and notes;
- essays in the blog;
- sources: how we know something (a document, an archive, what a relative told).

What you can do depends on the role the administrator gives you:

| Role | Can |
| --- | --- |
| Guest | View the site, except private records |
| Member | Also see private records and the history of changes, translate essays and notes |
| Contributor | Also add new things: people, events, photos, notes, essays |
| Editor | Also change and delete existing things |
| Owner | Also manage users, imports and the site's settings |

Add new things with the "Add" button at the top of the page; change them with the round pencil button at the bottom right.

> [!TIP]
> When you add a fact, add its source too: a photo of the document, the name of the archive, or at least "as told by grandmother, 2025". Then others can check and add to it. Don't be afraid of mistakes: every change is recorded in "Revisions" and can be corrected.

> [!CAUTION]
> About living people, write only what they are happy to show the family. A record or photo can be marked private (the padlock): then only members and higher roles see it.

## 4. The blog and essays

**Why.** The tree shows who is related to whom; an essay tells how people lived: where they moved and why, what they did, what they went through. An essay ties people, documents and photos into one story. Start a new essay with "Add" → "Blog Post".

### How to write

Essays are written in simple Markdown. The "Preview" tab in the editor shows the result right away.

- Sections: a line starting with \`## \` (subsections \`### \`). With two or more sections the site builds the contents at the top.
- **Bold** \`**text**\`, italics \`*text*\`, lists: lines starting with \`- \` or \`1. \`.
- A link to a person in the tree is their code: \`[[person:I0042]]\`. The site puts in the name from the tree, in the reader's script. A different form of the name: \`[[person:I0042|Hershko's]]\`. The same for families, events, places and sources: \`family:\`, \`event:\`, \`place:\`, \`source:\`.
- Photos from the media library: \`![Caption](media:O0017)\`. Several photos on adjacent lines become a gallery.
- Boxes: a line \`> [!NOTE]\`, \`> [!TIP]\` or \`> [!WARNING]\` above a paragraph starting with \`> \`.
- The code of a person or photo (e.g. I0042) is shown in the address of its page.

A paragraph is one line; leave an empty line between paragraphs. People mentioned in an essay get a "Mentioned in essays" section on their page.

The editor does not show the text as it will look: you write the markup, and "Preview" shows the result. You don't have to remember the markup: the buttons above the text insert it for you — a section, bold, a list, a box, a table, a photo from the tree or a new photo, a link to a person, family, place or source.

> [!TIP]
> You can simply write plain text and ask any AI to format it, giving it the markup rules from this section. Our Assistant can help too: give it the text and it returns it with the markup, including the codes of people and places from the tree. Copy the result into the essay and check it in "Preview".

### Translations

An essay is written in one language, whichever the author prefers, set as the language of the original. Translations are added to the same essay, and readers see the version in their interface language; a language switch sits above the title.

- **Author's (reviewed) translations** are written or checked by someone who knows both languages.
- **Machine translations** are made by Claude: by the author with "Translate with Claude" in the editor, or by a reader with "Translate this post" when there is no translation into their language yet. The translation is saved for everyone and marked "Machine translation, not reviewed by the author." until someone checks it and clicks "Mark as reviewed".
- A translation does not update by itself: if the original changes, the editor shows which translations are out of date.

The codes of people and places stay the same in translations, so names always appear as the reader sees them (see section 6).

### Printing

The "Print / PDF" button on an essay prepares it for printing or saving as PDF: without the menu, with photos and tables.

### Tags and "Quick start"

Essays get tags: the surnames of the families they are about, places and periods. On the blog page, a click on a tag shows only the essays with it. On the Home page, the "Quick start" block collects the surnames: the "Blog" part lists the surname tags with the number of essays, the "Family Tree" part lists the branches of the families. A tag counts as a surname when someone in the tree has that surname; different spellings (Явлінський, Явлинский, Евлинскій) match. To show a branch in the "Family Tree" part, add the same tag to the founder of the branch. Editors see in the block which surnames have no founder yet, with the oldest person of that surname as a suggestion. A click on a surname in the "Family Tree" part opens the descendant tree of the founder. On the blog page the selected tag moves to the front of the list, so it shows even when the list is folded; the "All tags" button unfolds the rest.

### Latest updates

What is new on the site — new essays, finds, extended person pages — is noted briefly on the "All updates" page (menu "Latest updates", right under "Home"). The three newest entries are shown on the home page, in the "Latest updates" block. A link in an entry leads to an essay, a section of it or a person's page.

Editors add entries with the "Add update" button: a date, a title, a text and, if you like, a link. Keep the title short: on the home page it takes one line. A link in the text is \`[essay](/blog/BLOG12)\`, a person is \`[Mykola](/person/I0032)\`. The pencil and the bin next to an entry change or delete it.

## 5. The tree

Menu "Family Tree". Choose the view at the top:

- **Ancestor Tree** — parents, grandparents, great-grandparents of the chosen person;
- **Descendant Tree** — children, grandchildren and further;
- **Hourglass Graph** — ancestors and descendants together;
- **Relationship Graph** — how people are connected, including two chosen people;
- **Fan Chart** — ancestors in a circle; colours can show, for example, surname or year of birth.

**Moving around.** Click a person's card to put them at the centre. Hover to see a short summary; the "Person Details" link opens their page. Buttons next to the tree: back to the home person, back, centre, "Fit to window".

**How many generations.** The gear button "Preferences": number of generations, direction (horizontal or vertical), "Name Display Format". "Download" saves the tree as an image. By default the trees show all ancestors and descendants (the fan chart 10 generations) and names with the given name first ("Given Name First"). Changed preferences are remembered only in your browser.

The **home person** is where the tree starts and what relationships are counted from. Set it on the Home page with "Set Home Person". If your account is linked to a person in the tree, that person becomes your home person.

The home person, bookmarks, interface language, theme, symbols and tree view are kept with your account: sign in from a phone or another computer and you get the same settings. The tree owner can set a relative's language and home person in advance: "Settings" → "User Management" → the pencil next to the user → "Settings on every device".

With editor rights you can add relatives straight from the tree: the pencil button → "Add Family Member" → father, mother, child or spouse.

## 6. Person pages

A person's page is where everything about them is gathered. At the top: the name, years of life and "Relationship to home person"; the buttons "Show in tree", "Show on timeline", "Open in map" and "External Search" (searches genealogy websites). Below are sections: "Relationships", "Events", "Gallery", "Names", "Notes", "Source Citations", attributes, addresses, associations, essays that mention the person, and the history of changes.

**What a person page should have:**

- the name as written in the documents;
- sex, dates and places of birth and death;
- parents and families (marriages, children);
- other events with dates and places;
- sources for the important facts;
- photos and documents;
- notes: memories, explanations, doubts.

**What else you can add:** other names (maiden name, other spellings), occupation or religion as attributes, addresses, links to people outside the family (godparents, witnesses), and on photos, mark faces and link them to people.

### Languages on person pages

- **Names of people and places** are entered as in the documents, mostly in Cyrillic. Readers with a Cyrillic interface (Ukrainian, Russian) see them that way; everyone else sees them in Latin letters: a Latin form from the tree if one was added, otherwise an automatic transliteration.
- An established Latin spelling (for example, an emigrant's name in documents) is added as another name of the type "Latin form"; for a place, as an alternative name marked "Latin form of the name".
- Write **notes** in whatever language suits you. A reader of another language (including Ukrainian or Russian) sees "Translate this note" under it; the translation is saved for everyone as a machine translation until someone reviews it. "Show original" brings back the author's text.
- **Short texts** — event descriptions, photo captions, source titles — are translated automatically as you read; hover to see the original. Keep them short and without abbreviations only insiders understand.
- **Dates**: as complete as possible; mark uncertain ones as approximate ("about 1850").

### Repositories, anniversaries and bookmarks

- **Repositories** are the archives, libraries and websites that hold the sources: TsDIAL, AGAD, FamilySearch and others. A source points to its repository, with the call number (fond, opys, file) next to it. Documents kept by the family are in the repository «Родинний архів» (family archive). All repositories are in the "Lists" menu.
- **Anniversaries** is a block on the Home page: events from the tree that happened on this day in past years, and how many years ago. Events without an exact day and month do not appear there.
- **Bookmarks** are your own list: the "Bookmark this" button on the page of any object adds it to the "Bookmarks" menu. Every essay has a bookmark icon in the line with the author and date, before "Print / PDF"; bookmarked essays are listed at the top of the "Bookmarks" page. Bookmarks are kept with your account, so they are the same on all your devices; others do not see them.

## 7. The map

The "Map" menu shows the tree's places on a map: each marker is a place where something happened (a birth, a marriage, a move, a death). Only places with coordinates appear; if a place is missing, ask an editor to add its coordinates.

- **A place.** Click a marker and a panel opens at the side with the events that happened there and the people connected with them.
- **Search.** The "Search" field at the top finds places ("Places") and people ("People"). The map zooms to the place you choose.
- **A person's path.** Choose a person in the search: only their places remain, joined by lines in the order of the events. The "Ancestors" button shows the places of all their ancestors — the geography of the family. The map button on a person's page leads here too.

### Historical maps and time

The layers button in the lower left corner of the map switches the background:

- **"Base Map"** — today's map;
- **"Historical Map"** — states, borders and names as they were in the chosen year (data from OpenHistoricalMap).

The year is set with the **slider at the bottom** of the map; the current year is shown to its right. Move the slider to watch the borders change: in 1900 the Ternopil region was in Austria-Hungary and the Cherkasy region in the Russian Empire. On the base map the slider is inactive until the year filter is on.

**Filter** — the button with lines at the right of the search field:

- **"Year"** — only places with events near the slider's year: ±1, ±10, ±25, ±50 or ±100 years. The slider then moves this window through time, showing where the family lived in different decades. "Off" turns the filter off.
- **"Event Type"** — only the chosen events, for example only births or burials.

They work best together: the historical map, the year filter and the slider show the family's places within the borders of their time.

**Also in the layers menu:**

- **"Wikidata buildings"** — zoom in far and well-known buildings appear: churches, synagogues, town halls. Editors can add a building to the tree as a place.
- **"Your maps"** — scans of old maps fitted to the terrain; a slider sets their opacity for comparison with today's map.

The button on the right shows where you are now, and the map remembers the chosen layers and the last view in your browser.

## 8. The Assistant

The Assistant (menu "AI Assistant") is Claude, an artificial-intelligence model by Anthropic. It looks for the answer to your question in our tree and replies in the language of the question, with links to people, events and places.

**It can:**

- find people and explain how they are related;
- gather information from many person pages and notes and summarise it;
- explain historical background, which it labels "General reference (not from the tree)";
- explain how to use the site.

**It cannot:**

- change the tree; it only reads it;
- see the internet, archives or files outside the tree;
- know what is not in the tree, and it must not make it up;
- be free of mistakes: check anything important through the links.

## 9. Summary

- The site is the family's private shared book: the tree, person pages, documents and essays.
- Everyone can add to it according to their role: people, events, photos, memories, essays, preferably with sources.
- The site shows names, notes and essays in the reader's language and marks machine translations until a person reviews them.
- The Assistant helps to search, but the facts are in the tree and the sources.

Questions, suggestions, a new account: write to the administrator, {{contact}}.
`
