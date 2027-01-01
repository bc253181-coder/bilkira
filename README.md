<p align="center"><a href="https://bc253181-coder.github.io/bilkira/"><img src="docs/hero.png" alt="Bilkira: Send the bill, not the awkward text." width="100%"></a></p>

<p align="center">
<b>Turn what you're owed into one link. They can pay, pick a date or split it.</b><br>
A free, source-available tool for asking for your money back without the awkward text.
</p>

<p align="center">
<a href="https://bc253181-coder.github.io/bilkira/"><b>Make a bill link</b></a> ·
<a href="https://bc253181-coder.github.io/bilkira/app/?demo"><b>Try the dashboard</b></a> ·
<a href="#run-your-own-reminder-bot"><b>Run your own bot</b></a> ·
<a href="README.zh-CN.md"><b>华语</b></a> ·
<a href="README.ms.md"><b>Bahasa Melayu</b></a>
</p>

<p align="center">
<a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT%20%2B%20Commons%20Clause-0b6a4b" alt="MIT with Commons Clause"></a>
</p>

<p align="center"><a href="https://bc253181-coder.github.io/bilkira/film/?lang=en"><img src="docs/film/play-en.jpg" alt="Watch the 80-second film" width="100%"></a><br><a href="https://bc253181-coder.github.io/bilkira/film/?lang=en"><b>Watch the 80-second film</b></a></p>

![A bill link being made, opened and answered](docs/demo.gif)

## Tested, and what to know first

**Non-profit.** Bilkira is a public-good project: free, with nothing to buy and nothing to donate.

<p align="center"><a href="https://github.com/bc253181-coder/bilkira/releases/download/v0.1.0/Bilkira_test.mp4"><img src="docs/proof.gif" alt="Test run: an overdue test bill, then the reminder arriving on Telegram" width="320"></a><br><a href="https://github.com/bc253181-coder/bilkira/releases/download/v0.1.0/Bilkira_test.mp4">Download the test video (23 s, captions in Chinese)</a></p>

The video is put together from real screenshots of one test run, with made-up names and amounts. It is not a continuous screen recording.

- **Tested:** automated tests; a live Telegram bot delivering the reminder for an overdue bill, once, with Bilkira running on one computer.
- **Not tested yet:** the one-click Cloudflare deployment, so reminders while your computer is off are unproven.
- **The reminder comes to you.** Nothing reaches the person who owes you until you press send. WhatsApp is never automated.
- **Use your own keys.** Create your own bot, and never share or post its token.
- **No third-party security audit** has been done. The code was written with AI help.
- We don't run a service or manage anyone's copy: you host it, and you are responsible for how you use it and for following your local rules.
- The Malay text has not been checked by a native speaker.

## Why

Someone owes you for dinner. You type a message, delete it, type it again, and say nothing for another week.

The hard part isn't tracking the debt. It's asking. So Bilkira replaces the message with a bill: what it was for, how much, how to pay, and four honest answers for the other person.

| They tap | What happens |
|---|---|
| **Pay now** | Shows your own QR code or bank details, and tells them to check the account name first |
| **Pick a date** | Reminders go quiet until that day. It's their own date, so you're only holding them to it |
| **Pay in parts** | They propose monthly parts. You accept or decline |
| **The amount is wrong** | Reminders stop until you've sorted it out |

It's for anyone who is owed money by someone they'd like to stay on good terms with: a friend who still owes you for dinner, a client who is late with the last payment, a regular who buys on credit at your shop.

## Free, and yours to run

Bilkira is a public-good project. There is no fee, no paid version, no ads and no donation button. Nobody earns anything from it, including the people who made it.

- **You run it yourself.** Set up your own copy, with your own accounts and your own keys.
- **We don't operate anything for you.** There is no company, no support desk and no central server. We can't see your bills, we never touch your money, and we don't manage anyone's copy.
- **Use it, change it, but don't sell it.** Use it for yourself or to collect what your own business is owed, and change it as you like. You may not sell it, or charge others for a product or service that is essentially this software.

It comes as is, without a guarantee. Fixes and answers happen when someone has the time.

| | What you need | Cost |
|---|---|---|
| **Just the link** | Nothing. No account, no key | Free |
| **Your own reminder bot** | A Cloudflare account, a GitHub account, a password you make up, and a Telegram bot token if you want reminders on your phone | Free plans are enough for personal use |

## Two ways to use it

**1. Just the link.** Open the [website](https://bc253181-coder.github.io/bilkira/new/), fill in a name and an amount, send. The bill is packed inside the link itself, so there is no server and no sign-up. Their answer comes back to you as a message in WhatsApp, Telegram, SMS or email. You can add six reminder dates to your phone's calendar.

**2. Your own reminder bot.** Deploy a copy to your own Cloudflare account. It keeps track of every bill, reschedules itself when people pick a date, and pings you on Telegram when it's time, with the message already written.

<p align="center"><img src="docs/bill.png" alt="The bill page on a phone" width="270"> &nbsp; <img src="docs/date.png" alt="Picking a date to pay" width="270"> &nbsp; <img src="docs/phone-dashboard.png" alt="The dashboard on a phone" width="270"></p>

## Run your own reminder bot

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/bc253181-coder/bilkira)

You need a free [GitHub](https://github.com/signup) account and a free [Cloudflare](https://dash.cloudflare.com/sign-up) account.

1. **Get a Telegram token (optional, but it's how reminders reach you).** In Telegram, open [@BotFather](https://t.me/BotFather), send `/newbot`, and follow the questions. Copy the token it gives you.
2. **Press the button above.** Cloudflare copies the code to your GitHub, creates the database, and asks for two values:
   - `ADMIN_PASSWORD`: a password you make up, 10 characters or more.
   - `TELEGRAM_BOT_TOKEN`: the token from step 1. Leave it empty to skip Telegram.
3. **Open `https://<your-worker>.workers.dev/app/`** and sign in.
4. **Settings → Telegram → Open my bot**, press Start, come back and press **I pressed Start**.
5. Add your QR code or bank details, then your first bill.

It fits in Cloudflare's free plan for personal use: one scheduled check every 15 minutes, and a small database.

<details><summary>Deploy from the command line instead</summary>

```sh
git clone https://github.com/bc253181-coder/bilkira && cd bilkira
npm install
# In wrangler.jsonc, delete the "database_id" part so Wrangler creates a database for you.
npx wrangler deploy
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put TELEGRAM_BOT_TOKEN
```
</details>

<details><summary>Run it on your computer</summary>

```sh
cp .dev.vars.example .dev.vars   # then fill in a password
npm install
npm run dev                      # http://localhost:8787
npm test
```
</details>

## How the reminders work

- **Paid some other way?** Tap **Mark as paid** on the dashboard, or on the bill page while you're signed in, and confirm. Reminders stop at once. **Undo “paid”** reverses a mistake. The other person only ever sees “I have paid”.
- **Instalments stay on one link.** Record each part as it arrives; the same link shows total, paid and left, and turns to paid when nothing is left. No new link.
- Both need your own deployment. A link from the free no-server page holds the bill inside itself, so it can't change.

- Six reminders at most, on days 0, 3, 7, 14, 21 and 35 after the due date. Then it stops.
- Three tones: friendly, clear, formal. The formal one states facts and leaves a way to answer. None of them threaten.
- Only between 10:00 and 20:00 in your time zone, and never more than three in seven days. You can change the hours, within 8:00 to 21:00.
- If someone picks a date, everything goes quiet until that day. If they miss it, the next round starts one tone firmer.
- Paid, disputed, paused and waiting-for-you bills send nothing.

The whole schedule is one file with no dependencies: [`public/js/core.js`](public/js/core.js). The website, the demo and the bot all run the same code.

## Where you can send it

| App | How it works |
|---|---|
| WhatsApp | Opens their chat with the message filled in |
| Telegram | Opens their chat if they use Telegram with that number, or lets you choose one |
| SMS | Opens your messages app. Malaysian networks [block SMS that contain links](https://www.maxis.com.my/en/faq/network/mobile/blocking-of-url-in-sms/), so Bilkira writes a version without one |
| Email | Opens a draft |
| Other apps | On phones, opens the share menu: LINE, Messenger, Instagram and anything else you have |

You always press send yourself. Reminders for *you* arrive on Telegram, or in your calendar.

## Why it doesn't message people by itself

On purpose. Telegram bots [can't start a chat](https://core.telegram.org/bots) with someone who never wrote to them. WhatsApp's [business policy](https://whatsappbusiness.com/policy/) doesn't allow debt collection, and its [terms](https://www.whatsapp.com/legal/terms-of-service) ban automated messaging from normal accounts, so a bot that did it could cost you your number. Bilkira reminds *you*. You read the message, change it if you like, and press send in your own app.

## Your data

| | Just the link | Your own bot |
|---|---|---|
| Money | Goes straight to your account | Goes straight to your account |
| Names and amounts | Inside the link, after the `#`, which browsers don't send to servers | In the database in your Cloudflare account |
| Password and token | None needed | Encrypted secrets in your Cloudflare account |
| Tracking | None | None |

Good to know:
- **Anyone who has a bill link can read that bill**, and with the instant version your details can't be recalled once sent. Don't put anything in it that you wouldn't put in the chat.
- Links can be faked by anyone, as with any payment request. That's why the page tells people to check the account name in their bank app before they pay.
- Bilkira can't see your bank. When someone says they've paid, you check and confirm.

See [SECURITY.md](SECURITY.md) for what is protected, what isn't, and how to report a problem.

## What it can't do

It won't make someone pay who has decided not to. It helps with people who forgot, felt awkward, or are short this month. It isn't legal advice, and it isn't meant for debt collection businesses, which have their own rules.

## Questions

This is a personal showcase project, not a business. No money was spent on servers or APIs for it. We offer no consulting or support service and provide no API keys or API service.

Open an [issue](https://github.com/bc253181-coder/bilkira/issues). Please leave out names, phone numbers, bill links and keys, because issues are public. For a security problem, use the private route in [SECURITY.md](SECURITY.md).

## Contributing

Translations and fixes are welcome. Every page and message comes in English, 华语 and Bahasa Melayu; the wording sits at the top of each file in [`public/js`](public/js). There is no build step: edit, refresh, run `npm test`.

[MIT licence with the Commons Clause](LICENSE): free to use and change, not to be sold. Third-party files are listed in [THIRD-PARTY.md](THIRD-PARTY.md).

*Bilkira: from Malay,* bil*, a bill;* kira*, to add it up.*
