import { z } from "zod";

// One Zod schema per idea, shared by every tool. Each one gives the TypeScript
// type, the runtime check and the JSON Schema the model reads.

/** A fixed list, so the model can't invent "Call", "phone" and "calls" for one thing. */
export const noteTag = z.enum(["call", "visit", "order", "payment", "follow_up", "other"]);

export const noteId = z
	.string()
	// A copied ID often brings a space or a line break with it.
	.trim()
	.regex(
		/^n_[0-9a-z]{15}$/,
		'Not a valid note ID. IDs start with "n_" and come from list_notes or create_note. Call list_notes to find the right one.',
	);

export const noteSummary = z.object({
	id: noteId.describe("The note's ID. Pass it to get_note or delete_note."),
	customer: z.string().describe("The customer the note is about."),
	tag: noteTag.describe("What kind of note it is."),
	createdAt: z.string().describe("When the note was saved, in ISO 8601 format, in UTC."),
	preview: z.string().describe("The start of the note's text. Use get_note for all of it."),
});

export const note = noteSummary.omit({ preview: true }).extend({
	text: z.string().describe("The note's full text, as the sales rep wrote it."),
});

export type NoteTag = z.infer<typeof noteTag>;
export type NoteSummary = z.infer<typeof noteSummary>;
export type Note = z.infer<typeof note>;
