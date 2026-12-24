## This project

Personal site for paulmarinos.com — Astro + Starlight, deployed to GitHub Pages via
`.github/workflows/deploy.yml` on every push to `main`. Custom domain: `www.paulmarinos.com`
(`public/CNAME`).

- **The site is split into sections**, independent "versions" of it that share one theme,
  domain and build: `src/content/docs/cybersecurity/` and `src/content/docs/philosophy/`,
  with a chooser at the site root (`src/content/docs/index.mdx`). The `sections` table in
  `astro.config.mjs` lists each section's pillars; `src/starlightRouteData.ts` filters the
  sidebar to the current section and drops prev/next links that would cross into another.
  Sections do not link to each other, so each one's graph is its own. Adding a third
  section means a new directory and a new entry in that table (and in `SECTION_TITLES` in
  `src/starlightRouteData.ts`). The header reads "Paul Marinos / <Section>", set through
  route data (`siteTitle`, `siteTitleHref`) rather than a component override; Starlight
  renders that as one link to the section's home, and an inline script in `Banner.astro`
  splits it before first paint into "Paul Marinos" -> site root and "<Section>" -> section home. The theme hides that title below
  64rem, and its mobile menu renders only groups (so the "<Section>" sidebar link is
  desktop-only too); `addHomeLinks` in `Banner.astro` therefore prepends "Paul Marinos" and
  "<Section>" to the mobile menu, read from the header title, which stays in the DOM
  while hidden.
- **Root-level pages belong to no section.** `index.mdx` (the chooser: three cards) and
  `about.mdx` (the person-level About, shared by both sections) sit outside both sections:
  the middleware only treats ids listed in `SECTION_TITLES` as sections, so these get no
  sidebar and no section title. Both carry `sitemap: { include: false }`, because each
  links into both sections and would otherwise bridge their graphs. `about.mdx` and
  `philosophy/about.mdx` carry the same text by request, so edit both together;
  `cybersecurity/about.mdx` keeps that collection's own method.
- **`site-structure.md`** is the content architecture of the cybersecurity section and the
  source of truth for what gets written there. Read it before adding content.
- **Cybersecurity has ten pillars**, each a directory under `src/content/docs/cybersecurity/`:
  `threat-intel`, `iam`, `appsec`, `grc`, `pentest`, `ai-automation`, `detection-eng`,
  `cloud-infra`, `dfir`, `data-privacy`. Philosophy has ten pillars ("inquiries") under
  `src/content/docs/philosophy/`: `mind`, `understanding`, `computation`, `representation`,
  `phenomenology`, `intuition`, `attention`, `way-of-life`, `anthropology`, `technology`.
  Its plan lives in `private/research/site_plan.md` (gitignored); the inquiry names, their
  one-line descriptions and each page's "Planned notes" come from the later
  `private/research/content.md`, which supersedes the plan where they differ. Each planned
  note is a page beside its inquiry's index (`philosophy/understanding/knowledge-by-
  acquaintance.mdx`) with `contentType: note`, its inquiry as `pillar`, and
  `sidebar: { hidden: true }`; all 99 began as stubs (description, inquiry link, "Still to be
  written", and "Related essays" taken from content.md's essay table). Maturity and a
  writing status are optional on notes until written.
- **Philosophy essays** live in `philosophy/essays/` (`contentType: essay`): an index grouping
  the 25 planned essays into content.md's five collections, and one stub per essay with its
  "Supporting notes". Notes' "Related essays" link back, so notes and essays form a two-way
  network on the map. Both lists come from content.md's essay table. `templates/
  philosophy-note.mdx` and `templates/philosophy-essay.mdx` hold the writing structures from
  content.md sections 5 and 6; replace a stub's body with one, keeping its title.
- **Principal thinkers** close each inquiry page. Names use the thinkers index's spelling
  (`library/thinkers.mdx`); add a new name there too. The sidebar autogenerates
  from these directories.
- **The philosophy library** (`philosophy/library/`) holds entries with `contentType: library`
  and an `entryType` (thinker, text, concept, argument, position, objection, question,
  observation, essay, research-proposal). They need `updated` but are exempt from the
  pillar and cross-link rules. `LibraryCatalog.astro` lists them on the library page by type;
  `LibraryTable.astro` renders the arguments index and links a row once an entry of that
  type with the *same title* exists. `templates/philosophy-argument.mdx` is the starting
  point for an argument entry; give it `sidebar: { hidden: true }`.
  A *written* note also counts as a library entry when it declares an `entryType`; written
  means it has a writing `status`, which stubs lack, so no index ever links to a stub. The
  rule lives once in `src/components/library-entries.ts` and is shared by LibraryCatalog,
  LibraryTable and ThinkersIndex; titles match ignoring case, so the arguments row "The
  explanatory gap" links to the note "The Explanatory Gap" once it is written.
  `library/texts.mdx` uses `LibraryTable` twice (entryType `text`, matched by title):
  "Referenced" is a hand-kept list of works cited on the site and also picks up any text with
  notes; "Reading list" uses `omitWritten` and `appendUnlisted={false}`, so a text moves to
  Referenced by itself once its notes exist.
  `ThinkersIndex.astro` does the same for `library/thinkers.mdx` (entryType `thinker`, matched
  by name).
- **Philosophy threads** live in `philosophy/threads/` with `contentType: thread`: they cross
  inquiries by definition, so they need `updated` but no pillar. All twelve started as stubs
  (description plus a "Still to be written" note) linked from "The common threads" on the
  philosophy home; replace a stub's body when the thread is written.
- **Writing-status labels.** `status` in frontmatter (keys of `WRITING_STATUS` in
  `src/content.config.ts`) is required on philosophy library entries and on articles in a
  philosophy pillar. `src/components/MarkdownContent.astro` shows it as a pill under the
  page title, linking to the explanation table on the library page; `.writing-status` is in
  `ignoreLinksInSelectors` so that link does not become a graph edge.
- **`relatedTo` slugs are relative to the article's section** (`iam/aws-identity` inside
  `cybersecurity/`); `RelatedArticles.astro` prefixes the section from the entry id, so a
  section can be moved without touching its frontmatter.
- **`relatedTo` is enforced in two places, for two different reasons.**
  `src/content.config.ts` checks the *shape* — at least one entry outside the article's own
  pillar. `src/components/RelatedArticles.astro` checks that each target *exists* and throws
  at build time otherwise. The second check is not redundant:
  `starlight-links-validator` only inspects links written in markdown, so it never sees
  links emitted by a component.
- **Broken internal links fail the build** via `scripts/check-graph-links.mjs`, wired into
  the `build` script. The graph plugin already resolves every link and marks unmatched
  targets as sitemap nodes with `exists: false`, with `backlinks` naming the offending
  pages — so this reads that back rather than re-implementing a link checker. No longer the
  primary net now that prose links are absolute and the validator covers them, but kept
  because it sees component-emitted links, which the validator structurally cannot.
- **Internal links are absolute** (`/cybersecurity/appsec/cicd-security/`) and therefore depth-independent —
  write the same path from a pillar page, an article, or a sub-article. This is only safe
  because the custom domain serves at base `/`; markdown links are not base-prefixed by Astro,
  so reintroducing a path base would 404 every prose link on the site. `errorOnRelativeLinks`
  is on, so a relative link now fails the build rather than going unchecked.
  MDX component props (`<LinkCard href>`) need the leading slash too — the validator catches
  those, but only because they end up in the rendered HTML.
- **Chrome must be excluded from graph edges.** Edges come from links in generated HTML, so
  any navigation rendered into the page body becomes a false edge. `ignoreLinksInSelectors`
  in `astro.config.mjs` therefore extends the plugin's defaults with `.slsg-backlinks-panel`
  (inbound links were being counted as outbound), `.mobile-nav` (theme-black re-renders the
  entire sidebar as a `<div>`, not a `<nav>`, so every page gained an edge to every pillar)
  and `.nav-buttons` (pagination prev/next). All three were invisible while only pillar
  pages existed, because those already link to each other. Re-check this list when adding
  any component that renders links.
- **Subsections nest one directory deep; the sidebar does not.** A subsection stays a single
  file (`cybersecurity/appsec/sdlc.mdx`) until it earns children, then becomes a directory with the old page
  as `index.mdx` and children beside it carrying `sidebar: { hidden: true }`. Starlight filters
  hidden entries in `treeify()` *before* building the tree, so their directory never becomes a
  group — but `dirToItem()` still wraps the surviving index in a group of one, which
  `src/starlightRouteData.ts` collapses back to a plain link. Net effect: growing a subsection
  into a directory is invisible in the navigation, and the sidebar stays pillar -> subsection
  at any content volume. Third-level pages are reached from the hub page's own index, search,
  the graph and backlinks.
  This matters most on mobile, not desktop: the theme's MobileNav renders only
  `type === 'link'` children, so an un-flattened group would not appear in the mobile menu at
  all — and `Banner.astro` could not recover it, because it was never rendered into the HTML.
  Sidebar order survives: a directory takes the lowest `sidebar.order` it contains, and hidden
  children are already filtered out, so the index's own order wins. Giving a *visible* child a
  lower order would move the whole subsection.
  Known cost, accepted deliberately: Starlight derives prev/next pagination from the sidebar,
  so a hidden page renders no `.nav-buttons` at all — verified on
  `cybersecurity/appsec/api-cloud-native/kubernetes-workload-security`. The hub's own pagination is
  unaffected and steps over its children to the next subsection. If sibling pagination is
  wanted later, synthesize it in `src/starlightRouteData.ts` from the hidden siblings rather
  than hand-writing `prev`/`next` frontmatter, which rots on every insertion.
- **Frontmatter is validated** in `src/content.config.ts`. Articles must declare `pillar`,
  `contentType`, `maturity`, `updated`, and at least one `relatedTo` slug pointing *outside*
  their own pillar — the build fails otherwise. This is deliberate: it enforces the
  cross-link discipline. Pillar overview pages use `contentType: landing` and are exempt.
  The cross-link rule is cybersecurity-only: articles in a philosophy pillar may omit
  `relatedTo` (connections there are meant to arise as they do, per the site plan), but any
  entry they declare must still exist. Decided deliberately, with no build warning either.
- **Favicon**: `public/favicon.svg` (white "PM" in a black circle, light ring) is the source. `favicon.ico`
  (16/32/48) and `apple-touch-icon.png` (180, white background) are rendered from it and
  linked through Starlight's `head` config; regenerate both if the SVG changes. The deploy
  workflow copies all three into the maintenance build.
- **Node 22** (see `.nvmrc`). Astro 7 will not run on the system Node 18.

### Theme and graph plugins

- **`starlight-theme-black`** owns the design system (Geist, neutral scale, monochrome
  accent). It overrides `Head`, `Hero`, `MobileMenuToggle`, `PageTitle`, `Pagination`,
  `Sidebar`, `SiteTitle`, `ThemeSelect`. Do not override those in `astro.config.mjs` — the
  theme skips its own override and warns if you do.
- **Sidebar groups are collapsible only because of `sidebar.useDropdowns: true`** in the
  theme's options. Without it the theme renders each group as a static label with its
  children permanently expanded, and Starlight's own `collapsed: true` is silently ignored.
  With it, groups honour `collapsed` and auto-expand the one containing the current page.
  Nested subdirectories under a pillar become nested disclosures automatically.
- **The mobile menu is a separate component and does not share that behaviour.** The theme
  renders it flat via SiteTitle -> MobileNavTrigger -> MobileNav, none of which are
  importable (only `./overrides/*` is exported), so it is upgraded in place by a script in
  `src/components/Banner.astro` — Banner is claimed by neither plugin and renders on every
  page. Without JS the menu stays fully expanded and usable.
  Known limitation: the theme's MobileNav renders only `type === 'link'` children, so a
  *nested* sub-group under a pillar will not appear in the mobile menu at all. Nothing is
  nested yet; revisit when the first sub-group lands.
- **`starlight-site-graph`** supplies the graph view and backlinks, and overrides only
  `PageSidebar`, so it composes with the theme. Graph edges are parsed from real links in
  page content, so the "How this connects" prose links *are* the edge list. Node colour and
  tags are driven per pillar from the `pillars` table in `astro.config.mjs`.
- **`patches/starlight-site-graph+0.5.0.patch`** is load-bearing. The plugin's `deepMerge`
  treats a `Map` as a plain object and flattens it to `{}`, so its own `styleRules` default
  fails validation under Astro 7 / zod v4 — the plugin does not build at all without this,
  even with empty config. Applied via `patch-package` on `postinstall`; do not remove it
  without checking whether upstream (last published Aug 2025, targeting Astro 5) has fixed it.
  The same patch also fixes base-path slugification: the plugin slugified the base when
  building node keys (`/paulmarinos.com` → `paulmarinoscom`) but not when resolving link
  targets, so under the dotted preview base the graph split into two disconnected halves and
  rendered empty. Node keys and link targets now both keep the base verbatim, matching
  Astro's `BASE_URL`. Both hunks are in `sitemap/build.ts`.
  A third hunk fixes the graph rendering as an empty box: `components/graph/
  preprocess-sitemap.ts` runs on the *client* but imported `micromatch`, which is
  Node-only and reads `process.platform` at import time. That threw "process is not
  defined" and killed the graph script before it could draw, leaving the skeleton
  placeholder visible. It was there for two glob tests, so it is replaced with a small
  browser-safe glob-to-RegExp compiler (also drops a Node library from the client bundle).
  A fifth hunk changes `updateCenterTransform` in `components/graph/simulator.ts` to centre
  the graph's bounding box instead of the current page's node. The stock behaviour pins the
  current node to the middle, which leaves the cluster leaning whenever that node is not
  itself central — 48px of lean on a 608px box, with lopsided margins. Margins are now
  symmetric to the pixel on every page, and the current node keeps its own highlight.
  The same function also fits to bounds: it zooms out just far enough for the whole
  neighbourhood to fit, with margins for labels (up to 160px either side, 48px top and
  bottom), never zooms in past `scale`, never below half of it, and ignores changes under 2%
  so the view does not breathe while the layout settles. `getCurrentLabelOpacity` measures
  zoom relative to that fitted zoom, because labels otherwise fade below an effective zoom of
  ~1.47 and the fit would have dimmed them. Remember the effective zoom is `scale` squared
  (the transform is `zoomIdentity.scale(s).translate(x, y).scale(k / s)`).
  A sixth hunk wraps `getVisitedEndpoints` in `components/util.ts` in try/catch: touching
  localStorage throws a SecurityError when the browser blocks site data, which blanked the
  graph.
  A fourth hunk lowers the Pixi `resolution` in `components/graph/renderer.ts` from 4 to 2.
  At 4 the backing store is 16x the CSS area, so a content-width graph runs to several
  megapixels and silently fails to draw on software renderers and low-end GPUs — which is
  what made every attempt to widen the graph produce a blank canvas. At 2 it is still beyond
  retina density for this content.
- **Pillar colours run out at nine.** The plugin exposes only `nodeColor1..9` for ten
  pillars. The tenth uses the `nodeColorExternal` slot, which nothing else can claim because
  external nodes only exist when `includeExternalLinks` is on and it is off. Its value is
  redefined per theme in `src/styles/custom.css`, continuing the palette's red -> purple ramp
  into pink — pushed well past `nodeColor9` deliberately, since adjacent ramp steps are
  indistinguishable at node size. Every pillar is a circle; do not encode a pillar as a shape.
  An eleventh pillar would need `nodeColorTag` or `nodeColorUnresolved` given the same
  treatment. Enabling external links would take this slot back.
- **Graph layout knobs.** `linkDistance` is set to 150 in `astro.config.mjs`; the plugin
  defaults it to 0, which leaves layout to repulsion alone and clumps nodes with
  overlapping labels. Nodes stay in the box through the patched fit-to-bounds (see the patch
  notes above) down to half the configured zoom; past that, `depth` is the lever as content
  grows, not `linkDistance`. The section home maps are 32rem tall (`.slsg-landing-graph`)
  because they link to every pillar. The root chooser carries `sitemap: { include: false }`
  so it never appears as a node: it links to every section home and would otherwise bridge
  sections that never link to each other.
- **`depth` is 1.** Set while the pillars still form a complete mesh, where depth 1 and 2 are
  measurably identical (11 of 11 nodes either way) — so it was a no-op at the time and cannot
  have regressed anything. It starts mattering the moment articles land: at 4 articles per
  pillar, depth 1 shows 18 nodes with 94% on screen against depth 2's 50 with 74%. Readers can
  still raise it with the graph's depth control.
  Measured from an article since: depth 1 at `cybersecurity/appsec/api-cloud-native/kubernetes-workload-security`
  gives a 12-node neighbourhood spanning four pillars — the same size as its parent hub, not the
  sparse view that was feared. An article's prose links carry it, so the "Where this connects"
  section is what keeps depth 1 useful; a thinly linked article would still be sparse.
- **Graph placement.** The graph renders at the bottom of the content column at every width
  (`src/components/Footer.astro`), spanning the full content measure via
  `--slsg-graph-width: 100%`. It is deliberately not in the right sidebar — at ~250px the
  node labels overlap and clip. Backlinks are the mirror image: right sidebar on wide
  screens (`PageSidebar.astro`), footer below 72rem. The splash landing page renders its own
  graph inline as "The map" in `cybersecurity/index.mdx`, and `Footer.astro` skips both blocks there via
  `template === 'splash'` — at render time rather than in CSS, so that page does not boot a
  second WebGL context only to hide it.
  Invariant: exactly one graph and one backlinks panel visible at any width. Verify in a
  headless browser, not by grep — this class of bug is invisible in the HTML.
- **Panel placement is ours, not the plugin's.** `overridePageSidebar: false` disables the
  plugin's own right-sidebar override. `src/components/PageSidebar.astro` renders the table
  of contents first, then graph, then backlinks. `src/components/Footer.astro` renders a
  second copy that CSS shows only below 72rem (Starlight's right-sidebar breakpoint), since
  the sidebar is hidden on mobile. The splash landing page has no sidebar at any width, so it
  renders its own `<PageGraph>` inline in `cybersecurity/index.mdx` and suppresses the footer copy via
  `:root[data-has-hero]`. Exactly one copy is visible at any width — check that invariant if
  you touch any of the three.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
