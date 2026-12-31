// The "make a bill" form, shared by the instant generator and the dashboard.
import { addDays, BadInput, cleanBill, CURRENCIES, dateIn, phone, toMinor } from './core.js';
import { h, qrCanvas, readQr } from './ui.js';

export const F = {
  en: { to: 'Who is it for?', toEx: 'Ahmad', phone: 'Their WhatsApp number', opt: 'optional', phoneHint: 'Opens the right chat for you. It never goes into the link.', what: 'What is it for?', whatEx: 'Dinner on Saturday', amount: 'Amount', add: 'Add a line', rm: 'Remove this line', due: 'Due date', lang: 'Language of the bill', cur: 'Currency',
    name: 'Your name', nameEx: 'Mei', mine: 'Your WhatsApp number', mineHint: 'So their answer comes straight back to you. It is stored in the link.', cc: 'Country code for numbers without one', payT: 'How they can pay you', qr: 'Your payment QR code', qrBtn: 'Choose a QR image', qrHint: 'A DuitNow, PayNow, WeChat Pay or any other QR. It is read on this device, not uploaded.', qrOk: 'QR code read. This is how it will look.', qrBad: 'No QR code found in that image. Try a clearer or closer one.', qrRm: 'Remove QR', bank: 'Bank details', bankEx: 'Maybank\n5123 4567 8901', payee: 'Name on the account', payeeHint: 'They are told to check it before paying. This protects you both.',
    bad: { to: 'Add who the bill is for.', items: 'Say what each line is for.', amount: 'Enter an amount above zero, like 45.50.', due: 'Choose a due date.', phone: 'That number looks incomplete.', currency: 'Choose a currency.' } },
  zh: { to: '给谁的账单？', toEx: '阿明', phone: '对方的 WhatsApp 号码', opt: '可不填', phoneHint: '方便直接打开对话，不会写进链接。', what: '什么费用？', whatEx: '星期六的晚餐', amount: '金额', add: '再加一项', rm: '删除这一项', due: '到期日', lang: '账单语言', cur: '货币',
    name: '你的名字', nameEx: '小美', mine: '你的 WhatsApp 号码', mineHint: '对方的回复会直接发给你。这个号码会存在链接里。', cc: '没写国家码时默认用', payT: '对方怎么付给你', qr: '你的收款二维码', qrBtn: '选择二维码图片', qrHint: 'DuitNow、PayNow、微信收款码等都可以。只在你的设备上读取，不会上传。', qrOk: '已读出二维码，对方看到的是这样。', qrBad: '图片里没找到二维码，换一张更清楚或更近的。', qrRm: '移除二维码', bank: '银行账户', bankEx: 'Maybank\n5123 4567 8901', payee: '账户名字', payeeHint: '页面会提醒对方付款前核对这个名字，对你们都安全。',
    bad: { to: '请填写账单给谁。', items: '每一项都要写明是什么费用。', amount: '请输入大于零的金额，例如 45.50。', due: '请选择到期日。', phone: '这个号码好像不完整。', currency: '请选择货币。' } },
  ms: { to: 'Bil ini untuk siapa?', toEx: 'Ahmad', phone: 'Nombor WhatsApp mereka', opt: 'pilihan', phoneHint: 'Supaya sembang yang betul terus dibuka. Nombor ini tidak dimasukkan dalam pautan.', what: 'Untuk apa?', whatEx: 'Makan malam Sabtu', amount: 'Jumlah', add: 'Tambah baris', rm: 'Buang baris ini', due: 'Tarikh akhir', lang: 'Bahasa bil', cur: 'Mata wang',
    name: 'Nama anda', nameEx: 'Aina', mine: 'Nombor WhatsApp anda', mineHint: 'Supaya jawapan mereka terus sampai kepada anda. Nombor ini disimpan dalam pautan.', cc: 'Kod negara untuk nombor tanpa kod', payT: 'Cara mereka boleh bayar anda', qr: 'Kod QR bayaran anda', qrBtn: 'Pilih imej QR', qrHint: 'DuitNow, PayNow, WeChat Pay atau QR lain. Dibaca pada peranti ini sahaja, tidak dimuat naik.', qrOk: 'Kod QR berjaya dibaca. Beginilah rupanya nanti.', qrBad: 'Tiada kod QR dijumpai dalam imej itu. Cuba imej yang lebih jelas atau lebih dekat.', qrRm: 'Buang QR', bank: 'Butiran bank', bankEx: 'Maybank\n5123 4567 8901', payee: 'Nama pada akaun', payeeHint: 'Mereka diminta menyemak nama ini sebelum membayar. Ini melindungi kedua-dua pihak.',
    bad: { to: 'Isi nama penerima bil.', items: 'Nyatakan setiap baris untuk apa.', amount: 'Masukkan jumlah lebih daripada sifar, contohnya 45.50.', due: 'Pilih tarikh akhir.', phone: 'Nombor itu nampaknya tidak lengkap.', currency: 'Pilih mata wang.' } },
};
const field = (label, input, hint) => h('label', { class: 'field' }, h('span', {}, label), input, hint && h('small', {}, hint));
const LANG = [['en', 'English'], ['zh', '华语'], ['ms', 'Bahasa Melayu']];
export const langSelect = (value) => h('select', { name: 'lang' }, LANG.map(([v, n]) => h('option', { value: v, selected: v === value }, n)));
export const curSelect = (value) => h('select', { name: 'currency' }, CURRENCIES.map((c) => h('option', { selected: c === value }, c)));

/** Who, what, how much, when. */
export function billForm(lang, s, onchange, start = {}) {
  const t = F[lang], err = h('p', { class: 'err', role: 'alert' });
  const to = h('input', { name: 'to', maxlength: 60, placeholder: t.toEx, autocomplete: 'off', value: start.to || '' });
  const tel = h('input', { name: 'phone', type: 'tel', inputmode: 'tel', placeholder: '012-345 6789', autocomplete: 'off' });
  const due = h('input', { name: 'due', type: 'date', value: start.due || addDays(dateIn(Date.now(), s.tz), 7) });
  const lg = langSelect(s.lang), cur = curSelect(s.currency), lines = h('div', { class: 'items' });
  const line = (label = '', amount = '') => {
    const el = h('div', { class: 'item' },
      h('input', { class: 'label', maxlength: 80, placeholder: t.whatEx, 'aria-label': t.what, autocomplete: 'off', value: label }),
      h('input', { class: 'amt', inputmode: 'decimal', placeholder: '45.50', 'aria-label': t.amount, autocomplete: 'off', value: amount }),
      h('button', { type: 'button', class: 'rm', 'aria-label': t.rm, onclick: () => { el.remove(); sync(); } }, '×'));
    return el;
  };
  const sync = () => { lines.classList.toggle('one', lines.children.length < 2); add.hidden = lines.children.length >= 20; onchange?.(); };
  const add = h('button', { type: 'button', class: 'link', onclick: () => { const l = line(); lines.append(l); sync(); l.firstChild.focus(); } }, t.add);
  lines.append(line(start.what || '', start.amount || ''));
  const el = h('div', { class: 'stack', oninput: () => { err.textContent = ''; el.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid')); onchange?.(); } },
    field(t.to, to),
    h('div', { class: 'field' }, h('div', { class: 'heads' }, h('span', {}, t.what), h('span', {}, t.amount)), lines, add),
    h('div', { class: 'two' }, field(t.due, due), field(t.cur, cur)),
    h('div', { class: 'two' }, field(`${t.phone} (${t.opt})`, tel, t.phoneHint), field(t.lang, lg)), err);
  const raw = () => ({ to: to.value, phone: phone(tel.value, s.cc), currency: cur.value, due: due.value, lang: lg.value, items: [...lines.children].map((l) => ({ label: l.children[0].value.trim(), amount: toMinor(l.children[1].value, cur.value) })) });
  sync();
  return {
    el, raw,
    /** Returns a clean bill, or marks the first problem and returns null. */
    read() {
      const x = raw();
      const stop = (code, input) => { err.textContent = t.bad[code] || code; input.setAttribute('aria-invalid', 'true'); input.focus(); return null; };
      if (!x.to.trim()) return stop('to', to);
      for (const l of lines.children) { if (!l.children[0].value.trim()) return stop('items', l.children[0]); if (!toMinor(l.children[1].value, cur.value)) return stop('amount', l.children[1]); }
      if (tel.value.trim() && !x.phone) return stop('phone', tel);
      try { return cleanBill(x); } catch (e) { if (e instanceof BadInput) return stop(e.message, e.message === 'due' ? due : to); throw e; }
    },
  };
}

/** Your own details: name, number, QR, bank. */
export function ownForm(lang, s, onchange) {
  const t = F[lang];
  let qr = s.qr;
  const name = h('input', { maxlength: 60, placeholder: t.nameEx, autocomplete: 'name', value: s.name });
  const tel = h('input', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', placeholder: '012-345 6789', value: s.phone ? '+' + s.phone : '' });
  const bank = h('textarea', { maxlength: 200, rows: 2, placeholder: t.bankEx, value: s.bank });
  const payee = h('input', { maxlength: 60, autocomplete: 'off', value: s.payee });
  const shown = h('div', { class: 'qrbox', 'aria-live': 'polite' });
  const file = h('input', { type: 'file', accept: 'image/*', class: 'file', onchange: async () => {
    if (!file.files[0]) return;
    let r = '';
    try { r = await readQr(file.files[0]); } catch { /* not an image */ }
    file.value = '';
    if (r && r.length <= 700) { qr = r; draw(t.qrOk); onchange?.(); } else draw(null, t.qrBad);
  } });
  const draw = (ok, bad) => shown.replaceChildren(...[
    qr && h('img', { src: qrCanvas(qr, 300).toDataURL(), alt: t.qr, width: 132, height: 132 }),
    h('div', {}, ok && h('p', {}, ok), bad && h('p', { class: 'err' }, bad), h('label', { class: 'btn quiet small' }, t.qrBtn, file), qr && h('button', { type: 'button', class: 'link', onclick: () => { qr = ''; draw(); onchange?.(); } }, t.qrRm), h('small', {}, t.qrHint)),
  ].filter(Boolean));
  draw();
  const el = h('div', { class: 'stack', oninput: () => { tel.removeAttribute('aria-invalid'); onchange?.(); } },
    h('div', { class: 'two' }, field(t.name, name), field(`${t.mine} (${t.opt})`, tel, t.mineHint)),
    h('div', { class: 'field' }, h('span', {}, t.qr), shown),
    h('div', { class: 'two' }, field(`${t.bank} (${t.opt})`, bank), field(`${t.payee} (${t.opt})`, payee, t.payeeHint)));
  return { el, read() {
    const p = phone(tel.value, s.cc);
    if (tel.value.trim() && !p) { tel.setAttribute('aria-invalid', 'true'); tel.focus(); return null; }
    return { name: name.value.trim(), phone: p, qr, bank: bank.value, payee: payee.value.trim() };
  }, peek: () => ({ name: name.value }) };
}
export { field };
