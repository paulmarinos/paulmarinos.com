// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightThemeBlack from 'starlight-theme-black';
import starlightSiteGraph from 'starlight-site-graph';
import starlightLinksValidator from 'starlight-links-validator';

// Sections are the site's separate "versions" (cybersecurity, philosophy, ...).
// Each lives in its own directory under src/content/docs/, gets its own sidebar
// (src/starlightRouteData.ts filters the sidebar down to the current section),
// and has its own pillars. Order within a section is the order in its sidebar.
//
// `color` is the graph node colour. The plugin exposes only nodeColor1..9 plus
// `nodeColorExternal`, which the tenth cybersecurity pillar takes (external
// nodes only exist when `includeExternalLinks` is on, and it is off; its value
// is redefined in src/styles/custom.css to continue the ramp into magenta).
// Sections never link to each other, so they never share a graph
// neighbourhood, and each section can reuse the same slots from nodeColor1.
const sections = [
	{
		dir: 'cybersecurity',
		label: 'Cybersecurity',
		pillars: [
			{ label: 'Threat Intelligence', dir: 'threat-intel', color: 'nodeColor1' },
			{ label: 'Identity & Access Management', dir: 'iam', color: 'nodeColor2' },
			{ label: 'Application Security', dir: 'appsec', color: 'nodeColor3' },
			{ label: 'Governance, Risk & Compliance', dir: 'grc', color: 'nodeColor4' },
			{ label: 'Penetration Testing & Red Teaming', dir: 'pentest', color: 'nodeColor5' },
			{ label: 'AI & Automation Engineering', dir: 'ai-automation', color: 'nodeColor6' },
			{ label: 'Detection Engineering & SecOps', dir: 'detection-eng', color: 'nodeColor7' },
			{ label: 'Cloud & Infrastructure Security', dir: 'cloud-infra', color: 'nodeColor8' },
			{ label: 'Incident Response & Digital Forensics', dir: 'dfir', color: 'nodeColor9' },
			{ label: 'Data Security & Privacy Engineering', dir: 'data-privacy', color: 'nodeColorExternal' },
		],
		extraTags: [],
		extraSidebar: [],
	},
	{
		dir: 'philosophy',
		label: 'Philosophy',
		// The ten inquiries. Also listed in PILLARS in src/content.config.ts.
		pillars: [
			{ label: 'Consciousness & Philosophy of Mind', dir: 'mind', color: 'nodeColor1' },
			{ label: 'Understanding & Epistemology', dir: 'understanding', color: 'nodeColor2' },
			{ label: 'Computation & the Limits of Formalization', dir: 'computation', color: 'nodeColor3' },
			{ label: 'Representation, Language & Articulation', dir: 'representation', color: 'nodeColor4' },
			{ label: 'Phenomenology & Lived Experience', dir: 'phenomenology', color: 'nodeColor5' },
			{ label: 'Intuition, Tacit Knowledge & Practical Wisdom', dir: 'intuition', color: 'nodeColor6' },
			{ label: 'Attention, Reflection & Discernment', dir: 'attention', color: 'nodeColor7' },
			{ label: 'Philosophy as a Way of Life', dir: 'way-of-life', color: 'nodeColor8' },
			{ label: 'Philosophical Anthropology & Spiritual Traditions', dir: 'anthropology', color: 'nodeColor9' },
			{ label: 'Technology, Efficiency & Human Flourishing', dir: 'technology', color: 'nodeColorExternal' },
		],
		extraTags: ['library', 'threads', 'essays'],
		// Sidebar entries after the pillars. Essays is a single link: its 25 pages
		// are reached from the essays index, not listed in the sidebar.
		extraSidebar: [
			{ label: 'Essays', link: '/philosophy/essays/' },
			{ label: 'Library', collapsed: true, items: [{ autogenerate: { directory: 'philosophy/library' } }] },
		],
	},
];

// Every pillar, carrying its full path (`cybersecurity/iam`) for globs and the sidebar.
const pillars = sections.flatMap((section) =>
	section.pillars.map((pillar) => ({ ...pillar, path: `${section.dir}/${pillar.dir}` })),
);

// Deploy target. Defaults to the custom domain, which serves at the root path.
// While the custom domain is still being provisioned, the deploy workflow sets
// these to the github.io project URL so the preview renders with its assets.
// Once DNS is live, drop the `env:` block from .github/workflows/deploy.yml.
const site = process.env.SITE_URL ?? 'https://www.paulmarinos.com';
const base = process.env.BASE_PATH ?? '/';

// https://astro.build/config
export default defineConfig({
	site,
	base,
	integrations: [
		starlight({
			title: 'Paul Marinos',
			description:
				'Public working notes by Paul Marinos, on cybersecurity and philosophy.',
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/paulmarinos' },
			],
			customCss: ['./src/styles/custom.css'],
			// Favicon fallbacks beside Starlight's own SVG favicon (public/favicon.svg):
			// favicon.ico for browsers that cannot show SVG icons (older Safari), and
			// the 180px PNG iOS uses for home-screen icons. `sizes="32x32"` on the ICO
			// keeps SVG-capable browsers on the sharper SVG. Both PNGs are rendered
			// from the SVG, so regenerate them if it changes.
			head: [
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '32x32' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
			],
			// Caps the autogenerated sidebar at pillar -> subsection by collapsing a
			// directory whose only visible entry is its own index page back into a
			// plain link. See the file for why Starlight cannot do this itself.
			// Must not live at ./src/middleware.ts — Astro claims that path.
			routeMiddleware: './src/starlightRouteData.ts',
			components: {
				PageSidebar: './src/components/PageSidebar.astro',
				Footer: './src/components/Footer.astro',
				// Not a banner — a global hook for the mobile-nav enhancement.
				Banner: './src/components/Banner.astro',
				// Adds the writing-status label above the content of labelled pages.
				MarkdownContent: './src/components/MarkdownContent.astro',
			},
			plugins: [
				starlightThemeBlack({
					sidebar: {
						// Without this the theme renders each pillar as a static label
						// with its children always expanded — `collapsed: true` below
						// has no effect. With it, each pillar becomes a <details>
						// disclosure that honours `collapsed` and auto-opens the group
						// containing the current page.
						useDropdowns: true,
					},
					docs: {
						// Off by default here: the stock behaviour puts
						// "Open in ChatGPT / Claude / v0 / Scira" buttons on every page.
						showMarkdownActions: false,
					},
				}),
				starlightSiteGraph({
					// Edges come from real links in page content — the "How this
					// connects" sections are already the cross-pillar edge list.
					// Nav, header, footer and the right sidebar are excluded by
					// default, so only editorial links become edges.
					//
					// We render the panels ourselves (src/components/PageSidebar.astro
					// and Footer.astro) so the graph sits *below* the table of contents
					// and still appears on mobile, where the right sidebar is hidden.
					overridePageSidebar: false,
					graphConfig: {
						// Depth 1 already shows the whole graph today: the pillars form
						// a complete mesh, so every pillar is a direct neighbour of every
						// other. Measured identical to depth 2 at the current 11 nodes.
						// It stops being identical once articles land — at 4 articles per
						// pillar, depth 1 shows 18 nodes (94% on screen) against depth 2's
						// 50 (74%). Readers can still raise it with the graph's depth control.
						depth: 1,
						// Off by default — the edge itself already says "these connect",
						// and the arrowheads add clutter at node size. Readers can turn
						// them back on from the graph's settings menu.
						renderArrows: false,
						// The plugin defaults `linkDistance` to 0, so layout is driven
						// only by repulsion and nodes clump with overlapping labels.
						linkDistance: 150,
					},
					sitemapConfig: {
						// The backlinks panel lists inbound pages, and its anchors were
						// being counted as *outbound* edges — invisible while every pillar's
						// inbound and outbound sets are identical, but it would make the
						// arrows meaningless as soon as articles exist. The Related block
						// is deliberately not excluded: those links are meant to be edges.
						ignoreLinksInSelectors: [
							'header',
							'footer',
							'nav',
							'.right-sidebar',
							'.site-title',
							'.slsg-backlinks-panel',
							// theme-black renders the whole sidebar again as a <div
							// class="mobile-nav">, not a <nav>, so the tag-based exclusion
							// above misses it and every page gained an edge to every pillar.
							// Invisible on pillar pages, which already link to all the
							// others; wrong on articles.
							'.mobile-nav',
							// theme-black's Pagination override renders prev/next outside
							// <footer>, so "next page" was becoming a content edge too.
							'.nav-buttons',
							// The writing-status label links every labelled page to the
							// library's explanation of the labels; chrome, not content.
							'.writing-status',
						],
						// One colour per pillar, driven by the table above.
						// Globs are written both bare and `**/`-prefixed so they match
						// whether or not a base path is prepended to the node key.
						styleRules: new Map(
							pillars.map(({ path, color }) => [
								[`${path}/**`, `**/${path}/**`],
								{ shapeColor: color },
							]),
						),
						// Tag each page with its pillar so the graph can be filtered.
						// A section's `extraTags` (e.g. philosophy's library and threads)
						// get a tag but no styleRule: the colour slots are exhausted at
						// ten (see the sections table), and the default node colour marks
						// them as deliberately outside the palette.
						tagRules: Object.fromEntries([
							...pillars.map(({ dir, path }) => [dir, [`${path}/**`, `**/${path}/**`]]),
							...sections.flatMap((section) =>
								section.extraTags.map((tag) => {
									const path = `${section.dir}/${tag}`;
									return [tag, [`${path}/**`, `**/${path}/**`]];
								}),
							),
						]),
					},
				}),
				// Fails the build on broken internal links. This is what gives
				// `relatedTo` referential integrity — the content schema only checks
				// that at least one entry points outside the article's own pillar, not
				// that the target exists.
				starlightLinksValidator({
					// Internal links are written absolute (`/iam/`). That is only safe
					// because the custom domain serves at base '/' — markdown links are
					// not base-prefixed by Astro, so absolute ones would 404 under a
					// path base. If a path base ever comes back, this has to be revisited
					// along with every prose link.
					//
					// With this true the plugin resolves prose links and rejects any that
					// are relative, which is now the thing we want: relative links were
					// the unvalidated case (skipped when false, rejected for being
					// relative when true), and depth mistakes in them created phantom
					// graph nodes rather than 404ing. `relatedTo` is still enforced
					// separately in src/components/RelatedArticles.astro, because the
					// plugin only sees links written in markdown.
					errorOnRelativeLinks: true,
				}),
			],
			// No `editLink`: this is an authored portfolio, not community docs — the
			// "Edit page" button invites fork/PR edit proposals we don't want. Re-add
			// an `editLink: { baseUrl: '.../edit/main/' }` block to bring it back.
			lastUpdated: true,
			// Every section's pillars, each section headed by a link to its own home.
			// src/starlightRouteData.ts keeps only the current section's entries.
			// `threads/` (and the library) are deliberately absent, surfaced through the
			// section homepage, search, the graph and backlinks instead.
			sidebar: sections.flatMap((section) => [
				{ label: section.label, link: `/${section.dir}/` },
				...section.pillars.map(({ label, dir }) => ({
					label,
					collapsed: true,
					items: [{ autogenerate: { directory: `${section.dir}/${dir}` } }],
				})),
				...section.extraSidebar,
			]),
		}),
	],
});
