# Step 00: Readiness Check: My Notes

Step 00 deploys nothing, so there is no live `/mcp` URL for this step.

## Tool versions

| Tool | Version |
| --- | --- |
| Node.js | v24.22.3 (24.22.1 or later required) |
| npm | 11.19.1 |
| git | 2.47.1.windows.2 |
| Wrangler (`npx wrangler --version`) | 4.172.1 |

My fork: `origin` = `asmaiqbal85/learn-mcp`, `upstream` = `panaversity/learn-mcp` (for syncing only).

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Yes: forked and cloned in GitHub Desktop; I commit, tag `step-00-done` and push this file myself | Nothing extra |
| 2. The terminal | Yes | Nothing extra |
| 3. Reading TypeScript | Yes | Nothing extra (learned what a promise is during the check) |
| 4. HTTP, JSON and APIs | Yes | Nothing extra |
| 5. SQL basics | Yes | Nothing extra |
| 6. Keeping secrets safe | Yes | Nothing extra |
| 7. Working with Claude | Yes, in the **Code** tab of Claude Desktop (fallback), not a Claude project | Nothing extra |

## My answers, in my own words

**Check 2, the terminal.** `$env:` se set kiya hua environment variable sirf usi terminal window mein rehta hai jahan usay set kiya, jaise ek kamre ki whiteboard. Naye terminal mein woh set hi nahi hua, is liye wahan echo ne kuch print nahi kiya. Is liye secrets .dev.vars file mein rakhte hain, jo computer pe save rehti hai lekin GitHub pe nahi jaati.

**Check 3, reading TypeScript.**
1. `{ ok: false, message: "sku and a positive whole quantity are required" }`. 2.5 poora (whole) number nahi hai, is liye `.int()` rule fail hota hai aur function wahin ruk jata hai.
2. `fetch` internet pe stock service se jawab mangwata hai, jis mein waqt lagta hai. `await` jawab aane tak rukta hai, taake `res` mein asal jawab ho.
3. `{ ok: false, message: "Stock service answered 404" }`

**Check 4, HTTP and JSON.** Status `200` (`HTTP/1.1 200 OK`), `content-type: application/json; charset=utf-8`, `"default_branch": "main"`. Repo na hota to `404 Not Found`.

**Check 5, SQL.** Sirf 1 row: `Karachi Foods | 500`. `WHERE o.total > 100` grouping se pehle chalta hai, is liye 50 wala order jodne se pehle hi hat gaya aur Lahore Traders result mein nahi aaya. (Grouping ke baad filter ke liye `HAVING`.) Primary keys: `customers.id`, `orders.id`. Foreign key: `orders.customer_id`, jo `customers.id` ki taraf ishara karta hai.

**Check 6, secrets.** Local: `.dev.vars` (jab `npm run dev` chalta hai). Production: `npx wrangler secret put NEON_URL`. `.gitignore` line 11: `.dev.vars` (saath `.dev.vars.*` aur `!.dev.vars.example`). Key public fork pe push ho jaye to sab se pehle key rotate karein: purani cancel, nayi banayein, kyun ke koi bhi copy kar chuka ho sakta hai aur sirf commit delete karna kaafi nahi.

**Check 7, working with Claude.** Main Code tab use kar rahi hoon, Claude project nahi banaya, deadline ki wajah se. Pehle message mein "never commit or push" rule diya. `/build-mcp-server` skill khud chalayi: jawab tha remote streamable-HTTP server. Remote HTTP is liye, kyun ke Claude aur ChatGPT ke users internet par ek hi URL se server tak pahunchte hain. Agar server har user ke computer par hota to har user ko khud install karna padta. GitHub Desktop ka Changes tab khaali tha, koi file edit nahi hui. Claude ki permissions app ki settings se mila kar dekhin.

## Reflection

- **What I learned:** ek terminal mein set kiya environment variable doosre terminal mein nahi milta, aur secrets .dev.vars mein rakhte hain jo GitHub par nahi jaati.
- **What was hard and how I got past it:** TypeScript ke sawalon mein poora jawab dena (ok aur message dono), aur "return" wali line dhoond kar jawab nikalna seekh kar hal kiya.
- **What I will learn next on my own:** SQL (JOIN, WHERE, GROUP BY) aur Zod, kyun ke Step 1 se ye kaam aayenge.
