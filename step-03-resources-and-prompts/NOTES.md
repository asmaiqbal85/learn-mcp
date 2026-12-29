# Step 03 notes: Resources and Prompts

Live server: https://learn-mcp-step-03.aasmaiqbal85.workers.dev/mcp
Route: FDE Hackathon
Hours: in class 0 · at home 3 · total 3

## What I built and how to run it

In step 3 I added two things to my notes server: resources and a prompt.

From `step-03-resources-and-prompts/`:

```powershell
npm install
npm run dev         # local server at http://localhost:5173/mcp
npm run typecheck
npm test
npm run deploy
```

To watch the list-changed notification, run these in two windows while `npm run dev` is running. The first one listens, the second one saves a note:

```powershell
curl.exe -sN http://localhost:5173/mcp -H "@curl/headers.txt" -H "Mcp-Method: subscriptions/listen" -d "@curl/listen.json"
curl.exe -s http://localhost:5173/mcp -H "@curl/headers.txt" -H "Mcp-Method: tools/call" -H "Mcp-Name: create_note" -d "@curl/create-note.json"
```

The notification only says that the list changed, so the app has to ask for the list again. It reaches only the clients that hold a `subscriptions/listen` stream open on the same copy of the server. That is fine here, because a client that misses it still gets the right list the next time it asks.

## My decisions

- **Names in the attach menu, not IDs.** An ID is good for the computer, but for a person the name is important to understand whom the note belongs to. Two notes can be about one customer, so the title also shows the tag and the date.
- **What the summary asks for.** I chose the customer name, the ID, the tag and the issue. The last 7 days and a "Still to do" list were added to that.
- **I kept `get_note`.** The tool and the resource both read a note, but each has its own task, so I didn't want to delete it.

## Tool, resource or prompt?

| Feature | What it is | Who picks it | Why |
| --- | --- | --- | --- |
| `list_notes` | Tool | The model | Claude needs it to find notes while it answers |
| `get_note` | Tool | The model | Claude needs a way to read a full note by itself. The prompt's instructions use it too |
| `create_note` | Tool | The model | It changes data, and a resource can only be read |
| `delete_note` | Tool | The model, and the app can ask the user first | It changes data, so it is marked destructive |
| `note://{id}` | Resource | The user or the app | A rep can attach the exact note, so nobody has to guess which one he means |
| `summarize_notes` | Prompt | The user | A manager sends the same full message every week with one click |

Why not make everything a tool? Not everything should be used only by the AI. Sometimes the user wants to choose, so we need tools, resources and prompts, each for its own purpose.

Nothing has to move now. `summarize_notes` could become a skill in step 10.

## Why MCP prompts are rarely used today

A prompt works only when a person remembers it and clicks it. If a manager is in a hurry and just types "give me this week's customer summary", the prompt isn't used. If the same instructions are a skill, the AI can choose it by itself.

| | Prompt | Skill (step 10) |
| --- | --- | --- |
| Who picks it | The user, from a menu | The model, when it fits the request |
| When it loads | Only when it is clicked | When the task needs it |
| Across clients | Every app shows prompts in its own way, and some don't show them | It doesn't need a menu, so it depends less on how an app looks |

## Testing

**ChatGPT (29 December 2026, Free plan, in the browser).** The tools work: ChatGPT saved a note and read it back. It asked for permission before saving, because the note was about a payment. I found no way to pick a resource or a prompt: the `+` menu, `/summarize` and `@Karachi` showed neither the notes nor `summarize_notes`. The fallback is to send the prompt's request by hand with the plugin selected. A shortened version of it gave the right summary through the tools (see `chatgpt.png`).

**MCP Inspector.** It shows everything ChatGPT doesn't: the notes as resources by customer, tag and date (`inspector-resource.png`), and the prompt with its message (`inspector-prompt.png`). The Inspector shows only the prompt's message and no summary, because it has no AI in it.

**Claude.**

## Practice

Practice:

## Reflection

- What I learned: how tools, prompts and resources work. The AI selects a tool, but I can select prompts and resources myself when I want to use them.
- What was hard, and how I got past it: I feel very good today, and most of it was easy. Using multiple PowerShell windows was really confusing. I sent screenshots and asked which window was which.
- What I will learn next on my own: how a connector can use auth, so that people connect with a login.
