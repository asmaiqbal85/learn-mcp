import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server.ts";

// Created once, when the Worker starts. It holds no request data: for every
// request it calls createServer() to get a fresh MCP server.
//
// The handler also owns the open subscriptions/listen streams, so it is the one
// that can tell listening clients that the list of note resources has changed.
const mcpHandler = createMcpHandler(
	() => createServer({ onNotesChanged: () => mcpHandler.notify.resourcesChanged() }),
	{ route: "/mcp" },
);

export default {
	fetch(request, env, ctx): Promise<Response> | Response {
		const { pathname } = new URL(request.url);

		if (pathname === "/mcp") {
			return mcpHandler(request, env, ctx);
		}

		return new Response("Not found. The MCP endpoint is /mcp.", { status: 404 });
	},
} satisfies ExportedHandler;
