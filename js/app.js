import { addDays, addMonths, current, dateIn, forecast, isDate, left, money, next, pack, plainAmount, publicView, split, toMinor } from './core.js';
import { sender } from './send.js';
import { day, LOCALE, REASONS, reminder, replyFor } from './words.js';
import { $, copy, h, htmlLang, langSwitch, logo, uiLang } from './ui.js';
import { billForm, field, langSelect, ownForm } from './form.js';
import { DEPLOY } from './config.js';

const T = {
  en: {
    markPaid: 'Mark as paid', markQ: (a) => `Mark the remaining ${a} as paid? All reminders stop. You can undo this.`, undoPaid: 'Undo “paid”',
    demo: 'You’re trying a demo with made-up people. Nothing is saved.', demoGo: 'Deploy your own', add: 'New bill', set: 'Settings', owed: 'Still owed to you', none: 'Nobody owes you anything', need: 'Needs you', wait: 'Quiet for now', done: 'Finished',
    st: { ready: 'Reminder ready to send', first: 'Not sent yet', checking: 'Says it’s paid', proposed: 'Asks for a plan', disputed: 'Says something is wrong', paused: 'On hold', paid: 'Paid', closed: 'Closed', over: 'All six reminders sent' }, nextOn: (d) => `Next reminder ${d}`, promised: (d) => `Promised ${d}`,
    pick: 'Pick a bill to see it here', pickP: 'Bills that need you are at the top of the list.', start: 'Add your first bill', startP: 'It takes a name, an amount and a date.', back: 'All bills',
    due: (d) => `Due ${d}`, part: (a, b, d) => `Part ${a} of ${b}, due ${d}`, of: (a, b) => `${a} of ${b} paid`, first: 'Send the bill', now: 'Send this reminder', early: (d) => `The next reminder is planned for ${d}. You can also send it now.`, overP: 'Six reminders is where Bilkira stops. A call or a visit works better from here, or agree a new date.',
    level: ['', 'Friendly', 'Clear', 'Formal'], copy: 'Copy', copied: 'Copied', link: 'Copy bill link', skip: 'Skip this one', sentOk: 'Logged as sent', asSent: 'I sent it another way',
    says: 'What did they say?', reason: { later: '“I’ll pay later”', tight: '“Money is tight”', wrong: '“That’s not right”', paid: '“I already paid”' }, then: { date: 'Set the date they gave', split: 'Set up instalments', dispute: 'Hold reminders while you check', claim: 'Hold reminders while you check' },
    got: 'Record a payment', gotBtn: 'Record it', amount: 'Amount', dateT: 'Agree a date', dateBtn: 'Set date', parts: 'In how many monthly parts?', one: 'All at once', dateL: 'First or only payment on',
    checking: (n) => `${n} says they’ve paid. Has it reached your account?`, yes: 'Yes, mark as paid', no: 'Not yet', proposed: (n) => `${n} asks to pay like this:`, accept: 'Accept', decline: 'Decline', disputed: (n) => `${n} says something is wrong:`, solved: 'Sorted, resume reminders', paused: 'Reminders are on hold.', resume: 'Resume', paid: 'Paid in full.', closed: 'You closed this bill.', reopen: 'Reopen',
    plan: 'If nobody replies', log: 'History', more: 'More', pause: 'Pause reminders', close: 'Let it go', del: 'Delete for good', delQ: 'Delete this bill and its history? This can’t be undone.', csv: 'Download history',
    ev: { create: () => 'Bill added', share: () => 'You sent the bill', sent: (d) => `You sent a reminder (${T.en.level[d.level].toLowerCase()})`, skip: () => 'You skipped a reminder', part: (d) => `Part payment: ${d.amount}`, paid: (d) => `Paid: ${d.amount}`, claim: (d, w) => `${w} said it’s paid`, notpaid: () => 'You hadn’t received it yet', plan: (d, w) => `${w} set: ${d.plan}`, propose: (d, w) => `${w} asked for: ${d.plan}`, accept: (d) => `You accepted: ${d.plan}`, decline: () => 'You declined the plan', dispute: (d, w) => `${w} said it’s wrong${d.note ? ': ' + d.note : ''}`, pause: () => 'You paused reminders', reopen: () => 'You resumed', close: () => 'You closed it', unmark: () => 'You undid “paid”' }, you: 'You',
    save: 'Save', saved: 'Saved', create: 'Add bill', sT: 'Settings', about: 'You, and how people pay you', hours: 'When reminders may reach you', from: 'From', to: 'Until', tz: 'Time zone', ui: 'Usual bill language', tg: 'Telegram', tgNo: 'No bot token yet. Create a bot with @BotFather, then add TELEGRAM_BOT_TOKEN in Cloudflare under your Worker’s Settings, Variables and Secrets.', tgP: 'Reminders reach you as Telegram messages. Open your bot, press Start, then come back.', tgOpen: 'Open my bot', tgDone: 'I pressed Start', tgOk: (n) => `Connected to ${n}.`, again: 'Connect a different phone', out: 'Sign out on every device',
    pw: 'Your password', in: 'Sign in', inT: 'Your bills', inP: 'Use the password you chose when you deployed Bilkira.',
    err: { password: 'That password isn’t right.', slow: 'Too many tries. Wait 15 minutes.', busy: 'This bill just changed. It’s been refreshed.', amount: 'Check the amount. It can’t be more than what’s left.', plan: 'Check the date. It needs to be today or later.', hours: 'Choose at least one hour, between 8am and 9pm.', tz: 'That time zone isn’t recognised.', nochat: 'No message from you yet. Open the bot, press Start and try again.', token: 'Telegram didn’t accept the bot token.', demo: 'This works once you deploy your own.', net: 'No connection. Try again.' }, oops: 'That didn’t work. Please try again.', setup: 'One thing left', setupP: 'Set ADMIN_PASSWORD (10 characters or more) in Cloudflare, under your Worker’s Settings, Variables and Secrets. Then reload this page.', nosrv: 'This is the static site', nosrvP: 'The dashboard needs your own copy of Bilkira. You can try the demo first.', tryDemo: 'Open the demo',
  },
  zh: {
    markPaid: '标记已付', markQ: (a) => `把剩下的 ${a} 标记为已付？所有提醒会停止，点错了可以撤销。`, undoPaid: '撤销“已付”',
    demo: '这是演示版，人物都是虚构的，不会保存任何内容。', demoGo: '部署自己的', add: '新账单', set: '设置', owed: '别人还欠你', none: '没有人欠你钱', need: '等你处理', wait: '暂时不用管', done: '已结束',
    st: { ready: '提醒可以发了', first: '账单还没发出', checking: '对方说已付款', proposed: '对方申请分期或改期', disputed: '对方说有问题', paused: '已暂停', paid: '已付清', closed: '已关闭', over: '六次提醒都用完了' }, nextOn: (d) => `下次提醒 ${d}`, promised: (d) => `答应 ${d} 付`,
    pick: '选一张账单查看', pickP: '需要你处理的排在最上面。', start: '添加第一张账单', startP: '只要名字、金额和日期。', back: '全部账单',
    due: (d) => `${d} 到期`, part: (a, b, d) => `第 ${a} 期，共 ${b} 期，${d} 到期`, of: (a, b) => `已付 ${a}，共 ${b}`, first: '把账单发出去', now: '发送这条提醒', early: (d) => `下次提醒排在 ${d}，你也可以现在就发。`, overP: 'Bilkira 提醒六次就停。接下来打个电话或见面谈更有用，也可以重新约个日期。',
    level: ['', '客气', '明确', '正式'], copy: '复制', copied: '已复制', link: '复制账单链接', skip: '跳过这次', sentOk: '已记录发送', asSent: '我用别的方式发了',
    says: '对方怎么说？', reason: { later: '“过几天给”', tight: '“最近手头紧”', wrong: '“金额不对”', paid: '“我付过了”' }, then: { date: '记下对方说的日期', split: '设置分期', dispute: '先暂停提醒，去核对', claim: '先暂停提醒，去查账' },
    got: '记录收款', gotBtn: '记下来', amount: '金额', dateT: '约定日期', dateBtn: '确定', parts: '分几个月付？', one: '一次付清', dateL: '第一次（或唯一一次）付款日',
    checking: (n) => `${n} 说已经付了。你收到了吗？`, yes: '收到，标记付清', no: '还没收到', proposed: (n) => `${n} 想这样付：`, accept: '接受', decline: '拒绝', disputed: (n) => `${n} 说账单有问题：`, solved: '已说清楚，恢复提醒', paused: '提醒已暂停。', resume: '恢复', paid: '已全部付清。', closed: '你关闭了这张账单。', reopen: '重新打开',
    plan: '如果对方一直没回应', log: '记录', more: '更多', pause: '暂停提醒', close: '算了，不追了', del: '永久删除', delQ: '删除这张账单和它的记录？删除后无法恢复。', csv: '下载记录',
    ev: { create: () => '添加账单', share: () => '你发出了账单', sent: (d) => `你发了提醒（${T.zh.level[d.level]}）`, skip: () => '你跳过了一次提醒', part: (d) => `部分付款：${d.amount}`, paid: (d) => `付清：${d.amount}`, claim: (d, w) => `${w}说已付款`, notpaid: () => '你还没收到', plan: (d, w) => `${w}定了：${d.plan}`, propose: (d, w) => `${w}申请：${d.plan}`, accept: (d) => `你接受了：${d.plan}`, decline: () => '你拒绝了申请', dispute: (d, w) => `${w}说有问题${d.note ? '：' + d.note : ''}`, pause: () => '你暂停了提醒', reopen: () => '你恢复了提醒', close: () => '你关闭了账单', unmark: () => '你撤销了“已付”' }, you: '你',
    save: '保存', saved: '已保存', create: '添加账单', sT: '设置', about: '你的资料和收款方式', hours: '什么时候可以提醒你', from: '从', to: '到', tz: '时区', ui: '平时用的账单语言', tg: 'Telegram', tgNo: '还没有机器人 token。先找 @BotFather 建一个机器人，再到 Cloudflare 里这个 Worker 的 Settings → Variables and Secrets 添加 TELEGRAM_BOT_TOKEN。', tgP: '提醒会用 Telegram 发给你。打开你的机器人，点 Start，再回到这里。', tgOpen: '打开我的机器人', tgDone: '我点了 Start', tgOk: (n) => `已连接 ${n}。`, again: '换一部手机连接', out: '在所有设备上退出',
    pw: '你的密码', in: '登录', inT: '你的账单', inP: '输入部署时自己定的密码。',
    err: { password: '密码不对。', slow: '试的次数太多了，等 15 分钟。', busy: '这张账单刚刚有变化，已经刷新。', amount: '检查一下金额，不能超过剩下的数目。', plan: '检查一下日期，要今天或以后。', hours: '至少选一个小时，范围是早上 8 点到晚上 9 点。', tz: '认不出这个时区。', nochat: '还没收到你的消息。打开机器人点 Start，再试一次。', token: 'Telegram 不接受这个 token。', demo: '部署自己的版本后就能用。', net: '网络不通，请再试一次。' }, oops: '没有成功，请再试一次。', setup: '还差一步', setupP: '到 Cloudflare 里这个 Worker 的 Settings → Variables and Secrets 设置 ADMIN_PASSWORD（至少 10 个字符），再刷新这一页。', nosrv: '这里是静态网站', nosrvP: '后台需要你自己部署一份 Bilkira。可以先试用演示版。', tryDemo: '打开演示版',
  },
  ms: {
    markPaid: 'Tandakan sudah dibayar', markQ: (a) => `Tandakan baki ${a} sebagai sudah dibayar? Semua peringatan berhenti. Anda boleh buat asal.`, undoPaid: 'Batalkan “sudah dibayar”',
    demo: 'Ini versi demo dengan nama rekaan. Tiada apa-apa disimpan.', demoGo: 'Pasang sendiri', add: 'Bil baharu', set: 'Tetapan', owed: 'Belum dibayar kepada anda', none: 'Tiada siapa berhutang dengan anda', need: 'Perlu tindakan', wait: 'Tiada tindakan buat masa ini', done: 'Selesai',
    st: { ready: 'Peringatan sedia dihantar', first: 'Belum dihantar', checking: 'Kata sudah bayar', proposed: 'Minta cara bayaran lain', disputed: 'Kata ada yang salah', paused: 'Ditangguhkan', paid: 'Sudah dibayar', closed: 'Ditutup', over: 'Keenam-enam peringatan sudah dihantar' }, nextOn: (d) => `Peringatan seterusnya ${d}`, promised: (d) => `Janji bayar ${d}`,
    pick: 'Pilih bil untuk dilihat di sini', pickP: 'Bil yang perlukan tindakan anda ada di atas sekali.', start: 'Tambah bil pertama anda', startP: 'Hanya perlu nama, jumlah dan tarikh.', back: 'Semua bil',
    due: (d) => `Tarikh akhir ${d}`, part: (a, b, d) => `Ansuran ${a} daripada ${b}, tarikh akhir ${d}`, of: (a, b) => `${a} daripada ${b} sudah dibayar`, first: 'Hantar bil', now: 'Hantar peringatan ini', early: (d) => `Peringatan seterusnya dijadualkan pada ${d}. Anda juga boleh hantar sekarang.`, overP: 'Bilkira berhenti selepas enam peringatan. Selepas ini lebih baik telefon atau berjumpa, atau tetapkan tarikh baharu.',
    level: ['', 'Mesra', 'Jelas', 'Rasmi'], copy: 'Salin', copied: 'Disalin', link: 'Salin pautan bil', skip: 'Langkau kali ini', sentOk: 'Direkod sebagai dihantar', asSent: 'Saya hantar dengan cara lain',
    says: 'Apa kata mereka?', reason: { later: '“Nanti saya bayar”', tight: '“Tengah sempit”', wrong: '“Jumlahnya salah”', paid: '“Saya sudah bayar”' }, then: { date: 'Tetapkan tarikh yang mereka beri', split: 'Sediakan ansuran', dispute: 'Tangguhkan peringatan sementara anda semak', claim: 'Tangguhkan peringatan sementara anda semak' },
    got: 'Rekod bayaran', gotBtn: 'Rekod', amount: 'Jumlah', dateT: 'Tetapkan tarikh', dateBtn: 'Tetapkan', parts: 'Berapa bulan ansuran?', one: 'Sekali gus', dateL: 'Bayaran pertama atau tunggal pada',
    checking: (n) => `${n} kata sudah bayar. Sudah masuk ke akaun anda?`, yes: 'Ya, tandakan sudah dibayar', no: 'Belum lagi', proposed: (n) => `${n} minta bayar begini:`, accept: 'Terima', decline: 'Tolak', disputed: (n) => `${n} kata ada yang salah:`, solved: 'Selesai, sambung peringatan', paused: 'Peringatan ditangguhkan.', resume: 'Sambung', paid: 'Sudah dibayar penuh.', closed: 'Anda menutup bil ini.', reopen: 'Buka semula',
    plan: 'Jika tiada jawapan', log: 'Sejarah', more: 'Lagi', pause: 'Tangguhkan peringatan', close: 'Lupakan bil ini', del: 'Padam terus', delQ: 'Padam bil ini dan sejarahnya? Tindakan ini tidak boleh dibatalkan.', csv: 'Muat turun sejarah',
    ev: { create: () => 'Bil ditambah', share: () => 'Anda menghantar bil', sent: (d) => `Anda menghantar peringatan (${T.ms.level[d.level].toLowerCase()})`, skip: () => 'Anda melangkau satu peringatan', part: (d) => `Bayaran sebahagian: ${d.amount}`, paid: (d) => `Dibayar: ${d.amount}`, claim: (d, w) => `${w} kata sudah bayar`, notpaid: () => 'Anda belum menerimanya', plan: (d, w) => `${w} menetapkan: ${d.plan}`, propose: (d, w) => `${w} meminta: ${d.plan}`, accept: (d) => `Anda menerima: ${d.plan}`, decline: () => 'Anda menolak permintaan itu', dispute: (d, w) => `${w} kata ada yang salah${d.note ? ': ' + d.note : ''}`, pause: () => 'Anda menangguhkan peringatan', reopen: () => 'Anda menyambung peringatan', close: () => 'Anda menutup bil', unmark: () => 'Anda membatalkan “sudah dibayar”' }, you: 'Anda',
    save: 'Simpan', saved: 'Disimpan', create: 'Tambah bil', sT: 'Tetapan', about: 'Anda, dan cara orang membayar anda', hours: 'Bila peringatan boleh sampai kepada anda', from: 'Dari', to: 'Hingga', tz: 'Zon waktu', ui: 'Bahasa bil yang biasa', tg: 'Telegram', tgNo: 'Belum ada token bot. Buat bot dengan @BotFather, kemudian tambah TELEGRAM_BOT_TOKEN di Cloudflare, dalam Settings, Variables and Secrets untuk Worker anda.', tgP: 'Peringatan sampai kepada anda sebagai mesej Telegram. Buka bot anda, tekan Start, kemudian kembali ke sini.', tgOpen: 'Buka bot saya', tgDone: 'Saya sudah tekan Start', tgOk: (n) => `Disambungkan kepada ${n}.`, again: 'Sambung telefon lain', out: 'Log keluar di semua peranti',
    pw: 'Kata laluan anda', in: 'Log masuk', inT: 'Bil anda', inP: 'Guna kata laluan yang anda pilih semasa memasang Bilkira.',
    err: { password: 'Kata laluan itu tidak betul.', slow: 'Terlalu banyak cubaan. Tunggu 15 minit.', busy: 'Bil ini baru sahaja berubah. Paparan sudah dikemas kini.', amount: 'Semak jumlahnya. Ia tidak boleh melebihi baki.', plan: 'Semak tarikhnya. Mesti hari ini atau selepasnya.', hours: 'Pilih sekurang-kurangnya satu jam, antara 8 pagi dan 9 malam.', tz: 'Zon waktu itu tidak dikenali.', nochat: 'Belum ada mesej daripada anda. Buka bot, tekan Start dan cuba lagi.', token: 'Telegram tidak menerima token bot itu.', demo: 'Ini berfungsi selepas anda memasang versi sendiri.', net: 'Tiada sambungan. Cuba lagi.' }, oops: 'Tidak berjaya. Sila cuba lagi.', setup: 'Tinggal satu langkah', setupP: 'Tetapkan ADMIN_PASSWORD (10 aksara atau lebih) di Cloudflare, dalam Settings, Variables and Secrets untuk Worker anda. Kemudian muat semula halaman ini.', nosrv: 'Ini laman statik', nosrvP: 'Papan pemuka memerlukan salinan Bilkira anda sendiri. Anda boleh cuba demo dahulu.', tryDemo: 'Buka demo',
  },
};

let lang = uiLang(), t = T[lang], S, bills = [], tg = {}, api, picked = '', toastTimer;
const demo = new URLSearchParams(location.search).has('demo'), root = $('#root');
const real = async (method, path, body) => {
  try {
    const r = await fetch('../api' + path, { method, headers: body || method !== 'GET' ? { 'content-type': 'application/json' } : {}, body: method === 'GET' ? undefined : JSON.stringify(body || {}) });
    const x = await r.json().catch(() => null);
    return r.ok && x ? { ok: true, data: x } : { ok: false, error: x?.error || 'nosrv' };
  } catch { return { ok: false, error: 'net' }; }
};
const toast = (m) => { let e = $('.toast'); if (!e) { e = h('div', { class: 'toast', role: 'status' }); document.body.append(e); } e.textContent = m; clearTimeout(toastTimer); toastTimer = setTimeout(() => { e.textContent = ''; }, 3200); };
const oops = (e) => toast(t.err[e] || t.oops);
const btn = (text, onclick, cls = '') => h('button', { type: 'button', class: 'btn ' + cls, onclick }, text);
const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };

async function boot() {
  t = T[lang];
  document.documentElement.lang = htmlLang(lang);
  api ||= demo ? (await import('./demo.js')).demoApi(lang) : real;
  const r = await api('GET', '/state');
  if (!r.ok) return gate(r.error);
  S = r.data.settings; bills = r.data.bills; tg = r.data.telegram;
  route();
}
function gate(why) {
  const box = (a, b, ...x) => h('div', { class: 'box' }, h('h1', {}, a), h('p', {}, b), ...x);
  if (why === 'net') oops('net');
  if (why === 'setup') return root.replaceChildren(h('main', { class: 'gate' }, box(t.setup, t.setupP)));
  if (why !== 'login') return root.replaceChildren(h('main', { class: 'gate' }, box(t.nosrv, t.nosrvP, h('a', { class: 'btn', href: '?demo' }, t.tryDemo))));
  const pw = h('input', { type: 'password', autocomplete: 'current-password', required: true }), err = h('p', { class: 'err', role: 'alert' });
  root.replaceChildren(h('main', { class: 'gate' }, h('form', { onsubmit: async (e) => { e.preventDefault(); const r = await api('POST', '/login', { password: pw.value }); if (r.ok) boot(); else { err.textContent = t.err[r.error] || t.oops; pw.select(); } } }, logo('../'), h('h1', {}, t.inT), h('p', {}, t.inP), field(t.pw, pw), err, h('button', { class: 'btn' }, t.in))));
  pw.focus();
}

const state = (b) => { // what this bill wants from you right now
  if (b.status !== 'open') return b.status;
  if (!b.shared) return 'first';
  const n = next(b, S);
  return !n ? 'over' : n.at <= Date.now() ? 'ready' : 'wait';
};
const URGENT = ['ready', 'first', 'checking', 'proposed', 'disputed', 'over'];

function route() {
  const p = new URLSearchParams(location.hash.slice(1));
  picked = p.get('bill') || p.get('send') || '';
  let b = bills.find((x) => x.id === picked);
  // On a wide screen, open whatever needs you first instead of an empty panel.
  if (!b && !location.hash.slice(1) && innerWidth > 900) { b = bills.find((x) => URGENT.includes(state(x))) || bills.find((x) => !['paid', 'closed'].includes(x.status)); picked = b?.id || ''; }
  const side = p.has('new') ? makeNew() : p.has('settings') ? settings() : b ? detail(b) : null;
  root.replaceChildren(
    ...(demo ? [h('div', { class: 'demo' }, t.demo + ' ', h('a', { href: DEPLOY }, t.demoGo))] : []),
    h('header', { class: 'bar' }, logo(demo ? '../' : './'), langSwitch(lang, (l) => { lang = l; if (demo) api = null; boot(); }), h('button', { type: 'button', class: 'txt', onclick: () => go('#settings') }, t.set), btn(t.add, () => go('#new'), 'small')),
    h('main', { class: 'board' + (side ? ' open' : '') }, list(), h('section', { class: 'side' }, side || h('div', { class: 'empty' }, h('h1', {}, bills.length ? t.pick : t.start), h('p', {}, bills.length ? t.pickP : t.startP), !bills.length && btn(t.add, () => go('#new'))))));
}
function list() {
  const owed = {};
  for (const b of bills) if (!['paid', 'closed'].includes(b.status)) owed[b.currency] = (owed[b.currency] || 0) + left(b);
  const g = { need: [], wait: [], done: [] };
  for (const b of bills) { const s = state(b); g[URGENT.includes(s) ? 'need' : ['paid', 'closed'].includes(s) ? 'done' : 'wait'].push([b, s]); }
  const sums = Object.entries(owed);
  return h('div', { class: 'list' },
    h('div', { class: 'owed' }, h('p', {}, sums.length ? t.owed : t.none), sums.map(([c, a]) => h('strong', {}, money(a, c)))),
    Object.entries(g).filter(([, x]) => x.length).map(([k, x]) => [h('h2', {}, t[k]), h('ul', {}, x.map(([b, s]) => {
      const c = current(b), line = s === 'wait' ? (b.plan ? t.promised(day(c.date, lang)) : t.nextOn(day(dateIn(next(b, S).at, S.tz), lang))) : t.st[s];
      return h('li', {}, h('button', { type: 'button', class: 'row', 'aria-current': String(b.id === picked), onclick: () => go('#bill=' + b.id) }, h('b', {}, b.to), h('span', { class: 'n' }, money(k === 'done' ? b.amount : left(b), b.currency)), h('small', {}, b.items[0].label), h('small', { class: k === 'need' ? 'hot' : s === 'paid' ? 'ok' : '' }, line)));
    }))]));
}

const billLink = async (b) => { const base = new URL('../b/', location.href).href.split(/[?#]/)[0]; return b.token ? `${base}#k=${b.token}` : `${base}#b=${await pack(publicView(b, S))}`; };
const closer = () => h('button', { type: 'button', class: 'link closer', onclick: () => go('#') }, t.back);
const planText = (p, b) => (p || []).map((x) => `${day(x.date, lang)} ${money(x.amount, b.currency)}`).join(', ');

function detail(b) {
  const s = state(b), c = current(b), m = (x) => money(x, b.currency), live = !['paid', 'closed'].includes(b.status);
  const run = async (a, done) => { const r = await api('POST', `/bills/${b.id}/act`, a); if (!r.ok) { oops(r.error); if (r.error === 'busy') boot(); return false; } bills = bills.map((x) => (x.id === b.id ? r.data : x)); if (done) toast(done); route(); return true; };
  const act = (type, x) => () => run({ type, ...x });
  const head = h('div', {}, closer(), h('h1', {}, b.to), h('p', { class: 'sum' }, m(live ? c.amount : b.amount)),
    h('p', { class: 'meta' }, b.items.map((i) => i.label).join(', ') + (live ? ' · ' + (c.parts > 1 ? t.part(c.part, c.parts, day(c.date, lang, true)) : b.plan ? t.promised(day(c.date, lang, true)) : t.due(day(c.date, lang, true))) : '')),
    b.paid > 0 && live && h('p', { class: 'meta' }, t.of(m(b.paid), m(b.amount))));
  const note = (text, cls, ...x) => h('div', { class: 'note ' + cls }, h('p', {}, text), h('div', { class: 'btns' }, ...x));
  const log = h('ol', { class: 'log' });
  let events = [];
  api('GET', `/bills/${b.id}/events`).then((r) => { if (!r.ok) return; events = r.data; log.replaceChildren(...[...events].reverse().map((e) => h('li', {}, h('time', {}, new Intl.DateTimeFormat(LOCALE[lang], { timeZone: S.tz, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(e.at)), h('span', {}, say(e))))); });
  const say = (e) => t.ev[e.type]?.({ ...e.data, amount: e.data.amount && m(e.data.amount), plan: planText(e.data.plan, b) }, e.by === 'you' ? t.you : b.to) || e.type;

  const markPaid = () => { if (confirm(t.markQ(m(left(b))))) run({ type: 'markpaid' }, t.saved); };
  // A claim for everything still owed already has its own yes button, so don't show two.
  const claimAll = s === 'checking' && c.amount === left(b);
  const top = {
    checking: () => note(t.checking(b.to), '', btn(t.yes, claimAll ? markPaid : act('pay', { amount: c.amount }), 'pay small'), btn(t.no, act('notpaid'), 'line small')),
    proposed: () => note(t.proposed(b.to) + '\n' + (b.proposal || []).map((x) => `${day(x.date, lang, true)}  ${m(x.amount)}`).join('\n'), '', btn(t.accept, act('accept'), 'small'), btn(t.decline, act('decline'), 'line small')),
    disputed: () => { const n = h('p', {}); api('GET', `/bills/${b.id}/events`).then((r) => { const d = r.ok && r.data.filter((e) => e.type === 'dispute').pop(); n.textContent = d?.data.note || ''; }); return h('div', { class: 'note bad' }, h('p', {}, t.disputed(b.to)), n, btn(t.solved, act('reopen'), 'small')); },
    paused: () => note(t.paused, '', btn(t.resume, act('reopen'), 'small')), paid: () => note(t.paid, 'good', ...(b.undo ? [btn(t.undoPaid, act('unmark'), 'line small')] : [])), closed: () => note(t.closed, '', btn(t.reopen, act('reopen'), 'line small')),
  }[s]?.();
  if (!live) return [head, top, h('div', {}, h('h2', {}, t.log), log), more(false)];

  /* write a message */
  const text = h('textarea', { 'aria-label': t.now }), extra = h('div', { class: 'btns' });
  const nx = next(b, S), title = h('h2', {}), hint = h('p', { class: 'hint' });
  let kind = b.shared ? 'sent' : 'share';
  let again;
  const via = sender({ lang, phone: b.phone, cc: S.cc, swap: () => again(), sent: () => logged() }), wa = via.go;
  text.addEventListener('input', () => via.set(text.value));
  const fill = (x) => { text.value = x; via.set(x); };
  const logged = () => { if (kind) run({ type: kind }, t.sentOk); };
  const normal = async () => {
    again = normal;
    const level = b.shared ? nx?.level || 3 : 0, link = via.bare() ? '' : await billLink(b);
    kind = b.shared ? (nx ? 'sent' : null) : 'share';
    title.textContent = b.shared ? (nx ? `${t.now} · ${t.level[level]}` : t.st.over) : t.first;
    hint.textContent = !b.shared ? '' : !nx ? t.overP : s === 'wait' ? t.early(day(dateIn(nx.at, S.tz), lang)) : '';
    fill(reminder(b, S, level, Date.now(), link));
    extra.replaceChildren(...[btn(t.copy, (e) => copy(text.value, e.currentTarget, t.copied), 'quiet small'), kind && btn(t.asSent, logged, 'quiet small'), s === 'ready' && btn(t.skip, act('skip'), 'quiet small')].filter(Boolean));
  };
  const says = h('div', { class: 'says' }, REASONS.map((r) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: async (e) => {
    const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    says.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    if (!on) return normal();
    e.currentTarget.setAttribute('aria-pressed', 'true');
    const write = async () => { const y = replyFor(r, b, S, Date.now(), via.bare() ? '' : await billLink(b)); fill(y.text); return y; };
    again = write;
    const x = await write();
    kind = null; title.textContent = t.reason[r]; hint.textContent = '';
    extra.replaceChildren(btn(t.copy, (ev) => copy(text.value, ev.currentTarget, t.copied), 'quiet small'), btn(t.then[x.then], () => { if (x.then === 'dispute' || x.then === 'claim') return run({ type: x.then }); if (x.then === 'split') parts.value = '3'; first.focus(); first.scrollIntoView({ block: 'center' }); }, 'small'));
  } }, t.reason[r])));
  if (b.status === 'open') normal();

  /* payment and date */
  const amt = h('input', { inputmode: 'decimal', value: plainAmount(c.amount, b.currency) }), today = dateIn(Date.now(), S.tz);
  const first = h('input', { type: 'date', min: today, value: addDays(today, 7) }), parts = h('select', {}, [1, 2, 3, 4, 6, 12].map((n) => h('option', { value: n }, n === 1 ? t.one : String(n))));
  const setPlan = () => { if (!isDate(first.value)) return oops('plan'); const n = +parts.value; run({ type: 'plan', plan: split(left(b), n).map((amount, i) => ({ date: addMonths(first.value, i), amount })) }, t.saved); };
  const future = b.status === 'open' ? forecast(b, S, Date.now()) : [];

  return [head, !claimAll && h('div', {}, btn('✓ ' + t.markPaid, markPaid, 'pay')), top,
    b.status === 'open' && h('div', { class: 'write' }, h('div', {}, title, hint), text, via.el, h('div', { class: 'btns' }, wa, extra), h('div', {}, h('h2', {}, t.says), says)),
    h('div', {}, h('h2', {}, t.got), h('div', { class: 'inline' }, field(`${t.amount} (${b.currency})`, amt), btn(t.gotBtn, () => { const a = toMinor(amt.value, b.currency); if (!a || a > left(b)) return oops('amount'); run({ type: 'pay', amount: a }, t.saved); }, 'line'))),
    h('div', {}, h('h2', {}, t.dateT), h('div', { class: 'inline' }, field(t.dateL, first), field(t.parts, parts), btn(t.dateBtn, setPlan, 'line'))),
    future.length > 0 && h('div', {}, h('h2', {}, t.plan), h('ol', { class: 'steps' }, future.map((x) => h('li', {}, h('i', { class: 'l' + x.level }), h('span', {}, day(dateIn(x.at, S.tz), lang, true)), h('span', {}, t.level[x.level]))))),
    h('div', {}, h('h2', {}, t.log), log), more(true)];

  function more(on) {
    return h('div', {}, h('h2', {}, t.more), h('div', { class: 'opt' },
      h('button', { type: 'button', onclick: async (e) => { const el = e.currentTarget; copy(await billLink(b), el, t.copied); } }, t.link),
      h('button', { type: 'button', onclick: () => csv(b, events, say) }, t.csv),
      on && b.status === 'open' && h('button', { type: 'button', onclick: act('pause') }, t.pause), on && h('button', { type: 'button', onclick: act('close') }, t.close),
      h('button', { type: 'button', class: 'del', onclick: async () => { if (!confirm(t.delQ)) return; const r = await api('DELETE', `/bills/${b.id}`); if (!r.ok) return oops(r.error); bills = bills.filter((x) => x.id !== b.id); go('#'); } }, t.del)));
  }
}
function csv(b, events, say) {
  // A leading apostrophe stops spreadsheets from running text as a formula.
  const q = (x) => `"${String(x).replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""')}"`;
  const rows = [['time (UTC)', 'who', 'what'], ...events.map((e) => [new Date(e.at).toISOString(), e.by === 'you' ? S.name || 'you' : b.to, say(e)])];
  const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' })), download: `bilkira-${b.id}.csv` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

function makeNew() {
  const f = billForm(lang, S);
  return [h('div', {}, closer(), h('h1', {}, t.add)), h('form', { class: 'stack', novalidate: true, onsubmit: async (e) => { e.preventDefault(); const b = f.read(); if (!b) return; const r = await api('POST', '/bills', b); if (!r.ok) return oops(r.error); bills = [r.data, ...bills]; go('#bill=' + r.data.id); } }, f.el, h('button', { class: 'btn' }, t.create))];
}
function settings() {
  const own = ownForm(lang, S), hours = (v, a, b) => h('select', {}, Array.from({ length: b - a + 1 }, (_, i) => h('option', { value: a + i, selected: a + i === v }, `${a + i}:00`)));
  const from = hours(S.from, 8, 20), to = hours(S.to, 9, 21), tz = h('input', { value: S.tz, list: 'tzs', autocomplete: 'off' }), bl = langSelect(S.lang);
  const tgBox = h('div', { class: 'stack' });
  const drawTg = (force) => tgBox.replaceChildren(...(!tg.token ? [h('p', {}, t.tgNo)] : tg.chat && !force ? [h('p', {}, t.tgOk(tg.chat)), h('div', {}, btn(t.again, () => drawTg(true), 'quiet small'))] : [h('p', {}, t.tgP), h('div', { class: 'btns' },
    btn(t.tgOpen, async () => { const w = window.open('', '_blank'); const r = await api('POST', '/telegram/link'); if (r.ok && w) { w.opener = null; w.location = r.data.url; } else { w?.close(); oops(r.error); } }, 'small'),
    btn(t.tgDone, async () => { const r = await api('POST', '/telegram/connect'); if (!r.ok) return oops(r.error); tg.chat = r.data.chat; drawTg(); }, 'line small'))]));
  drawTg();
  return [h('div', {}, closer(), h('h1', {}, t.sT)), h('div', {}, h('h2', {}, t.tg), tgBox),
    h('form', { class: 'stack', novalidate: true, onsubmit: async (e) => { e.preventDefault(); const o = own.read(); if (!o) return; const r = await api('PUT', '/settings', { ...S, ...o, from: +from.value, to: +to.value, tz: tz.value.trim(), lang: bl.value }); if (!r.ok) return oops(r.error); S = r.data; toast(t.saved); } },
      h('h2', {}, t.about), own.el, field(t.ui, bl), h('h2', {}, t.hours), h('div', { class: 'two' }, field(t.from, from), field(t.to, to)), field(t.tz, tz), h('datalist', { id: 'tzs' }, (Intl.supportedValuesOf?.('timeZone') || []).map((z) => h('option', { value: z }))), h('button', { class: 'btn' }, t.save)),
    !demo && h('div', {}, btn(t.out, async () => { await api('POST', '/logout'); location.reload(); }, 'quiet small'))];
}
addEventListener('hashchange', () => { if (S) { route(); scrollTo(0, 0); } });
boot();
