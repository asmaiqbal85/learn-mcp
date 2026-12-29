import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { noteId } from "../note-schema.ts";
import type { NotesStore } from "../notes-store.ts";
import { noteNotFound } from "../tool-errors.ts";

const deleteNoteInput = z.object({
	id: noteId.describe("The ID of the one note to delete, from list_notes or create_note."),
});

const deleteNoteOutput = z.object({
	deletedId: noteId.describe("The ID of the note that was deleted."),
	customer: z.string().describe("The customer the deleted note was about."),
});

export function registerDeleteNote(
	server: McpServer,
	store: NotesStore,
	onNotesChanged: () => void,
): void {
	server.registerTool(
		"delete_note",
		{
			title: "Delete a customer note",
			description:
				"Permanently delete one saved customer note by its ID. This can't be undone. Use this only when the user asks to delete or remove a specific note. If you don't have the ID, use list_notes to find it.",
			inputSchema: deleteNoteInput,
			outputSchema: deleteNoteOutput,
			annotations: {
				readOnlyHint: false,
				// Tells Claude and ChatGPT that data is lost, so they can ask the user first.
				destructiveHint: true,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		async ({ id }) => {
			// KV's delete succeeds even for a missing key, so check first. Otherwise
			// the model would tell the user a wrong ID had been deleted.
			const found = await store.get(id);
			if (!found) return noteNotFound(id);

			await store.delete(id);
			onNotesChanged();
			return {
				content: [{ type: "text", text: `Deleted note ${id} about ${found.customer}.` }],
				structuredContent: { deletedId: id, customer: found.customer },
			};
		},
	);
}
