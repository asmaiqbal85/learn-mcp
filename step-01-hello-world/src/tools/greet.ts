import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// One Zod schema gives the TypeScript type, the runtime check and the JSON
// Schema the model reads. Keep it tight: required, trimmed, length-limited.
const greetInput = z.object({
	name: z
		.string()
		.trim()
		.min(1)
		.max(100)
		.describe("The person's name to greet, for example \"Asma\"."),
});

const greetOutput = z.object({
	greeting: z.string().describe("The friendly greeting for that person."),
});

export function registerGreet(server: McpServer): void {
	server.registerTool(
		"greet",
		{
			title: "Greet someone",
			// The description is a prompt for the model: say when to use the tool
			// and when not to, so it doesn't pick greet for a time question.
			description:
				"Say hello to a person by name. Use this when the user asks you to greet someone or say hi to them. Not for questions about the time or date (use get_time for those).",
			inputSchema: greetInput,
			outputSchema: greetOutput,
			annotations: {
				readOnlyHint: true,
				destructiveHint: false,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		async ({ name }) => {
			const output = { greeting: `Hello, ${name}! Welcome to Stockroom.` };
			return {
				content: [{ type: "text", text: output.greeting }],
				structuredContent: output,
			};
		},
	);
}
