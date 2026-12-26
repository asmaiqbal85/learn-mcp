import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import type { NotesStore } from "../src/notes-store.ts";

/**
 * DELIBERATELY BAD. Don't copy this, and don't register it in src/server.ts.
 *
 * It is a badly designed create_note, kept to compare with the good one in
 * src/tools/create-note.ts. COMPARISON.md explains each mistake.
 */
export function registerBadTool(server: McpServer, store: NotesStore): void {
	server.registerTool(
		"process", // Mistake 1: the name says nothing about notes or customers.
		{
			// Mistake 2: no title and no description.
			// Mistake 3: anything goes in, and no field is explained.
			inputSchema: z.object({ data: z.string(), type: z.string().optional() }),
			// Mistake 4: no annotations and no output schema.
		},
		async ({ data }) => {
			// Mistake 5: a wrong value is hidden instead of reported.
			await store.create({ customer: "unknown", text: data, tag: "other" });
			// Mistake 6: no ID comes back, so the note can't be opened or deleted next.
			return { content: [{ type: "text", text: "ok" }] };
		},
	);
}
