import { exports } from "cloudflare:workers";
import { expect } from "vite-plus/test";

// The 2026-07-28 spec has no initialize handshake and no session: every
// request carries its own protocol version, client info and capabilities.
const PROTOCOL_VERSION = "2026-07-28";

export type ToolResult = {
	isError?: boolean;
	content: { type: string; text: string }[];
	// Each tool has its own shape, so a test names the one it expects.
	structuredContent?: unknown;
};

/** Builds one self-describing JSON-RPC request, as a client would. */
export function mcpRequest(method: string, params: Record<string, unknown>, name?: string) {
	return new Request("http://localhost/mcp", {
		method: "POST",
		headers: {
			// A real client always sends Host. The handler checks it on localhost
			// (DNS-rebinding protection) and answers 403 without it.
			Host: "localhost",
			"Content-Type": "application/json",
			Accept: "application/json, text/event-stream",
			"MCP-Protocol-Version": PROTOCOL_VERSION,
			"Mcp-Method": method,
			...(name ? { "Mcp-Name": name } : {}),
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id: 1,
			method,
			params: {
				...params,
				_meta: {
					"io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
					"io.modelcontextprotocol/clientInfo": { name: "notes-test", version: "1.0.0" },
					"io.modelcontextprotocol/clientCapabilities": {},
				},
			},
		}),
	});
}

export async function send(method: string, params: Record<string, unknown>, name?: string) {
	const response = await exports.default.fetch(mcpRequest(method, params, name));
	return { status: response.status, body: await response.json() };
}

/** Sends one tools/call request straight to the Worker, as a client would. */
export async function callTool(name: string, args: Record<string, unknown>): Promise<ToolResult> {
	const { status, body } = await send("tools/call", { name, arguments: args }, name);
	expect(status, JSON.stringify(body)).toBe(200);
	return (body as { result: ToolResult }).result;
}

export async function listTools() {
	const { body } = await send("tools/list", {});
	return (
		body as {
			result: {
				tools: {
					name: string;
					description?: string;
					annotations?: Record<string, boolean>;
					outputSchema?: object;
				}[];
			};
		}
	).result.tools;
}
