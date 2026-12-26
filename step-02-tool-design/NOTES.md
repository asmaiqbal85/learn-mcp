# Step 02 notes: Designing Good Tools

Live server: https://learn-mcp-step-02.aasmaiqbal85.workers.dev/mcp
Route: FDE Hackathon
Hours: in class 0 · at home 3 · total 3

## What I built and how to run it

Today I built my step 02 MCP server. It can read, write, list and delete customer notes.

From `step-02-tool-design/`:

```powershell
npm install
npm run dev         # local server at http://localhost:5173/mcp
npm run typecheck
npm test
npm run deploy
```

## My decisions

**Why the notes are in KV:** KV is a place of storage. It is not local, and it is not in memory. Memory is temporary, so the notes would disappear.

**Why four tools and not one:** they perform different jobs, and one tool is for one job.

## Tool selection test

| What I asked | Tool I expected | Claude picked | ChatGPT picked |
| --- | --- | --- | --- |
| Please write down that I visited Lahore Traders today and they want 50 cartons of tea. | `create_note` | `create_note` | `create_note` |
| What do I have written down about my customers? | `list_notes` | `list_notes` | `list_notes`, then `get_note` |
| Which customers have I made visit notes for? | `list_notes` | `list_notes` | `list_notes` |
| Open the Lahore Traders one and show me everything it says. | `get_note` | `get_note` | `get_note` |
| I don't need the Lahore Traders note any more, get rid of it. | `delete_note` | `delete_note` | `delete_note` |

In Claude, prompt 3 was asked in a new chat. In the same chat as prompt 2, Claude answered it from the earlier result without calling a tool. In the new chat it called `list_notes` twice, first with the tag `visit`.

In ChatGPT, the plugin has to be selected with `@` in every message. Without it, ChatGPT answered prompt 2 from the chat and not from the server, so prompts 2 and 3 were asked again in new chats. ChatGPT shows a short description of each call, not the tool name, so its column is read from those descriptions. It asked for permission before `delete_note` (see `chatgpt-2.png`), but not before `create_note`.

## Practice

Practice:

## Reflection

- What I learned: how to make an MCP server to solve a real-world problem. I also learned that everything is possible: if anybody wants to do something, they can do it.
- What was hard, and how I got past it: testing the tools was really hard, but I did it carefully. I pasted the ID in the wrong place, but finally reached the correct place.
- What I will learn next on my own: I want to make an MCP for my own project.
