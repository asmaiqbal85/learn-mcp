import {
	type McpServer,
	type Resource,
	ResourceNotFoundError,
	ResourceTemplate,
} from "@modelcontextprotocol/server";
import { noteId, type NoteSummary } from "../note-schema.ts";
import type { NotesStore } from "../notes-store.ts";

/** The attach menu shows the newest notes only. Older ones still open by their URI. */
const MAX_LISTED = 50;

/**
 * Publishes every note at its own address, note://{id}. The model picks tools;
 * a resource is picked by the user (or the app), who attaches it to the chat.
 */
export function registerNoteResources(server: McpServer, store: NotesStore): void {
	server.registerResource(
		"note",
		new ResourceTemplate("note://{id}", {
			list: async () => {
				const { notes } = await store.list({ limit: MAX_LISTED });
				return { resources: notes.map(toResource) };
			},
		}),
		{
			title: "Customer note",
			description: "One saved customer note, by its ID. The content is the note's full text.",
			mimeType: "text/plain",
			// Notes are a company's own data, so no shared cache may keep a copy, and
			// a deleted note must not live on in a saved one.
			cacheHint: { ttlMs: 0, cacheScope: "private" },
		},
		async (uri, { id }) => {
			// The URI comes from outside, so its ID gets the same check as a tool's input.
			const parsed = noteId.safeParse(id);
			const note = parsed.success ? await store.get(parsed.data) : null;
			if (!note) throw new ResourceNotFoundError(uri.href);

			return { contents: [{ uri: uri.href, mimeType: "text/plain", text: note.text }] };
		},
	);
}

/** What a person sees in the attach menu: names they know, never a bare ID. */
function toResource({ id, customer, tag, createdAt, preview }: NoteSummary): Resource {
	return {
		uri: `note://${id}`,
		name: id,
		title: `${customer}: ${tag.replace("_", " ")}, ${createdAt.slice(0, 10)}`,
		description: preview,
		mimeType: "text/plain",
	};
}
