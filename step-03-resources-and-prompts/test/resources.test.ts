import { createExecutionContext } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vite-plus/test";
import worker from "../src/index.ts";
import type { Note } from "../src/note-schema.ts";
import { callTool, mcpRequest, send } from "./call-tool.ts";

type Listed = { uri: string; title: string; description: string; mimeType: string };
type Read = { contents: { uri: string; text: string }[]; ttlMs?: number; cacheScope?: string };

async function createNote(customer: string, text: string, tag: string): Promise<Note> {
	return (await callTool("create_note", { customer, text, tag })).structuredContent as Note;
}

async function listResources(): Promise<Listed[]> {
	const { body } = await send("resources/list", {});
	return (body as { result: { resources: Listed[] } }).result.resources;
}

async function readResource(uri: string) {
	const { body } = await send("resources/read", { uri }, uri);
	return body as { result?: Read; error?: { code: number; message: string } };
}

beforeEach(async () => {
	const { keys } = await env.NOTES.list();
	await Promise.all(keys.map(({ name }) => env.NOTES.delete(name)));
});

describe("notes as resources", () => {
	it("lists each note with a title a person can recognise", async () => {
		const note = await createNote("Karachi Foods", "Will pay on Friday.", "follow_up");
		expect(await listResources()).toEqual([
			expect.objectContaining({
				uri: `note://${note.id}`,
				title: `Karachi Foods: follow up, ${note.createdAt.slice(0, 10)}`,
				description: "Will pay on Friday.",
				mimeType: "text/plain",
			}),
		]);
	});

	it("offers the note://{id} template", async () => {
		const { body } = await send("resources/templates/list", {});
		expect(JSON.stringify(body)).toContain('"uriTemplate":"note://{id}"');
	});

	it("reads the note's full text at its URI, for this caller only", async () => {
		const text = "Wants 50 cartons of tea. ".repeat(20).trim();
		const note = await createNote("Lahore Traders", text, "visit");
		const { result } = await readResource(`note://${note.id}`);
		expect(result?.contents).toEqual([{ uri: `note://${note.id}`, mimeType: "text/plain", text }]);
		expect(result).toMatchObject({ ttlMs: 0, cacheScope: "private" });
	});

	it("drops a deleted note from the list and stops serving it", async () => {
		const note = await createNote("Karachi Foods", "Old note", "other");
		await callTool("delete_note", { id: note.id });
		expect(await listResources()).toEqual([]);
		expect((await readResource(`note://${note.id}`)).error?.message).toContain("not found");
	});

	it("answers a badly formed ID as not found", async () => {
		expect((await readResource("note://everything")).error?.message).toContain("not found");
	});
});

describe("list-changed notifications", () => {
	// Workers forbids one request from touching another request's stream inside the
	// test runner, so this test calls the Worker directly and stays in one context.
	const call = (method: string, params: Record<string, unknown>, name?: string) =>
		worker.fetch(mcpRequest(method, params, name) as never, env, createExecutionContext());

	it("tells a listening client when a note is created and when it is deleted", async () => {
		const response = await call("subscriptions/listen", {
			notifications: { resourcesListChanged: true },
		});
		const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
		const nextMessage = async () => (await reader.read()).value;
		expect(await nextMessage()).toContain("notifications/subscriptions/acknowledged");

		const created = await call(
			"tools/call",
			{ name: "create_note", arguments: { customer: "Karachi Foods", text: "Hello" } },
			"create_note",
		);
		const { result } = (await created.json()) as { result: { structuredContent: Note } };
		expect(await nextMessage()).toContain("notifications/resources/list_changed");

		await call(
			"tools/call",
			{ name: "delete_note", arguments: { id: result.structuredContent.id } },
			"delete_note",
		);
		expect(await nextMessage()).toContain("notifications/resources/list_changed");

		await reader.cancel();
	});
});
