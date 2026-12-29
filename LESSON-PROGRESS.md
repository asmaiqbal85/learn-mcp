# Lesson progress (a bookmark, not graded)

- **Step:** 03, Resources and Prompts (opened 2026-12-29). Steps 00, 01 and 02 are done and tagged. The learner moves to a new Claude account on 2026-12-30, so earlier chats are not visible.
- **Last piece finished:** code, 29 tests, deploy, ChatGPT test, teacher talk, reflection and hours. Pushed in commit a7c8b05, not tagged.
- **Next, to finish step 03:**
  1. She adds the custom connector `learn-mcp-step-03` in her own Claude account, no sign-in: https://learn-mcp-step-03.aasmaiqbal85.workers.dev/mcp
  2. Test in Claude: save and read a note, then look for the notes (resources) and `summarize_notes` (prompt) in the + and / menus.
  3. Save the cropped screenshot as `claude.png`, and fill in the empty **Claude.** line under Testing in the step's `NOTES.md`.
  4. Delete the made-up Karachi Foods note, run the work-checker for step 03, then she commits, tags `step-03-done` and pushes.
- **After that:** step 04 (sign-in). She is looking forward to it.
- **Check again later:** many copies of the server, so memory isn't shared; only a person starts an MCP prompt; list_changed only says "changed"; the AI picks the tools, not "MCP".
- **How we work:** simple English, one small step at a time, say exactly which window or button. Claude edits and tests; she runs `cf` sign-in, KV create and deploy in PowerShell, and does all Git work in GitHub Desktop.
- **Known:** npm audit reports vite-plus (dev tool only). A newer version conflicted with other packages, so it was left. Don't use `npm audit fix --force` or `--host`.
