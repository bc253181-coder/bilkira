import { appLink, cleanSettings, DEFAULTS, forecast, money, newBill, pack, publicView } from './core.js';
import { sender } from './send.js';
import { reminder } from './words.js';
import { billForm, F, ownForm } from './form.js';
import { $, copy, h, htmlLang, langSwitch, logo, store, uiLang } from './ui.js';
import { drawReceipt } from './print.js';

const T = {
  en: { title: 'Make a bill link', lead: 'Everything you type stays in your browser. The link itself carries the bill, so there is no account and nothing to upload.', go: 'Make the link', ready: (n) => `${n}’s bill is ready`, readyP: 'Send this message. They can pay, pick a date, split it or tell you it’s wrong.', copyMsg: 'Copy the message', copyLink: 'Copy only the link', copied: 'Copied', see: 'See what they see', edit: 'Change something', calT: 'Want reminders?', calP: 'Add six reminder dates to your calendar, spaced so nobody feels hounded. Each one holds a message ready to send. Delete the rest once you’re paid.', cal: 'Add to my calendar', bot: 'Or run the free reminder bot, which reschedules itself when they pick a date.', long: 'This link is very long because of the QR code. If WhatsApp cuts it off, remove the QR and use bank details.', cal1: (n) => `Remind ${n}` },
  zh: { title: '做一张账单链接', lead: '你填的内容都留在浏览器里。账单直接写进链接，不用注册，也不用上传任何东西。', go: '生成链接', ready: (n) => `给${n}的账单做好了`, readyP: '把这条消息发出去。对方可以付款、选日期、分期，或者告诉你哪里不对。', copyMsg: '复制这条消息', copyLink: '只复制链接', copied: '已复制', see: '看看对方看到什么', edit: '修改内容', calT: '要提醒吗？', calP: '把六个提醒日期加进日历，间隔合适，不会让人觉得被追着跑。每个提醒里都有写好的消息。收到钱后把剩下的删掉就好。', cal: '加到我的日历', bot: '也可以部署免费的提醒机器人，对方选了日期，它会自动改时间。', long: '因为带了二维码，链接很长。如果 WhatsApp 截断了，可以去掉二维码，改填银行账户。', cal1: (n) => `提醒 ${n}` },
  ms: { title: 'Buat pautan bil', lead: 'Semua yang anda taip kekal dalam pelayar anda. Bil disimpan dalam pautan itu sendiri, jadi tiada akaun dan tiada apa-apa dimuat naik.', go: 'Buat pautan', ready: (n) => `Bil untuk ${n} sudah siap`, readyP: 'Hantar mesej ini. Mereka boleh bayar, pilih tarikh, bayar ansuran atau beritahu anda jika ada yang salah.', copyMsg: 'Salin mesej', copyLink: 'Salin pautan sahaja', copied: 'Disalin', see: 'Lihat paparan mereka', edit: 'Ubah butiran', calT: 'Mahu peringatan?', calP: 'Tambah enam tarikh peringatan ke kalendar anda, dijarakkan supaya tiada siapa rasa didesak. Setiap satu ada mesej yang sedia dihantar. Padam yang selebihnya selepas anda dibayar.', cal: 'Tambah ke kalendar saya', bot: 'Atau guna bot peringatan percuma, yang mengubah jadual sendiri apabila mereka memilih tarikh.', long: 'Pautan ini sangat panjang kerana ada kod QR. Jika WhatsApp memotongnya, buang QR dan guna butiran bank.', cal1: (n) => `Ingatkan ${n}` },
};
let lang = uiLang(), t, bill, own;
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
const me = () => ({ ...DEFAULTS, lang, tz, ...store.get('me', {}) });
const start = (() => { try { const x = JSON.parse(sessionStorage.getItem('bilkira:start')); sessionStorage.removeItem('bilkira:start'); return x || {}; } catch { return {}; } })();
const tex = h('canvas'), root = $('#root'), gl = h('canvas', { class: 'gl' }), right = h('aside', { class: 'right', 'aria-hidden': 'true' }, gl);
let sheet;

const print = () => {
  const x = bill.raw();
  if (!x.items.some((i) => i.amount)) x.items = [{ ...x.items[0], amount: 4550 }];
  drawReceipt(tex, { ...x, from: own.peek().name || F[lang].nameEx, to: x.to || F[lang].toEx, items: x.items.map((i) => ({ ...i, label: i.label || F[lang].whatEx })) }, 2040);
  sheet?.redraw();
  sheet?.screen(x.to || F[lang].toEx, money(x.items.reduce((a, i) => a + (i.amount || 0), 0), x.currency));
};

function draw() {
  t = T[lang];
  document.documentElement.lang = htmlLang(lang);
  document.title = `${t.title} | Bilkira`;
  const s = me();
  if (start.currency) s.currency = start.currency;
  bill = billForm(lang, s, print0, start); own = ownForm(lang, s, print0);
  const box = h('main', { class: 'left' }, h('h1', {}, t.title), h('p', {}, t.lead),
    h('form', { novalidate: true, onsubmit: (e) => { e.preventDefault(); make(box); } }, h('section', {}, bill.el), h('section', {}, h('h2', {}, F[lang].payT), own.el), h('button', { class: 'btn go' }, t.go)));
  root.replaceChildren(h('div', {}, h('header', { class: 'bar' }, logo('../'), langSwitch(lang, (l) => { lang = l; draw(); })), box), right);
  right.classList.remove('done'); print0();
}
const print0 = () => { if (bill && own) print(); };

async function make(box) {
  const b = bill.read(); if (!b) return;
  const o = own.read(); if (!o) return;
  const s = cleanSettings({ ...me(), ...o });
  store.set('me', { ...o, currency: b.currency, lang: b.lang });
  const full = newBill(b, Date.now()), link = new URL('../b/', location.href).href.split(/[?#]/)[0] + '#b=' + await pack(publicView(full, s));
  const msg = h('p', { class: 'msg' }), via = sender({ lang, phone: b.phone, cc: s.cc, swap: () => write() });
  let text;
  const write = () => { text = reminder(full, s, 0, Date.now(), via.bare() ? '' : link); msg.textContent = text; via.set(text); };
  write();
  const form = [...box.children];
  const cp = (x, label) => h('button', { type: 'button', class: 'btn quiet', onclick: (e) => copy(x(), e.currentTarget, t.copied) }, label);
  const title = h('h1', { tabindex: -1 }, t.ready(b.to));
  right.classList.add('done'); sheet?.print();
  box.replaceChildren(title, h('p', {}, t.readyP), h('div', { class: 'out' },
    msg, via.el,
    link.length > 1800 && h('p', { class: 'hint' }, t.long),
    h('div', { class: 'acts' }, via.go, cp(() => text, t.copyMsg), cp(() => link, t.copyLink), h('a', { class: 'btn quiet', href: link, target: '_blank' }, t.see), h('button', { type: 'button', class: 'btn quiet', onclick: () => { box.replaceChildren(...form); right.classList.remove('done'); scrollTo(0, 0); } }, t.edit)),
    h('div', { class: 'also' }, h('h2', {}, t.calT), h('p', {}, t.calP), h('button', { type: 'button', class: 'btn', onclick: () => calendar(full, s, link, via.app()) }, t.cal), h('a', { class: 'link', href: '../#deploy' }, t.bot))));
  scrollTo(0, 0); title.focus({ preventScroll: true });
}

/** A standard .ics file with one alarm per planned reminder. */
function calendar(b, s, link, app) {
  const esc = (x) => x.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
  const fold = (l) => { const e = new TextEncoder(); let out = '', n = 0; for (const c of l) { const k = e.encode(c).length; if (n + k > 73) { out += '\r\n '; n = 1; } out += c; n += k; } return out; };
  const z = (x) => new Date(x).toISOString().replace(/[-:]|\.\d+/g, '');
  const rows = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bilkira//EN'];
  forecast(b, s, Date.now()).forEach((r, i) => {
    const x = { ...b, sends: Array(i).fill(0) }, text = reminder(x, s, r.level, r.at, link);
    rows.push('BEGIN:VEVENT', `UID:${b.created}-${i}@bilkira`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(r.at)}`, `DTEND:${z(r.at + 9e5)}`, `SUMMARY:${esc(t.cal1(b.to))}`, `DESCRIPTION:${esc(`${appLink(app === 'telegram' ? app : 'whatsapp', b.phone, text)}\n\n${text}`)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', `DESCRIPTION:${esc(t.cal1(b.to))}`, 'END:VALARM', 'END:VEVENT');
  });
  rows.push('END:VCALENDAR');
  const a = h('a', { href: URL.createObjectURL(new Blob([rows.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar' })), download: 'bilkira-reminders.ics' });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
draw();
(async () => { // the machine is a bonus: the form above already works without it
  try {
    await Promise.all(['800 40px "Host Grotesk"', '500 40px "Host Grotesk"', '500 40px "Martian Mono"'].map((f) => document.fonts.load(f)));
    print0();
    const { pose, stage } = await import('./stage.js'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const at = { c: [0, 3.5, 9.2], t: [0, 1.62, 0], r: [0, -.32, 0], o: 1, u: .9, l: -.06 };
    sheet = await stage(gl, { receipt: tex, calendar: tex, still, poses: [pose(0, at, at)], onKey: (id) => id === 'go' && $('form')?.requestSubmit() });
  } catch (e) { console.error(e); }
  if (sheet) { right.classList.add('live'); print0(); } else { tex.className = 'flat'; gl.replaceWith(tex); }
})();
