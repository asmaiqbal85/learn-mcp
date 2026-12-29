import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { note, noteTag } from "../note-schema.ts";
import type { NotesStore } from "../notes-store.ts";

const createNoteInput = z.object({
	customer: z
		.string()
		.trim()
		.min(1, "customer can't be empty. Ask the user which customer the note is about.")
		.max(100, "customer can be at most 100 characters. Use the company's short name.")
		.describe('The customer the note is about, for example "Karachi Foods".'),
	text: z
		.string()
		.trim()
		.min(1, "text can't be empty. Ask the user what the note should say.")
		.max(2000, "text can be at most 2000 characters. Shorten it, or save it as two notes.")
		.describe('What happened, for example "Called Ali, wants a price list on Friday".'),
	tag: noteTag
		.default("other")
		.describe(
			"What kind of note it is. follow_up is for something still to do. Use other when nothing else fits.",
		),
});

export function registerCreateNote(
	server: McpServer,
	store: NotesStore,
	onNotesChanged: () => void,
): void {
	server.registerTool(
		"create_note",
		{
			title: "Save a customer note",
			description:
				"Create and save a new note about a customer. Use this when the user asks to add, save, write down or remember something about a customer, such as a call, a visit or an order. It always makes a new note and can't change an existing one.",
			inputSchema: createNoteInput,
			outputSchema: note,
			annotations: {
				readOnlyHint: false,
				// It only adds, so nothing the user already has can be lost.
				destructiveHint: false,
				// Calling it twice saves two notes.
				idempotentHint: false,
				openWorldHint: false,
			},
		},
		async (input) => {
			const saved = await store.create(input);
			onNotesChanged();
			return {
				content: [
					{
						type: "text",
						text: `Saved note ${saved.id} about ${saved.customer} (${saved.tag}). It can take up to a minute to show in list_notes everywhere.`,
					},
				],
				structuredContent: saved,
			};
		},
	);
}
