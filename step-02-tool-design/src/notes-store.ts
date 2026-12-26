import type { Note, NoteSummary, NoteTag } from "./note-schema.ts";

const KEY_PREFIX = "note:";
const PREVIEW_LENGTH = 80;
/** Stops a search for a rare tag from reading the whole store in one tool call. */
const MAX_LIST_CALLS = 10;

/** Kept beside each key, so listing notes needs no extra read per note. */
type NoteMetadata = Omit<NoteSummary, "id">;

export type NotesPage = { notes: NoteSummary[]; nextCursor?: string };

/** The only code that touches KV. Tools call this and never see a key. */
export class NotesStore {
	readonly #kv: KVNamespace;

	constructor(kv: KVNamespace) {
		this.#kv = kv;
	}

	async create(input: { customer: string; text: string; tag: NoteTag }): Promise<Note> {
		const now = new Date();
		const note: Note = { id: newNoteId(now), ...input, createdAt: now.toISOString() };
		const metadata: NoteMetadata = {
			customer: note.customer,
			tag: note.tag,
			createdAt: note.createdAt,
			preview: makePreview(note.text),
		};
		await this.#kv.put(KEY_PREFIX + note.id, JSON.stringify(note), { metadata });
		return note;
	}

	async get(id: string): Promise<Note | null> {
		return this.#kv.get<Note>(KEY_PREFIX + id, "json");
	}

	async delete(id: string): Promise<void> {
		await this.#kv.delete(KEY_PREFIX + id);
	}

	/** Newest first. A tag search may stop early; nextCursor then says where to go on. */
	async list(options: { limit: number; tag?: NoteTag; cursor?: string }): Promise<NotesPage> {
		const notes: NoteSummary[] = [];
		let cursor = options.cursor;

		for (let call = 0; call < MAX_LIST_CALLS; call++) {
			const page = await this.#kv.list<NoteMetadata>({
				prefix: KEY_PREFIX,
				// Only as many as still fit, so a match is never read and then dropped.
				limit: options.limit - notes.length,
				cursor,
			});

			for (const { name, metadata } of page.keys) {
				if (metadata && (!options.tag || metadata.tag === options.tag)) {
					notes.push({ id: name.slice(KEY_PREFIX.length), ...metadata });
				}
			}

			if (page.list_complete) return { notes };
			cursor = page.cursor;
			if (notes.length >= options.limit) break;
		}

		return { notes, nextCursor: cursor };
	}
}

/**
 * KV lists keys in alphabetical order, so the ID starts with a number that gets
 * smaller as time passes. That puts the newest note first. The random end keeps
 * two notes saved in the same millisecond apart.
 */
function newNoteId(now: Date): string {
	const countdown = (36 ** 9 - 1 - now.getTime()).toString(36).padStart(9, "0");
	const random = crypto.randomUUID().slice(0, 6);
	return `n_${countdown}${random}`;
}

function makePreview(text: string): string {
	// Array.from counts whole characters, so an emoji is never cut in half.
	const characters = Array.from(text.replace(/[\s\p{Cc}]+/gu, " "));
	return characters.length <= PREVIEW_LENGTH
		? characters.join("")
		: `${characters.slice(0, PREVIEW_LENGTH).join("")}…`;
}
