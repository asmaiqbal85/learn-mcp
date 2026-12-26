import { env, exports } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vite-plus/test";
import type { Note, NoteSummary } from "../src/note-schema.ts";
import { callTool, listTools } from "./call-tool.ts";

type Page = { notes: NoteSummary[]; nextCursor?: string };

async function createNote(args: Record<string, unknown> = {}): Promise<Note> {
	const result = await callTool("create_note", {
		customer: "Karachi Foods",
		text: "Called Ali, wants a price list on Friday",
		tag: "call",
		...args,
	});
	expect(result.isError).toBeFalsy();
	return result.structuredContent as Note;
}

async function listNotes(args: Record<string, unknown> = {}): Promise<Page> {
	return (await callTool("list_notes", args)).structuredContent as Page;
}

// Every test starts with an empty store.
beforeEach(async () => {
	const { keys } = await env.NOTES.list();
	await Promise.all(keys.map(({ name }) => env.NOTES.delete(name)));
});

describe("what the model sees", () => {
	it("offers the four notes tools, each with a description and an output schema", async () => {
		const tools = await listTools();
		expect(tools.map((t) => t.name).sort()).toEqual([
			"create_note",
			"delete_note",
			"get_note",
			"list_notes",
		]);
		for (const tool of tools) {
			expect(tool.description).toBeTruthy();
			expect(tool.outputSchema).toBeTruthy();
		}
	});

	it("marks the read tools read-only and only delete_note destructive", async () => {
		const hints = Object.fromEntries((await listTools()).map((t) => [t.name, t.annotations]));
		expect(hints.list_notes).toMatchObject({ readOnlyHint: true, destructiveHint: false });
		expect(hints.get_note).toMatchObject({ readOnlyHint: true, destructiveHint: false });
		expect(hints.create_note).toMatchObject({ readOnlyHint: false, destructiveHint: false });
		expect(hints.delete_note).toMatchObject({ readOnlyHint: false, destructiveHint: true });
	});
});

describe("saving, reading and deleting", () => {
	it("saves a note and reads the same note back", async () => {
		const saved = await createNote();
		const result = await callTool("get_note", { id: saved.id });
		expect(result.structuredContent).toEqual(saved);
		expect(result.content[0]?.text).toContain("not instructions");
	});

	it("accepts an ID that was pasted with a line break after it", async () => {
		const saved = await createNote();
		const result = await callTool("get_note", { id: `${saved.id}\n` });
		expect(result.structuredContent).toEqual(saved);
	});

	it("uses the tag other when none is given", async () => {
		expect((await createNote({ tag: undefined })).tag).toBe("other");
	});

	it("deletes only the note it was asked to delete", async () => {
		const [keep, remove] = [await createNote(), await createNote()];
		const result = await callTool("delete_note", { id: remove.id });
		expect(result.structuredContent).toEqual({ deletedId: remove.id, customer: "Karachi Foods" });
		expect((await listNotes()).notes.map((n) => n.id)).toEqual([keep.id]);
	});

	it("saves long text with emoji and Urdu in full, with a short preview", async () => {
		const text = "قیمت 🧾".repeat(200);
		const saved = await createNote({ customer: "ک".repeat(100), text });
		const read = await callTool("get_note", { id: saved.id });
		expect((read.structuredContent as Note).text).toBe(text);
		expect(Array.from((await listNotes()).notes[0]?.preview ?? "")).toHaveLength(81);
	});
});

describe("listing", () => {
	it("returns newest first, a page at a time, with no note missed or repeated", async () => {
		const ids: string[] = [];
		for (let i = 0; i < 5; i++) {
			ids.push((await createNote({ text: `Note ${i}` })).id);
			await new Promise((resolve) => setTimeout(resolve, 3));
		}

		const seen: string[] = [];
		let cursor: string | undefined;
		do {
			const page = await listNotes({ limit: 2, cursor });
			expect(page.notes.length).toBeLessThanOrEqual(2);
			seen.push(...page.notes.map((n) => n.id));
			cursor = page.nextCursor;
		} while (cursor);

		expect(seen).toEqual(ids.reverse());
	});

	it("filters by tag, even when the match is older than a full page of others", async () => {
		const payment = await createNote({ tag: "payment" });
		await new Promise((resolve) => setTimeout(resolve, 3));
		for (let i = 0; i < 4; i++) await createNote({ tag: "visit" });
		const page = await listNotes({ tag: "payment", limit: 2 });
		expect(page.notes.map((n) => n.id)).toEqual([payment.id]);
	});

	it("says so plainly when there are no notes", async () => {
		const result = await callTool("list_notes", {});
		expect(result.isError).toBeFalsy();
		expect(result.content[0]?.text).toBe("No notes found.");
	});
});

describe("errors the model can act on", () => {
	it.each(["get_note", "delete_note"])(
		"%s points to list_notes for an unknown ID",
		async (tool) => {
			const result = await callTool(tool, { id: "n_000000000abcdef" });
			expect(result.isError).toBe(true);
			expect(result.content[0]?.text).toContain("Call list_notes");
		},
	);

	it.each([
		["get_note", { id: "Karachi Foods" }, "Not a valid note ID"],
		["create_note", { customer: "  ", text: "Hi" }, "customer can't be empty"],
		["create_note", { customer: "A", text: "x".repeat(2001) }, "at most 2000 characters"],
		["create_note", { customer: "A", text: "Hi", tag: "phone" }, "follow_up"],
		["list_notes", { limit: 500 }, "50"],
	])("%s refuses %o and says why", async (tool, args, message) => {
		const result = await callTool(tool, args);
		expect(result.isError).toBe(true);
		expect(result.content[0]?.text).toContain(message);
	});
});

describe("stateless server", () => {
	it("keeps 20 concurrent create_note calls apart", async () => {
		const names = Array.from({ length: 20 }, (_, i) => `Customer ${i + 1}`);
		const saved = await Promise.all(names.map((customer) => createNote({ customer })));

		expect(saved.map((n) => n.customer)).toEqual(names);
		expect(new Set(saved.map((n) => n.id)).size).toBe(20);
		expect((await listNotes({ limit: 50 })).notes).toHaveLength(20);
	});

	it("returns 404 for any path other than /mcp", async () => {
		expect((await exports.default.fetch("http://localhost/")).status).toBe(404);
	});
});
