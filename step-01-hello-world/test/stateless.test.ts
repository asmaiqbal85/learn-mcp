import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";

// The 2026-07-28 spec has no initialize handshake and no session: every
// request carries its own protocol version, client info and capabilities.
const PROTOCOL_VERSION = "2026-07-28";

/** Sends one self-describing tools/call request straight to the Worker. */
async function callTool(id: number, tool: string, args: Record<string, unknown>) {
	const response = await exports.default.fetch("http://localhost/mcp", {
		method: "POST",
		headers: {
			// A real client always sends Host. The handler checks it on localhost
			// (DNS-rebinding protection) and answers 403 without it.
			Host: "localhost",
			"Content-Type": "application/json",
			Accept: "application/json, text/event-stream",
			"MCP-Protocol-Version": PROTOCOL_VERSION,
			"Mcp-Method": "tools/call",
			"Mcp-Name": tool,
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method: "tools/call",
			params: {
				name: tool,
				arguments: args,
				_meta: {
					"io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
					"io.modelcontextprotocol/clientInfo": { name: "stateless-test", version: "1.0.0" },
					"io.modelcontextprotocol/clientCapabilities": {},
				},
			},
		}),
	});
	expect(response.status).toBe(200);
	return (await response.json()) as {
		id: number;
		result: { structuredContent: { greeting: string } };
	};
}

describe("stateless server", () => {
	it("keeps 20 concurrent greet calls apart: each response has its own name", async () => {
		const names = Array.from({ length: 20 }, (_, i) => `User${i + 1}`);

		// Fire all 20 at once, so any shared module-level state would show up as
		// one caller getting another caller's greeting.
		const responses = await Promise.all(
			names.map((name, i) => callTool(i + 1, "greet", { name })),
		);

		responses.forEach((body, i) => {
			expect(body.id).toBe(i + 1);
			expect(body.result.structuredContent.greeting).toBe(
				`Hello, ${names[i]}! Welcome to Stockroom.`,
			);
		});
	});

	it("returns 404 for any path other than /mcp", async () => {
		const response = await exports.default.fetch("http://localhost/");
		expect(response.status).toBe(404);
	});
});
