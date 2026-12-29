import { env } from "cloudflare:workers";
import { McpServer } from "@modelcontextprotocol/server";
import { NotesStore } from "./notes-store.ts";
import { registerSummarizeNotes } from "./prompts/summarize-notes.ts";
import { registerNoteResources } from "./resources/notes.ts";
import { registerCreateNote } from "./tools/create-note.ts";
import { registerDeleteNote } from "./tools/delete-note.ts";
import { registerGetNote } from "./tools/get-note.ts";
import { registerListNotes } from "./tools/list-notes.ts";

type ServerOptions = {
	/** Called after a note is created or deleted, so clients can refresh their list. */
	onNotesChanged: () => void;
};

/**
 * The factory: builds a brand-new MCP server for ONE request.
 *
 * createMcpHandler calls this on every request, so nothing a request does can
 * leak into the next one. The notes live in Workers KV (the NOTES binding),
 * never in this Worker's memory (book lesson 17.4).
 */
export function createServer({ onNotesChanged }: ServerOptions): McpServer {
	const server = new McpServer({
		name: "learn-mcp-step-03",
		version: "0.3.0",
	});

	const store = new NotesStore(env.NOTES);

	registerListNotes(server, store);
	registerGetNote(server, store);
	registerCreateNote(server, store, onNotesChanged);
	registerDeleteNote(server, store, onNotesChanged);

	registerNoteResources(server, store);
	registerSummarizeNotes(server);

	return server;
}
