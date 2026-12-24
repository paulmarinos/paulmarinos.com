/**
 * What counts as a philosophy library entry, shared by LibraryCatalog,
 * LibraryTable and ThinkersIndex.
 *
 * Two kinds of page qualify: library pages (`contentType: library`), and notes
 * (`contentType: note`) that declare an `entryType` and have been written. A
 * note counts as written once it carries a writing `status`, which the planned
 * stubs do not have, so a stub never makes an index link to an empty page.
 * This is what lets writing a note (say "The Explanatory Gap", entryType
 * argument) fill in the matching row of the arguments index by itself.
 */
export interface EntryData {
	contentType?: string;
	entryType?: string;
	status?: string;
	title: string;
}

export function isLibraryEntry(data: EntryData, type?: string): boolean {
	const qualifies =
		data.contentType === 'library' ||
		(data.contentType === 'note' && Boolean(data.entryType) && Boolean(data.status));
	return qualifies && (type === undefined || data.entryType === type);
}

/** Titles match ignoring case and surrounding space ("The explanatory gap" = "The Explanatory Gap"). */
export function titleKey(title: string): string {
	return title.trim().toLowerCase();
}
