# Step 01: Hello World: My Notes

**Live MCP URL:** https://learn-mcp-step-01.aasmaiqbal85.workers.dev/mcp

Worker: `learn-mcp-step-01` on my own Cloudflare account. No sign-in yet (auth comes in step 4).

## What I built and the choices I made (in my own words)

Maine ek MCP server banaya aur us ke tests run kiye. Is MCP server ke tools abhi time batate hain aur greet karte hain. Maine ChatGPT aur Claude dono mein isko run karke check bhi kar liya.

Har request par naya server isliye banta hai kyun ke usko har koi use kar sakta hai, to usko pata hona chahiye ke mujhe kaun use kar raha hai.

Description durust hogi to model sahi tool ka istemal karega. Agar description ghalat hogi to model ghalat tool ko use karega aur ghalat answer karega.

Agar model samajh jaye ke main iska answer nahi kar sakta aur woh bata de ke main iska yeh jawab nahi de pa raha, to iska matlab hai woh theek kaam kar raha hai aur woh hallucinate nahi kar raha. Error mein sahi naam (jaise Asia/Karachi) bhi likha hota hai, is liye model dobara sahi naam se try kar sakta hai.

## Tools

| Tool | Input | Returns |
| --- | --- | --- |
| `greet` | `name` (required, 1 to 100 characters) | A greeting, as text and as `{ greeting }` |
| `get_time` | `timezone` (optional IANA name, such as `Asia/Karachi`; UTC when left out) | The current time, as text and as `{ timezone, localTime, utcIso }`. An unknown zone returns a clear error the model can fix |

Both tools are read-only (`readOnlyHint: true`), so Claude lists them as read-only tools and ChatGPT doesn't ask to confirm each call.

## How to run it

From `step-01-hello-world/`:

```powershell
npm install
npm run dev
```

The local server is at `http://localhost:5173/mcp`. To look at it, run `npx @modelcontextprotocol/inspector`, add a server with the transport `streamable-http` and that URL, connect, then open **Tools**.

## How to test it

```powershell
npm run typecheck
npm test
```

- `typecheck` generates the Worker types (`cf workers types`) and runs TypeScript 7 in strict mode, with no output files.
- `test` runs in the Workers runtime (`@cloudflare/vitest-plugin`). It sends 20 `greet` calls at the same time, each with a different name, and checks that every response has its own name. It also checks that any path other than `/mcp` returns 404.

## How to deploy it

```powershell
npx cf auth login
npm run deploy
```

`cf auth login` opens the browser, where I approve the sign-in myself. `npm run deploy` runs `cf deploy` and prints the `workers.dev` URL; the MCP endpoint is that URL plus `/mcp`.

## Tested in

- **Inspector:** both tools listed and called, locally and on the live URL.
- **Claude:** added as a custom connector (no sign-in); Claude called `greet` (see `claude.png`).
- **ChatGPT:** added as a custom MCP server plugin (no authentication); ChatGPT called `greet` (see `chatgpt.png`).

## Reflection

- **What I learned:** Aaj maine pehli baar MCP banana seekha, aur custom connector ko connect karna seekha.
- **What was hard and how I got past it:** Mere khayal mein hard to kuch bhi nahi tha, lekin zahir hai saare steps mere liye naye the, is liye mujhe Claude se kaafi help leni padi ke aage kya karna hai. Main Cloudflare login par atki thi, aur Inspector mein thodi si. Maine cheezein step by step poochhin, phir unko follow karke kiya.
- **What I will learn next on my own:** Mera irada hai ke jo project main bana chuki hoon, us ke liye apna MCP bhi banaun. Aaj ke step mein samajh sab kuch aa gaya, lekin thodi tension hai ke apne project mein yeh cheezein dobara khud kaise bana paungi, kyun ke yahan GitHub ki repo thi jisko maine follow kiya. Allah kare mere liye aasaan ho.
