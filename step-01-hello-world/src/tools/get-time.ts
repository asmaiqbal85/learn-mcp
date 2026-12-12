import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const getTimeInput = z.object({
	timezone: z
		.string()
		.trim()
		.min(1)
		.max(64)
		.optional()
		.describe(
			'An IANA time zone name, for example "Asia/Karachi" or "Europe/London". Leave it out for UTC. City names alone (like "Lahore") are not valid: use the zone that contains the city.',
		),
});

const getTimeOutput = z.object({
	timezone: z.string().describe("The IANA time zone used."),
	localTime: z.string().describe("The current date and time in that zone, readable by people."),
	utcIso: z.string().describe("The same moment in ISO 8601 format, in UTC."),
});

/** True when the runtime knows this IANA zone name. */
function isValidTimeZone(timezone: string): boolean {
	try {
		new Intl.DateTimeFormat("en-US", { timeZone: timezone });
		return true;
	} catch {
		return false;
	}
}

export function registerGetTime(server: McpServer): void {
	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Get the current date and time, in UTC or in a given IANA time zone. Use this when the user asks what time or date it is, anywhere in the world. Not for greeting people (use greet for that).",
			inputSchema: getTimeInput,
			outputSchema: getTimeOutput,
			annotations: {
				readOnlyHint: true,
				destructiveHint: false,
				// Not idempotent in result: the time changes on every call.
				idempotentHint: false,
				openWorldHint: false,
			},
		},
		async ({ timezone }) => {
			const zone = timezone ?? "UTC";

			// A clear, recoverable error the model can fix by retrying with a valid zone.
			if (!isValidTimeZone(zone)) {
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `"${zone}" is not a valid IANA time zone. Try a name like "Asia/Karachi", "America/New_York" or "UTC".`,
						},
					],
				};
			}

			const now = new Date();
			const localTime = new Intl.DateTimeFormat("en-GB", {
				timeZone: zone,
				dateStyle: "full",
				timeStyle: "long",
			}).format(now);

			const output = { timezone: zone, localTime, utcIso: now.toISOString() };
			return {
				content: [{ type: "text", text: `It is ${localTime} (${zone}).` }],
				structuredContent: output,
			};
		},
	);
}
