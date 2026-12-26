# A bad tool and a good tool, side by side

Both tools save a customer note. The bad one is [`bad-tool.ts`](bad-tool.ts) and is never connected to the server. The good one is [`create-note.ts`](../src/tools/create-note.ts).

The model never sees the code. It chooses a tool from its name, description and schema only.

|             | Bad: `process`                                | Good: `create_note`                                      | Why the good one is called correctly more often                                                    |
| ----------- | --------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Name        | Could mean anything                           | Says the action and the thing                            | Some clients search tool names for the user's words. "Note" matches `create_note`, never `process` |
| Description | Missing                                       | Says what it does, when to use it and what it can't do   | The model knows to use it for "write this down", and not to change an old note                     |
| Input       | `data` and `type`, any text                   | `customer`, `text` and `tag`, each explained and limited | The model knows what goes where. A missing customer is refused instead of saved                    |
| Choices     | `type` is free text                           | `tag` is a fixed list of six                             | "Call", "phone" and "calls" can't become three different tags                                      |
| Annotations | None                                          | Writes, but doesn't destroy                              | The app knows how careful to be. With no hints it has to assume the worst                          |
| Result      | `ok`                                          | The saved note with its ID                               | The model can open or delete that note next                                                        |
| Errors      | Hides them: every note is saved for "unknown" | Says what is wrong and what to do                        | The model can fix its call and try again                                                           |

## An example

A sales rep says: _"Note that I called Ali at Karachi Foods, he wants a price list on Friday."_

- **With `process`:** nothing in the name or schema mentions notes, so the model may not call it at all. If it does, it has to guess what `data` means, and the customer is saved as "unknown".
- **With `create_note`:** the model has a clear place for each part: `customer` "Karachi Foods", `text` "Called Ali, wants a price list on Friday" and `tag` `follow_up` or `call`.

This comparison is reasoning from the design. The five test prompts in Claude and ChatGPT check the good tools for real.
