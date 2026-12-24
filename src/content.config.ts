import { defineCollection, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { ExtendDocsSchema } from 'starlight-theme-black/schema';

export const PILLARS = [
	'threat-intel',
	'iam',
	'appsec',
	'grc',
	'pentest',
	'ai-automation',
	'detection-eng',
	'cloud-infra',
	'dfir',
	'data-privacy',
	// Philosophy section (the "inquiries"); keep in step with PHILOSOPHY_PILLARS below.
	'mind',
	'understanding',
	'computation',
	'representation',
	'phenomenology',
	'intuition',
	'attention',
	'way-of-life',
	'anthropology',
	'technology',
] as const;

// 'landing' is the pillar overview page; 'essay' is personal writing under
// src/content/docs/essays/, outside the pillars; everything else is an article.
export const CONTENT_TYPES = [
	'landing',
	'deep-dive',
	'cheatsheet',
	'template',
	'walkthrough',
	'glossary',
	'essay',
	'library',
	'thread',
	'note',
] as const;

// Philosophy library entries (contentType: library) declare one of these.
// See src/content/docs/philosophy/library/index.mdx for what each one is for.
export const ENTRY_TYPES = [
	'thinker',
	'text',
	'concept',
	'argument',
	'position',
	'objection',
	'question',
	'observation',
	'essay',
	'research-proposal',
] as const;

// Writing-status labels for philosophy pages: how settled the writing is, a
// separate axis from entryType (what kind of entry it is). Shown under the page
// title by src/components/MarkdownContent.astro and explained on the library page.
export const WRITING_STATUS = {
	reference: { label: 'Reference', meaning: 'Documentation of an existing concept or position' },
	'reading-notes': { label: 'Reading notes', meaning: 'My interpretation of a particular text' },
	argument: { label: 'Argument', meaning: 'A claim supported by explicit reasoning' },
	objection: { label: 'Objection', meaning: 'A challenge to an existing argument' },
	hypothesis: { label: 'Hypothesis', meaning: 'A proposed explanation or possibility' },
	reflection: { label: 'Reflection', meaning: 'A personal philosophical observation' },
	conviction: { label: 'Conviction', meaning: 'A position I currently hold' },
	'open-question': { label: 'Open question', meaning: 'A matter I consider unresolved' },
	'research-proposal': { label: 'Research proposal', meaning: 'A potential future investigation' },
} as const;

const STATUS_KEYS = Object.keys(WRITING_STATUS) as [keyof typeof WRITING_STATUS, ...(keyof typeof WRITING_STATUS)[]];

// The philosophy section's pillars, which require a writing status on articles.
const PHILOSOPHY_PILLARS: readonly string[] = [
	'mind',
	'understanding',
	'computation',
	'representation',
	'phenomenology',
	'intuition',
	'attention',
	'way-of-life',
	'anthropology',
	'technology',
];

export const MATURITY = ['foundational', 'practitioner', 'advanced'] as const;

export const CLOUDS = ['aws', 'azure', 'gcp', 'multi'] as const;

const taxonomy = z.object({
	/** Required on articles. Optional only on the site root, which sits above the pillars. */
	pillar: z.enum(PILLARS).optional(),
	contentType: z.enum(CONTENT_TYPES),
	maturity: z.enum(MATURITY).optional(),
	cloud: z.array(z.enum(CLOUDS)).optional(),
	frameworks: z.array(z.string()).default([]),
	attack: z.array(z.string()).default([]),
	/**
	 * Cross-pillar links. Every article must point at least one article in a
	 * different pillar — this is the cross-link discipline, enforced at build time.
	 * Values are slugs relative to the docs root, e.g. 'iam/aws-identity'.
	 */
	relatedTo: z.array(z.string()).default([]),
	updated: z.coerce.date().optional(),
	/** Required on philosophy library entries (contentType: library). */
	entryType: z.enum(ENTRY_TYPES).optional(),
	/** Writing status (see WRITING_STATUS). Required on philosophy articles and library entries. */
	status: z.enum(STATUS_KEYS).optional(),
});

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			// `extend` is a single hook, so the theme's frontmatter fields
			// (hero.layout, hero.announcement, showMarkdownActions) have to be
			// merged in here explicitly — installing the plugin does not add them.
			extend: (context) =>
				taxonomy.merge(ExtendDocsSchema).superRefine((value, ctx) => {
					if (value.contentType === 'landing') return;

					// Essays sit outside the pillars, so neither the pillar/maturity
					// requirements nor the cross-link discipline apply. They still date
					// themselves, and any `relatedTo` they do declare gets referential
					// integrity from RelatedArticles.astro like everything else.
					if (value.contentType === 'essay') {
						if (!value.updated) {
							ctx.addIssue({
								code: z.ZodIssueCode.custom,
								path: ['updated'],
								message: 'Essays must declare an `updated` date.',
							});
						}
						return;
					}

					// Philosophy threads cross several inquiries by definition, so they
					// belong to no single pillar. They still date themselves.
					if (value.contentType === 'thread') {
						if (!value.updated) {
							ctx.addIssue({
								code: z.ZodIssueCode.custom,
								path: ['updated'],
								message: 'Threads must declare an `updated` date.',
							});
						}
						return;
					}

					// Philosophy notes belong to one inquiry (their pillar) and date
					// themselves. They start as stubs, so maturity and a writing status
					// are optional until the note is written; the cross-link rule is
					// cybersecurity-only anyway.
					if (value.contentType === 'note') {
						if (!value.pillar || !PHILOSOPHY_PILLARS.includes(value.pillar)) {
							ctx.addIssue({
								code: z.ZodIssueCode.custom,
								path: ['pillar'],
								message: 'Notes must declare the philosophy inquiry they belong to as `pillar`.',
							});
						}
						if (!value.updated) {
							ctx.addIssue({
								code: z.ZodIssueCode.custom,
								path: ['updated'],
								message: 'Notes must declare an `updated` date.',
							});
						}
						return;
					}

					// Library entries live outside the inquiries and are linked as the
					// connections actually arise, so the cross-link rule does not apply.
					if (value.contentType === 'library') {
						if (!value.entryType) {
							ctx.addIssue({
								code: z.ZodIssueCode.custom,
								path: ['entryType'],
								message: `Library entries must declare an \`entryType\` (${ENTRY_TYPES.join(', ')}).`,
							});
						}
						if (!value.updated) {
							ctx.addIssue({
								code: z.ZodIssueCode.custom,
								path: ['updated'],
								message: 'Library entries must declare an `updated` date.',
							});
						}
						if (!value.status) {
							ctx.addIssue({
								code: z.ZodIssueCode.custom,
								path: ['status'],
								message: `Library entries must declare a writing \`status\` (${STATUS_KEYS.join(', ')}).`,
							});
						}
						return;
					}

					if (!value.pillar) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							path: ['pillar'],
							message: 'Articles must declare a pillar.',
						});
						// Without a pillar the cross-link check below is meaningless.
						return;
					}
					if (PHILOSOPHY_PILLARS.includes(value.pillar) && !value.status) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							path: ['status'],
							message: `Philosophy articles must declare a writing \`status\` (${STATUS_KEYS.join(', ')}).`,
						});
					}
					if (!value.maturity) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							path: ['maturity'],
							message: 'Articles must declare a maturity level.',
						});
					}
					if (!value.updated) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							path: ['updated'],
							message: 'Articles must declare an `updated` date.',
						});
					}
					// Cross-link discipline: at least one link outside this article's pillar.
					// Cybersecurity only. Philosophy articles link as connections actually
					// arise (see "The map" in private/research/site_plan.md), so `relatedTo`
					// is optional there; RelatedArticles.astro still checks that any
					// entry they do declare exists.
					if (PHILOSOPHY_PILLARS.includes(value.pillar)) return;
					const outside = value.relatedTo.filter(
						(slug) => !slug.startsWith(`${value.pillar}/`),
					);
					if (outside.length === 0) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							path: ['relatedTo'],
							message:
								`Every article needs at least one \`relatedTo\` entry outside its own ` +
								`pillar ("${value.pillar}/..."). Found: ${
									value.relatedTo.length ? value.relatedTo.join(', ') : 'none'
								}.`,
						});
					}
				}),
		}),
	}),
};
