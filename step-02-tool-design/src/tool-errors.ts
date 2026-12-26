import type { CallToolResult } from "@modelcontextprotocol/server";

/**
 * An error the model can read and act on. Throwing would give it a dead end;
 * this says what went wrong and what to do next (book lesson 17.3).
 */
export function toolError(text: string): CallToolResult {
	return { isError: true, content: [{ type: "text", text }] };
}

export function noteNotFound(id: string): CallToolResult {
	return toolError(
		`No note has the ID "${id}". It may have been deleted, or saved less than a minute ago. Call list_notes to find the right ID, then try again.`,
	);
}
