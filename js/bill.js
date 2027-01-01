import { addDays, addMonths, BadInput, current, dateIn, isDate, money, plainAmount, split, unpack } from './core.js';
import { sender } from './send.js';
import { answer, day } from './words.js';
import { $, copy, h, qrCanvas } from './ui.js';

const T = {
  en: {
    title: (n) => (n ? `${n} sent you a bill` : 'A bill for you'), due: 'Due', picked: 'You picked', partOf: (a, b) => `Part ${a} of ${b}, due`, total: 'Total', paidSo: 'Already paid', leftNow: 'Still to pay',
    pay: 'Pay now', claim: 'I have paid', date: 'Pick a date to pay', split: 'Pay in parts', dispute: 'The amount is wrong', back: 'Back',
    payT: 'Pay from your bank app', copy: 'Copy', copied: 'Copied', saveQr: 'Save the QR image', qrHow: 'On this phone, save the image, then choose “scan from gallery” in your bank app.',
    check: (n) => (n ? `Before you confirm, your bank app should show the name ${n}. If it shows someone else, stop and ask.` : 'Before you confirm, check the name your bank app shows. If you don’t recognise it, stop and ask.'), noPay: (n) => `${n || 'The sender'} hasn’t added payment details. Ask them how they’d like to be paid.`,
    dateT: 'Which day can you pay?', week: 'In a week', two: 'In two weeks', month: 'End of the month', next: 'In a month', other: 'Another date', okDate: (d) => `I’ll pay on ${d}`, choose: 'Choose a day',
    splitT: 'How many monthly payments?', first: 'First payment on', okSplit: 'Ask to pay this way', wrongT: 'What looks wrong?', wrongP: 'For example: I only had one coffee.', okWrong: 'Send this', claimT: 'Tell them you’ve paid?', claimP: 'They will check their account and confirm.', okClaim: 'Yes, I’ve paid',
    mine: 'Only you can see this', mark: 'Mark as paid', markQ: (a) => `Mark the remaining ${a} as paid?`, markP: 'All reminders stop. You can undo this.', markYes: 'Yes, it’s paid', undo: 'Undo “paid”',
    sendT: 'One last step', sendP: (n) => `Send this answer to ${n || 'them'} so they know.`, copyMsg: 'Copy the message',
    st: { checking: ['Waiting for confirmation', 'You said you’ve paid. They’re checking their account.'], proposed: ['Your request was sent', 'They need to agree to this plan first.'], disputed: ['They’re looking into it', 'You said something is wrong. Reminders are on hold.'], paid: ['All paid. Thank you!', 'Nothing left to do.'], closed: ['This bill is closed', 'Nothing left to do.'], paused: ['This bill is on hold', 'Nothing to do right now.'] },
    agreed: (d) => [`Noted for ${d}`, 'You won’t get a reminder before then.'], bad: 'This link doesn’t work', badP: 'It may have been cut off when it was copied. Ask the sender for a new one.', err: 'That didn’t go through. Please try again.', slow: 'Too many changes today. Please message them directly.', foot: 'This page only shows the bill. It never takes, holds or moves money. Anyone who has the link can read it.',
  },
  zh: {
    title: (n) => (n ? `${n} 发来一张账单` : '你有一张账单'), due: '到期日', picked: '你选的日期', partOf: (a, b) => `第 ${a} 期，共 ${b} 期，到期日`, total: '合计', paidSo: '已付', leftNow: '还剩',
    pay: '现在付款', claim: '我已经付了', date: '选一天付', split: '分几次付', dispute: '金额不对', back: '返回',
    payT: '用银行 App 付款', copy: '复制', copied: '已复制', saveQr: '保存二维码', qrHow: '在同一部手机上付款：先保存图片，再到银行 App 里选“从相册扫码”。',
    check: (n) => (n ? `确认付款前，银行 App 应该显示收款人 ${n}。如果是别的名字，先停下来问清楚。` : '确认付款前，看一下银行 App 显示的收款人。不认识的话，先停下来问清楚。'), noPay: (n) => `${n || '对方'}还没填收款方式，直接问一下怎么付。`,
    dateT: '你哪一天可以付？', week: '一周后', two: '两周后', month: '月底', next: '一个月后', other: '其他日期', okDate: (d) => `我 ${d} 付`, choose: '选一个日期',
    splitT: '分几个月付？', first: '第一次付款日', okSplit: '申请这样付', wrongT: '哪里不对？', wrongP: '例如：我只喝了一杯咖啡。', okWrong: '发送', claimT: '告诉对方你已经付了？', claimP: '对方会查账户，然后确认。', okClaim: '对，我付了',
    mine: '只有你看得到', mark: '标记已付', markQ: (a) => `把剩下的 ${a} 标记为已付？`, markP: '所有提醒会停止。点错了可以撤销。', markYes: '对，已经收到', undo: '撤销“已付”',
    sendT: '最后一步', sendP: (n) => `把这条回复发给${n || '对方'}，让对方知道。`, copyMsg: '复制这条消息',
    st: { checking: ['等对方确认', '你说已经付款，对方正在查账户。'], proposed: ['申请已发出', '需要对方先同意这个付款方式。'], disputed: ['对方正在核对', '你说账单有问题，提醒已经暂停。'], paid: ['已付清，谢谢！', '不用再做什么了。'], closed: ['这张账单已结束', '不用再做什么了。'], paused: ['这张账单已暂停', '目前不用做什么。'] },
    agreed: (d) => [`已记下，${d} 付`, '到那天之前不会再收到提醒。'], bad: '这个链接打不开', badP: '可能复制时少了一段。请对方重新发一次。', err: '没有发送成功，请再试一次。', slow: '今天改的次数太多了，请直接联系对方。', foot: '这个页面只显示账单，不收款、不碰钱。拿到链接的人都能看到内容。',
  },
  ms: {
    title: (n) => (n ? `${n} menghantar bil kepada anda` : 'Bil untuk anda'), due: 'Tarikh akhir', picked: 'Tarikh pilihan anda', partOf: (a, b) => `Bahagian ${a} daripada ${b}, tarikh`, total: 'Jumlah', paidSo: 'Sudah dibayar', leftNow: 'Baki',
    pay: 'Bayar sekarang', claim: 'Saya sudah bayar', date: 'Pilih tarikh bayar', split: 'Bayar ansuran', dispute: 'Jumlah tidak betul', back: 'Kembali',
    payT: 'Bayar guna aplikasi bank', copy: 'Salin', copied: 'Disalin', saveQr: 'Simpan imej QR', qrHow: 'Pada telefon ini, simpan imej, kemudian pilih “imbas dari galeri” dalam aplikasi bank.',
    check: (n) => (n ? `Sebelum sahkan, aplikasi bank patut menunjukkan nama ${n}. Jika nama lain, berhenti dan tanya dahulu.` : 'Sebelum sahkan, semak nama penerima dalam aplikasi bank. Jika tidak kenal, berhenti dan tanya dahulu.'), noPay: (n) => `${n || 'Penghantar'} belum isi cara bayaran. Tanya terus kepada mereka.`,
    dateT: 'Hari mana anda boleh bayar?', week: 'Seminggu lagi', two: 'Dua minggu lagi', month: 'Hujung bulan', next: 'Sebulan lagi', other: 'Tarikh lain', okDate: (d) => `Saya bayar pada ${d}`, choose: 'Pilih tarikh',
    splitT: 'Berapa bulan ansuran?', first: 'Bayaran pertama pada', okSplit: 'Minta bayar begini', wrongT: 'Apa yang tidak betul?', wrongP: 'Contoh: Saya minum secawan kopi sahaja.', okWrong: 'Hantar', claimT: 'Beritahu anda sudah bayar?', claimP: 'Mereka akan semak akaun dan sahkan.', okClaim: 'Ya, saya sudah bayar',
    mine: 'Hanya anda nampak', mark: 'Tandakan sudah dibayar', markQ: (a) => `Tandakan baki ${a} sebagai sudah dibayar?`, markP: 'Semua peringatan berhenti. Anda boleh buat asal.', markYes: 'Ya, sudah diterima', undo: 'Batalkan “sudah dibayar”',
    sendT: 'Langkah terakhir', sendP: (n) => `Hantar jawapan ini kepada ${n || 'mereka'}.`, copyMsg: 'Salin mesej',
    st: { checking: ['Menunggu pengesahan', 'Anda kata sudah bayar. Mereka sedang menyemak akaun.'], proposed: ['Permintaan dihantar', 'Mereka perlu setuju dahulu.'], disputed: ['Sedang disemak', 'Anda kata ada kesilapan. Peringatan ditangguhkan.'], paid: ['Selesai dibayar. Terima kasih!', 'Tiada apa-apa lagi.'], closed: ['Bil ini sudah ditutup', 'Tiada apa-apa lagi.'], paused: ['Bil ini ditangguhkan', 'Tiada apa-apa buat masa ini.'] },
    agreed: (d) => [`Dicatat untuk ${d}`, 'Tiada peringatan sebelum tarikh itu.'], bad: 'Pautan ini tidak berfungsi', badP: 'Mungkin terpotong semasa disalin. Minta pautan baharu.', err: 'Tidak berjaya. Sila cuba lagi.', slow: 'Terlalu banyak perubahan hari ini. Sila mesej mereka terus.', foot: 'Halaman ini hanya memaparkan bil. Ia tidak menerima atau memindahkan wang. Sesiapa yang ada pautan boleh membacanya.',
  },
};

const main = $('#main'), today = () => dateIn(Date.now(), Intl.DateTimeFormat().resolvedOptions().timeZone);
let v, key, t = T.en, fresh = false;

async function open() {
  const p = new URLSearchParams(location.hash.slice(1));
  const guess = (navigator.language || 'en').slice(0, 2);
  t = T[guess] || T.en;
  key = /^[0-9a-f]{32}$/.test(p.get('k') || '') ? p.get('k') : null;
  try {
    if (key) { const r = await fetch(`../api/r/${key}`); if (!r.ok) throw new BadInput('link'); v = await r.json(); }
    else v = await unpack(p.get('b') || '');
  } catch { document.title = t.bad; return main.replaceChildren(h('div', { class: 'blank' }, h('h1', {}, t.bad), h('p', {}, t.badP))); }
  render();
}

function render(panel) {
  t = T[v.lang];
  document.documentElement.lang = v.lang === 'zh' ? 'zh-Hans' : v.lang;
  document.title = t.title(v.from);
  main.replaceChildren(
    h('header', { class: 'top' }, h('span', {}), h('div', { class: 'langs' }, [['en', 'EN'], ['zh', '华语'], ['ms', 'BM']].map(([l, n]) => h('button', { type: 'button', 'aria-pressed': String(l === v.lang), lang: l === 'zh' ? 'zh-Hans' : l, onclick: () => { v.lang = l; render(); } }, n)))),
    h('div', { class: 'cols' }, slip(), h('section', { class: 'do', 'aria-live': 'polite' }, panel || home())),
    h('p', { class: 'foot' }, t.foot),
  );
  if (panel) { const f = $('.panel h2', main); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); f.closest('.do').scrollIntoView({ block: 'nearest' }); } }
}

const cur = () => current({ ...v, planBase: 0, plan: v.plan && v.paid ? adjust() : v.plan });
// The public view has no base amount, so rebuild it: a plan always covers what was left when it was made.
const adjust = () => { const base = v.amount - v.plan.reduce((a, p) => a + p.amount, 0); return base > 0 ? [{ date: v.plan[0].date, amount: base }, ...v.plan] : v.plan; };
const now = () => { const c = cur(); if (!v.plan) return c; const extra = adjust().length - v.plan.length; return { ...c, part: c.part - extra, parts: v.plan.length }; };

function slip() {
  const done = ['paid', 'closed'].includes(v.status), c = now(), m = (x) => money(x, v.currency);
  return h('article', { class: 'slip' },
    h('h1', {}, t.title(v.from)),
    h('p', { class: 'sum' }, m(done ? v.amount : c.amount)),
    !done && h('p', { class: 'when' }, (v.plan ? (c.parts > 1 ? t.partOf(c.part, c.parts) : t.picked) : t.due) + ' ', h('b', {}, day(c.date, v.lang, true))),
    h('dl', { class: 'lines' },
      v.items.map((i) => h('div', {}, h('dt', {}, i.label), h('dd', {}, m(i.amount)))),
      h('div', { class: 't' }, h('dt', {}, t.total), h('dd', {}, m(v.amount))),
      // Only a live link knows what has been paid; a bill stored inside its link cannot change.
      key && [h('div', { class: 'done' }, h('dt', {}, t.paidSo), h('dd', {}, m(v.paid))), h('div', { class: 'left' }, h('dt', {}, t.leftNow), h('dd', {}, m(v.amount - v.paid)))]));
}

const note = ([a, b], wait) => h('div', { class: 'note' + (wait ? ' wait' : ''), role: 'status' }, h('h2', {}, a), h('p', {}, b));
function home() {
  return [owner(), ...answers()];
}
// Shown only when the server says the person looking is signed in as the owner.
function owner() {
  const o = v.owner;
  if (!o || v.status === 'closed' || (v.status === 'paid' && !o.undo)) return null;
  const done = v.status === 'paid';
  return h('div', { class: 'owner' }, h('p', {}, t.mine),
    h('button', { type: 'button', class: done ? 'btn quiet' : 'btn pay', onclick: () => (done ? mine('unmark') : render(panel(t.markQ(money(v.amount - v.paid, v.currency)), h('p', {}, t.markP), h('button', { type: 'button', class: 'btn pay', onclick: () => mine('markpaid') }, t.markYes), back()))) }, done ? t.undo : '✓ ' + t.mark));
}
async function mine(type) {
  const r = await fetch(`../api/bills/${v.owner.id}/act`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type }) }).catch(() => null);
  if (!r?.ok) return render(panel(t.err, back()));
  const lang = v.lang;
  await open();
  v.lang = lang; render();
}
function answers() {
  if (v.status !== 'open') return [note(t.st[v.status], !['paid', 'closed'].includes(v.status)), ...(['proposed', 'disputed'].includes(v.status) ? [payBtn()] : [])];
  return [
    fresh && v.plan && note(t.agreed(day(now().date, v.lang))),
    payBtn(),
    h('div', { class: 'opts' }, [['claim', claim], ['date', pickDate], ['split', pickSplit], ['dispute', wrong]].map(([k, f]) => h('button', { type: 'button', onclick: () => render(f()) }, t[k]))),
  ];
}
const payBtn = () => h('button', { type: 'button', class: 'btn pay', onclick: () => render(pay()) }, t.pay);
const back = () => h('button', { type: 'button', class: 'link', onclick: () => render() }, t.back);
const panel = (title, ...kids) => h('div', { class: 'panel' }, h('h2', {}, title), ...kids);

function pay() {
  const c = now(), cp = (text) => h('button', { type: 'button', class: 'btn quiet small', onclick: (e) => copy(text, e.currentTarget, t.copied) }, t.copy);
  let qr = null;
  if (v.qr) {
    const src = qrCanvas(v.qr).toDataURL('image/png');
    qr = [h('div', { class: 'qr' }, h('img', { src, alt: 'QR', width: 260, height: 260 })), h('a', { class: 'btn quiet', href: src, download: 'payment-qr.png' }, t.saveQr), h('p', { class: 'hint' }, t.qrHow)];
  }
  return panel(t.payT,
    h('div', { class: 'pair' }, h('b', {}, money(c.amount, v.currency)), cp(plainAmount(c.amount, v.currency))),
    v.bank && h('div', { class: 'pair' }, h('p', {}, v.bank), cp((v.bank.match(/\d[\d -]{5,}\d/) || [v.bank])[0].replace(/[ -]/g, ''))),
    qr,
    v.qr || v.bank ? h('p', { class: 'check' }, t.check(v.payee)) : h('p', { class: 'check' }, t.noPay(v.from)),
    v.status === 'open' && h('button', { type: 'button', class: 'btn pay', onclick: () => send({ type: 'claim' }) }, t.okClaim), back());
}
const claim = () => panel(t.claimT, h('p', {}, t.claimP), h('button', { type: 'button', class: 'btn pay', onclick: () => send({ type: 'claim' }) }, t.okClaim), back());

const monthEnd = (d) => { const x = addDays(addMonths(d.slice(0, 8) + '01', 1), -1); return x > addDays(d, 2) ? x : addDays(addMonths(d.slice(0, 8) + '01', 2), -1); };
function dateChips(pick, three) {
  const d = today(), all = [[t.week, addDays(d, 7)], [t.two, addDays(d, 14)], [t.month, monthEnd(d)], [t.next, addMonths(d, 1)]];
  const input = h('input', { type: 'date', min: d, max: addDays(d, 365), id: 'date', onchange: () => { if (isDate(input.value) && input.value >= d) { mark(); pick(input.value); } } });
  const mark = (b) => chips.forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
  const chips = all.map(([n, x]) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { mark(e.currentTarget); input.value = ''; pick(x); } }, n, h('small', {}, day(x, v.lang))));
  return [h('div', { class: 'chips' }, chips), h('label', { class: 'field' }, h('span', {}, t.other), input)];
}
function pickDate() {
  let date;
  const ok = h('button', { type: 'button', class: 'btn', disabled: true, onclick: () => send({ type: 'plan', plan: [{ date, amount: v.amount - v.paid }] }) }, t.choose);
  return panel(t.dateT, dateChips((d) => { date = d; ok.disabled = false; ok.textContent = t.okDate(day(d, v.lang)); }), ok, back());
}
function pickSplit() {
  let n = 2, first = addDays(today(), 7), plan;
  const list = h('ol', { class: 'parts' });
  const nums = [2, 3, 4].map((x) => h('button', { type: 'button', 'aria-pressed': String(x === n), onclick: () => { n = x; draw(); } }, `× ${x}`));
  const input = h('input', { type: 'date', value: first, min: today(), max: addDays(today(), 60), onchange: () => { if (isDate(input.value) && input.value >= today()) { first = input.value; draw(); } } });
  const draw = () => {
    nums.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 2 === n)));
    plan = split(v.amount - v.paid, n).map((amount, i) => ({ date: addMonths(first, i), amount }));
    list.replaceChildren(...plan.map((p) => h('li', {}, h('span', {}, day(p.date, v.lang, true)), h('span', {}, money(p.amount, v.currency)))));
  };
  draw();
  return panel(t.splitT, h('div', { class: 'chips three' }, nums), h('label', { class: 'field' }, h('span', {}, t.first), input), list, h('button', { type: 'button', class: 'btn', onclick: () => send({ type: 'plan', plan }) }, t.okSplit), back());
}
function wrong() {
  const text = h('textarea', { maxlength: 300, placeholder: t.wrongP, 'aria-label': t.wrongT });
  return panel(t.wrongT, text, h('button', { type: 'button', class: 'btn', onclick: () => { if (!text.value.trim()) return text.focus(); send({ type: 'dispute', note: text.value.trim() }); } }, t.okWrong), back());
}

async function send(a) {
  if (!key) {
    const text = answer(a.type, v, a), via = sender({ lang: v.lang, phone: v.fromPhone });
    via.set(text);
    return render(panel(t.sendT, h('p', {}, t.sendP(v.from)), h('p', { class: 'msg' }, text),
      v.fromPhone && [via.el, via.go],
      h('button', { type: 'button', class: 'btn quiet', onclick: (e) => copy(text, e.currentTarget, t.copied) }, t.copyMsg), back()));
  }
  const btns = main.querySelectorAll('.do button');
  btns.forEach((b) => { b.disabled = true; });
  let code = 'err';
  try {
    const r = await fetch(`../api/r/${key}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(a) });
    if (r.ok) { const lang = v.lang; v = { ...(await r.json()), lang }; fresh = true; return render(); }
    if (r.status === 429) code = 'slow';
  } catch { /* offline: fall through to the message */ }
  btns.forEach((b) => { b.disabled = false; });
  $('.do .err')?.remove();
  $('.panel', main).append(h('p', { class: 'err', role: 'alert' }, t[code]));
}

addEventListener('hashchange', open);
open();
