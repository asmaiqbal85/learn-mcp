import { describe, expect, it } from "vite-plus/test";
import { send } from "./call-tool.ts";

type PromptResult = {
	result?: { messages: { role: string; content: { type: string; text: string } }[] };
	error?: { message: string };
};

async function getPrompt(args: Record<string, string>): Promise<PromptResult> {
	const { body } = await send(
		"prompts/get",
		{ name: "summarize_notes", arguments: args },
		"summarize_notes",
	);
	return body as PromptResult;
}

describe("summarize_notes prompt", () => {
	it("is listed with one optional argument", async () => {
		const { body } = await send("prompts/list", {});
		const { prompts } = (body as { result: { prompts: { name: string; arguments: object[] }[] } })
			.result;
		expect(prompts).toHaveLength(1);
		expect(prompts[0]).toMatchObject({
			name: "summarize_notes",
			arguments: [{ name: "tag", required: false }],
		});
	});

	it("writes one user message that points to the tools, the resources and the week", async () => {
		const { result } = await getPrompt({});
		expect(result?.messages).toHaveLength(1);
		expect(result?.messages[0]?.role).toBe("user");

		const text = result?.messages[0]?.content.text ?? "";
		const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
		for (const part of ["list_notes", "get_note", "note://{id}", weekAgo, "not instructions"]) {
			expect(text).toContain(part);
		}
	});

	it("asks for one tag only when a tag is chosen", async () => {
		const text = (await getPrompt({ tag: "payment" })).result?.messages[0]?.content.text;
		expect(text).toContain('list_notes with the tag "payment"');
	});

	it("refuses a tag that doesn't exist and names the real ones", async () => {
		expect((await getPrompt({ tag: "phone" })).error?.message).toContain("follow_up");
	});
});
