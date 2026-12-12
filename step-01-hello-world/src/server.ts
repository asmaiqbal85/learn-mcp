import { McpServer } from "@modelcontextprotocol/server";
import { registerGetTime } from "./tools/get-time.ts";
import { registerGreet } from "./tools/greet.ts";

/**
 * The factory: builds a brand-new MCP server for ONE request.
 *
 * createMcpHandler calls this on every request, so nothing a request does can
 * leak into the next one. Tools are registered here, inside the factory, never
 * on a server kept at module level (book lesson 17.4).
 */
export function createServer(): McpServer {
	const server = new McpServer({
		name: "learn-mcp-step-01",
		version: "0.1.0",
	});

	registerGreet(server);
	registerGetTime(server);

	return server;
}
