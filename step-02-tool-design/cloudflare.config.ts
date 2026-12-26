import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		// Each step deploys as its own Worker, so earlier steps stay live while graded.
		name: "learn-mcp-step-02",
		// The day this step was created, in UTC (a local date ahead of UTC is rejected).
		// Node.js compatibility needs no flag: it is on by default from 2026-08-04.
		compatibilityDate: "2026-12-26",
		entrypoint,
		env: {
			// The learn-mcp-step-02-notes namespace. The id is not a secret: it only works
			// with a signed-in Cloudflare account. Local dev and tests use a simulated KV.
			NOTES: bindings.kv({ id: "cd079c15d68b4bdbb0118884a1f8d918" }),
		},
	},
});
