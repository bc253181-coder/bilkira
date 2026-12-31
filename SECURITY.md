# Security

## Report a problem

Please don't open a public issue. On GitHub, go to **Security > Report a vulnerability** in this repository. Say what you did, what happened, and which version.

## What Bilkira protects, and how

| Risk | What is in place |
|---|---|
| Someone guesses your password | 10 characters at least; five wrong tries lock that network out for 15 minutes (IPv6 is counted per /48) |
| A sign-in cookie leaks | It can't be read by scripts, expires after 30 days, and "Sign out on every device" ends it at once |
| Another website acts in your name | Strict same-site cookies, JSON-only requests, no cross-site access |
| A bill contains hostile text | Text is never treated as HTML; the page policy blocks inline scripts and outside requests |
| Someone changes a bill they were sent | They can only say they paid, pick a date, ask to split or dispute, eight times a day. Only you can record a payment |
| Someone takes over your Telegram reminders | The bot only answers the private chat that sends a random one-time code |
| Your password or bot token leaks | Both are Cloudflare secrets. They are never in the code, the database, the logs or a reply |

## What it can't protect

- **Anyone who holds a bill link can read that bill.** Treat it like the message you sent it in.
- **Anyone can make a bill that names someone else.** The page tells people to check the account name in their bank app before paying. Please leave that line in if you change the design.
- Whoever controls your Cloudflare account controls your data. Turn on two-factor sign-in there.
- On GitHub Pages, all sites under one account share browser storage. If you host Bilkira next to code you don't trust, use a separate account or domain.

Bilkira has automated tests for the points above. It was written with the help of AI and has not had an independent security audit.
