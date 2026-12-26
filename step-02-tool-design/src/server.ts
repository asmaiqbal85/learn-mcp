import { env } from "cloudflare:workers";
import { McpServer } from "@modelcontextprotocol/server";
import { NotesStore } from "./notes-store.ts";
import { registerCreateNote } from "./tools/create-note.ts";
import { registerDeleteNote } from "./tools/delete-note.ts";
import { registerGetNote } from "./tools/get-note.ts";
import { registerListNotes } from "./tools/list-notes.ts";

/**
 * The factory: builds a brand-new MCP server for ONE request.
 *
 * createMcpHandler calls this on every request, so nothing a request does can
 * leak into the next one. The notes live in Workers KV (the NOTES binding),
 * never in this Worker's memory (book lesson 17.4).
 */
export function createServer(): McpServer {
	const server = new McpServer({
		name: "learn-mcp-step-02",
		version: "0.2.0",
	});

	const store = new NotesStore(env.NOTES);

	registerListNotes(server, store);
	registerGetNote(server, store);
	registerCreateNote(server, store);
	registerDeleteNote(server, store);

	return server;
}
