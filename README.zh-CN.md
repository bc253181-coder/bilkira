<p align="center"><a href="https://bc253181-coder.github.io/bilkira/?lang=zh"><img src="docs/hero-zh.png" alt="Bilkira：发账单，别再憋那句话。" width="100%"></a></p>

<p align="center">
<b>把别人欠你的钱变成一个链接。对方可以付款、选日期，或者分期。</b><br>
一个免费、源码公开的工具，帮你把钱要回来，又不用硬着头皮开口。
</p>

<p align="center">
<a href="https://bc253181-coder.github.io/bilkira/?lang=zh"><b>做一张账单链接</b></a> ·
<a href="https://bc253181-coder.github.io/bilkira/app/?demo&lang=zh"><b>试用后台</b></a> ·
<a href="#部署自己的提醒机器人"><b>部署自己的机器人</b></a> ·
<a href="README.md"><b>English</b></a> ·
<a href="README.ms.md"><b>Bahasa Melayu</b></a>
</p>

<p align="center">
<a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT%20%2B%20Commons%20Clause-0b6a4b" alt="MIT + Commons Clause"></a>
</p>

<p align="center"><a href="https://bc253181-coder.github.io/bilkira/film/?lang=zh"><img src="docs/film/play-zh.jpg" alt="看 80 秒宣传片" width="100%"></a><br><a href="https://bc253181-coder.github.io/bilkira/film/?lang=zh"><b>看 80 秒宣传片</b></a></p>

![生成账单链接、对方打开并回应](docs/demo.gif)

## 实测情况和使用前须知

**非盈利。** Bilkira 是公益项目：免费，没有任何东西要买，也不接受打赏。

<p align="center"><a href="https://github.com/bc253181-coder/bilkira/releases/download/v0.1.0/Bilkira_test.mp4"><img src="docs/proof.gif" alt="实测：一张到期的测试账单，提醒发到 Telegram" width="320"></a><br><a href="https://github.com/bc253181-coder/bilkira/releases/download/v0.1.0/Bilkira_test.mp4">下载实测视频（23 秒）</a></p>

视频是用一次测试的真实截图拼成的，名字和金额都是假的，不是连续录屏。

- **测过：** 自动测试；在一台电脑上运行时，真的 Telegram 机器人收到了到期账单提醒，且只发一次。
- **还没测：** 一键部署到 Cloudflare，所以“电脑关机也会提醒”还没有验证过。
- **提醒是发给你自己的。** 你按了发送，欠钱的人才会收到。WhatsApp 不做自动发送。
- **用你自己的密钥。** 自己建机器人，token 不要给别人，也不要贴到网上。
- **没有经过第三方安全审计。** 代码是在 AI 协助下写的。
- 我们不提供代运营，也不管理别人部署的版本：你自己部署，怎么用、是否符合当地规定，由你自己负责。
- 马来语文字还没有母语者看过。

## 为什么做这个

朋友欠你一顿饭钱。你打了一句话，删掉，再打，再删，然后又拖了一个星期。

难的不是记账，是开口。所以 Bilkira 把那句话换成一张账单：什么费用、多少钱、怎么付，再给对方四个可以老实回答的选项。

| 对方点 | 会怎样 |
|---|---|
| **现在付款** | 显示你自己的收款码或银行账户，并提醒对方先核对账户名字 |
| **选日期** | 到那天之前不再提醒。日子是对方自己定的，你只是请对方守约 |
| **分期付** | 对方提出按月分几次，由你接受或拒绝 |
| **金额不对** | 暂停提醒，等你们说清楚 |

适合这样的你：有人欠你钱，但你还想跟对方好好相处。例如饭钱还没给的朋友、尾款拖着的客户、在你店里赊账的熟客。

## 公益项目，自己装，自己用

Bilkira 是公益项目。不收费，没有付费版，没有广告，也不接受打赏。没有人靠它赚钱，做它的人也一样。

- **你自己来运行。** 自己部署一份，用自己的账号，填自己的 API key。
- **我们不替你运营。** 没有公司，没有客服，也没有中央服务器。我们看不到你的账单，碰不到你的钱，也不管理任何人部署的版本。
- **可以自己用、自己改，不可以拿去卖。** 个人用、店家收自己的账都可以，也可以修改。不可以出售它，也不可以把实质上就是这个软件的产品或服务收费提供给别人。

它按现状提供，不作保证。修复和答复要看有没有人有空。

| | 需要准备什么 | 费用 |
|---|---|---|
| **只用链接** | 什么都不用，不用账号，也不用 key | 免费 |
| **自己的提醒机器人** | Cloudflare 账号、GitHub 账号、一个自己定的密码；想在手机上收到提醒，再加一个 Telegram 机器人 token | 个人使用，免费额度就够 |

## 两种用法

**1. 只用链接。** 打开[网站](https://bc253181-coder.github.io/bilkira/new/?lang=zh)，填名字和金额，发出去。账单内容就写在链接里，没有服务器，也不用注册。对方的回应会变成一条消息，用 WhatsApp、Telegram、短信或邮件发回给你。你还可以把六个提醒日期加进手机日历。

**2. 自己的提醒机器人。** 把一份代码部署到你自己的 Cloudflare 账号。它会记住每张账单，对方选了日期就自动改时间，到点用 Telegram 通知你，消息已经写好。

<p align="center"><img src="docs/bill.png" alt="手机上的账单页" width="270"> &nbsp; <img src="docs/date.png" alt="选择付款日期" width="270"> &nbsp; <img src="docs/phone-dashboard.png" alt="手机上的后台" width="270"></p>

## 部署自己的提醒机器人

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/bc253181-coder/bilkira)

需要两个免费账号：[GitHub](https://github.com/signup) 和 [Cloudflare](https://dash.cloudflare.com/sign-up)。

1. **申请 Telegram token（可不填，但提醒要靠它发给你）。** 在 Telegram 打开 [@BotFather](https://t.me/BotFather)，发送 `/newbot`，按提示回答，复制它给你的 token。
2. **点上面的按钮。** Cloudflare 会把代码复制到你的 GitHub，建好数据库，并请你填两项：
   - `ADMIN_PASSWORD`：自己定一个密码，至少 10 个字符。
   - `TELEGRAM_BOT_TOKEN`：第 1 步的 token。不用 Telegram 就留空。
3. **打开 `https://<你的-worker>.workers.dev/app/`** 并登录。
4. **设置 → Telegram → 打开我的机器人**，点 Start，回来再点 **我点了 Start**。
5. 填好收款码或银行账户，添加第一张账单。

个人使用在 Cloudflare 免费额度内就够：每 15 分钟检查一次，加一个很小的数据库。

<details><summary>用命令行部署</summary>

```sh
git clone https://github.com/bc253181-coder/bilkira && cd bilkira
npm install
# 先在 wrangler.jsonc 里删掉 "database_id" 这一项，Wrangler 会自动新建数据库
npx wrangler deploy
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put TELEGRAM_BOT_TOKEN
```
</details>

<details><summary>在自己电脑上运行</summary>

```sh
cp .dev.vars.example .dev.vars   # 再填上密码
npm install
npm run dev                      # http://localhost:8787
npm test
```
</details>

## 提醒的规则

- **对方用别的方式付了？** 在后台点 **标记已付**（登录状态下打开账单页也有这个按钮），确认后提醒立即停止。点错了可以 **撤销“已付”**。欠款人只看得到“我已经付了”。
- **分期一直用同一个链接。** 每收到一期就记一笔，原链接会显示总额、已付和剩余；剩余为零自动变成已付清，不用发新链接。
- 这两项需要自己部署的版本。免部署页面生成的链接把账单写在链接里，内容不会变。

- 最多六次，排在到期后第 0、3、7、14、21、35 天，之后就停。
- 三种语气：客气、明确、正式。最正式的也只讲事实，并留一个回应的办法，不威胁。
- 只在你所在时区的 10:00 到 20:00 之间，七天内最多三次。时段可以改，范围是 8:00 到 21:00。
- 对方选了日期，那天之前完全安静。如果失约，下一轮的语气会高一档。
- 已付清、有争议、已暂停、等你处理的账单，都不会提醒。

整套排程只有一个文件，没有依赖：[`public/js/core.js`](public/js/core.js)。网站、演示版和机器人用的是同一份代码。

## 可以用什么发

| 应用 | 怎么发 |
|---|---|
| WhatsApp | 打开对方的聊天，消息已经填好 |
| Telegram | 对方用这个号码注册了 Telegram，就打开聊天；没填号码时由你选联系人 |
| 短信 | 打开你手机的短信。马来西亚电讯商会[拦截带链接的短信](https://www.maxis.com.my/en/faq/network/mobile/blocking-of-url-in-sms/)，所以会自动换成不带链接的版本 |
| 邮件 | 打开一封写好的草稿 |
| 其他应用 | 在手机上打开分享菜单：LINE、Messenger、Instagram 等你装了的应用 |

发送永远由你自己按。提醒**你**的消息会到 Telegram，或者你的日历。

## 为什么不自动发给对方

这是故意的。Telegram 机器人[不能主动找](https://core.telegram.org/bots)没跟它说过话的人。WhatsApp 的[商业政策](https://whatsappbusiness.com/policy/)不允许催债，[服务条款](https://www.whatsapp.com/legal/terms-of-service)也禁止普通账号自动发消息，这样做可能让你的号码被封。Bilkira 提醒的是**你**：你看一眼消息，想改就改，再用自己的应用发出去。

## 你的数据

| | 只用链接 | 自己的机器人 |
|---|---|---|
| 钱 | 直接进你的账户 | 直接进你的账户 |
| 名字和金额 | 写在链接 `#` 后面，浏览器不会把这部分发给服务器 | 在你自己 Cloudflare 账号的数据库里 |
| 密码和 token | 不需要 | 你自己 Cloudflare 账号里的加密 secret |
| 跟踪统计 | 没有 | 没有 |

要知道的几件事：
- **拿到账单链接的人都能看到那张账单**，而且只用链接的版本发出去就收不回。不愿意写在聊天里的内容，也不要写进账单。
- 和任何收款请求一样，链接可以被人伪造。所以页面会提醒对方，付款前先核对银行 App 显示的账户名字。
- Bilkira 看不到你的银行。对方说付了，要由你查账确认。

哪些有保护、哪些没有、怎么报告漏洞，见 [SECURITY.md](SECURITY.md)（英文）。

## 它做不到的事

铁了心不还的人，它没办法。它帮的是忘了的、不好意思的、这个月手头紧的人。它不是法律意见，也不是给催收公司用的，那一行有自己的规定。

## 有问题

这是一个用来展示的作品项目，不是生意。我们没有为它花钱买服务器或 API。不提供咨询或客服服务，也不提供任何 API 或 API key。

到 [Issues](https://github.com/bc253181-coder/bilkira/issues) 提问。Issues 是公开的，请不要写上名字、电话、账单链接和 key。安全漏洞请按 [SECURITY.md](SECURITY.md) 里的方法私下报告。

## 参与

欢迎改进翻译和修正错误。所有页面和消息都有英语、华语和马来语，文案写在 [`public/js`](public/js) 各文件的开头。没有构建步骤：改完刷新，再跑 `npm test`。

[MIT 许可证加 Commons Clause](LICENSE)：可以自己用和修改，不可以出售。第三方文件见 [THIRD-PARTY.md](THIRD-PARTY.md)。

*Bilkira 来自马来语：*bil* 是账单，*kira* 是算。*
