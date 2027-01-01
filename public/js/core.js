// Bilkira core. Pure functions, no network, no storage, no clock of its own.
// The browser demo and the Cloudflare Worker both run this exact file.

export const DAY = 864e5;
export const CURRENCIES = ['MYR', 'SGD', 'USD', 'CNY', 'HKD', 'TWD', 'EUR', 'GBP', 'AUD', 'IDR', 'THB', 'PHP', 'INR', 'JPY'];
export const LANGS = ['en', 'zh', 'ms'];

// Days after the due (or promised) date, and how firm that reminder is.
export const STEPS = [
  { day: 0, level: 1 },
  { day: 3, level: 1 },
  { day: 7, level: 2 },
  { day: 14, level: 2 },
  { day: 21, level: 3 },
  { day: 35, level: 3 },
];
export const MAX_PER_WEEK = 3;
export const DEFAULTS = { name: '', phone: '', lang: 'en', tz: 'Asia/Kuala_Lumpur', from: 10, to: 20, currency: 'MYR', cc: '60', qr: '', bank: '', payee: '' };

export class BadInput extends Error {}
const bad = (code) => { throw new BadInput(code); };

/* ---------- dates ---------- */
export const isDate = (s) => typeof s === 'string' && /^20\d\d-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
export const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / DAY);
export const addMonths = (d, n) => {
  const [y, m, day] = d.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(day, last))).toISOString().slice(0, 10);
};

const partsIn = (t, tz) => {
  const p = {};
  for (const x of new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(t)) p[x.type] = x.value;
  return p;
};
export const dateIn = (t, tz) => { const p = partsIn(t, tz); return `${p.year}-${p.month}-${p.day}`; };
export const hourIn = (t, tz) => Number(partsIn(t, tz).hour);
/** UTC milliseconds for a wall-clock hour in a time zone. */
export const atHour = (date, hour, tz) => {
  const want = Date.parse(`${date}T${String(hour).padStart(2, '0')}:00:00Z`);
  let t = want;
  for (let i = 0; i < 2; i++) {
    const p = partsIn(t, tz);
    t += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  }
  return t;
};
export const isTz = (tz) => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return !!tz; } catch { return false; } };

/* ---------- money (integers in the smallest unit) ---------- */
export const digits = (cur) => new Intl.NumberFormat('en', { style: 'currency', currency: cur }).resolvedOptions().maximumFractionDigits;
export const toMinor = (text, cur) => {
  const s = String(text ?? '').replace(/[,\s]/g, '');
  if (!/^\d+(\.\d+)?$/.test(s)) return 0;
  const [whole, frac = ''] = s.split('.');
  const d = digits(cur);
  if (frac.length > d && /[1-9]/.test(frac.slice(d))) return 0;
  return Number(whole + frac.slice(0, d).padEnd(d, '0'));
};
export const plainAmount = (minor, cur) => (minor / 10 ** digits(cur)).toFixed(digits(cur));
export const money = (minor, cur) => {
  const n = new Intl.NumberFormat('en', { minimumFractionDigits: digits(cur), maximumFractionDigits: digits(cur) }).format(minor / 10 ** digits(cur));
  return `${{ MYR: 'RM', SGD: 'S$', USD: 'US$', CNY: '¥', HKD: 'HK$', TWD: 'NT$', EUR: '€', GBP: '£', AUD: 'A$', IDR: 'Rp', THB: '฿', PHP: '₱', INR: '₹', JPY: 'JP¥' }[cur] || cur + ' '}${n}`;
};
/** Splits an amount into n parts that always add back up to it. */
export const split = (minor, n) => Array.from({ length: n }, (_, i) => Math.floor(minor / n) + (i < minor % n ? 1 : 0));

/* ---------- phone ---------- */
/** "012-345 6789" with country code 60 becomes "60123456789". Returns '' when unusable. */
export const phone = (raw, cc = '60') => {
  const s = String(raw ?? '').trim();
  let d = s.replace(/\D/g, '');
  if (s.startsWith('+')) { /* already international */ }
  else if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = cc + d.slice(1);
  else if (!d.startsWith(cc)) d = cc + d;
  return /^[1-9]\d{7,14}$/.test(d) ? d : '';
};
export const APPS = ['whatsapp', 'telegram', 'sms', 'email'];
/** Opens the sender's own app with the message filled in. '' when that app has no way to do it. */
export function appLink(app, to, text) {
  const e = encodeURIComponent, url = /https?:\/\/\S+/.exec(text)?.[0];
  if (app === 'telegram') return to ? `https://t.me/+${to}?text=${e(text)}` : url ? `https://t.me/share/url?url=${e(url)}&text=${e(text.replace(url, '').replace(/\n+/g, '\n').trim())}` : '';
  if (app === 'sms') return `sms:${to ? '+' + to : ''}?&body=${e(text)}`; // "?&" is read by both iPhone and Android
  if (app === 'email') return `mailto:?subject=${e(text.split(/[,，:：]/)[0])}&body=${e(text.replace(/\n/g, '\r\n'))}`;
  return `https://wa.me/${to || ''}?text=${e(text)}`;
}
/** Malaysian networks block every SMS that holds a link, so those go out without one. */
export const noLinks = (app, to, cc = '') => app === 'sms' && (to || cc).startsWith('60');

/* ---------- bills ---------- */
const str = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, max);
const multi = (v, max) => String(v ?? '').split('\n').map((l) => str(l, max)).filter(Boolean).slice(0, 6).join('\n').slice(0, max);
const whole = (v) => Number.isSafeInteger(v) && v > 0 && v <= 1e13;

/** Validates untrusted input (a form, an API body or a decoded link). */
export function cleanBill(x) {
  if (!x || typeof x !== 'object') bad('bill');
  const currency = CURRENCIES.includes(x.currency) ? x.currency : bad('currency');
  const items = (Array.isArray(x.items) ? x.items : []).slice(0, 20).map((i) => ({ label: str(i?.label, 80), amount: i?.amount }));
  if (!items.length || items.some((i) => !i.label)) bad('items');
  if (items.some((i) => !whole(i.amount))) bad('amount');
  const amount = items.reduce((a, i) => a + i.amount, 0);
  if (!whole(amount)) bad('amount');
  return {
    to: str(x.to, 60) || bad('to'),
    phone: /^[1-9]\d{7,14}$/.test(x.phone || '') ? x.phone : '',
    currency, items, amount,
    due: isDate(x.due) ? x.due : bad('due'),
    lang: LANGS.includes(x.lang) ? x.lang : 'en',
  };
}
export function cleanSettings(x) {
  const s = { ...DEFAULTS, ...x };
  const from = Number(s.from), to = Number(s.to);
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 8 || to > 21 || to - from < 1) bad('hours');
  return {
    name: str(s.name, 60), phone: /^[1-9]\d{7,14}$/.test(s.phone) ? s.phone : '',
    lang: LANGS.includes(s.lang) ? s.lang : 'en', tz: isTz(s.tz) ? s.tz : bad('tz'), from, to,
    currency: CURRENCIES.includes(s.currency) ? s.currency : 'MYR', cc: /^[1-9]\d{0,2}$/.test(s.cc) ? s.cc : '60',
    qr: str(s.qr, 700), bank: multi(s.bank, 200), payee: str(s.payee, 60),
  };
}
export const newBill = (input, now) => ({ ...cleanBill(input), created: now, status: 'open', paid: 0, plan: null, planBase: 0, proposal: null, step: 0, stepAt: 0, sends: [], broken: 0, moves: 0, shared: false });

export const left = (b) => Math.max(0, b.amount - b.paid);

/** What is owed next: the bill itself, a promised date, or the current instalment. */
export function current(b) {
  if (!b.plan) return { date: b.due, amount: left(b), promised: false, part: 1, parts: 1 };
  let sum = 0;
  const paid = b.paid - b.planBase;
  for (let i = 0; i < b.plan.length; i++) {
    sum += b.plan[i].amount;
    if (sum > paid) return { date: b.plan[i].date, amount: Math.min(sum - paid, left(b)), promised: true, part: i + 1, parts: b.plan.length };
  }
  const z = b.plan[b.plan.length - 1];
  return { date: z.date, amount: left(b), promised: true, part: b.plan.length, parts: b.plan.length };
}

/* ---------- the schedule ---------- */
const intoHours = (t, s) => {
  const d = dateIn(t, s.tz), h = hourIn(t, s.tz);
  if (h < s.from) return atHour(d, s.from, s.tz);
  if (h >= s.to) return atHour(addDays(d, 1), s.from, s.tz);
  return t;
};
export const inHours = (t, s) => intoHours(t, s) === t;

/** The next reminder, or null when nothing should be sent. `now` only matters for display. */
export function next(b, s) {
  if (b.status !== 'open' || left(b) <= 0 || b.step >= STEPS.length) return null;
  const { date, promised } = current(b);
  const step = STEPS[b.step];
  let t = atHour(addDays(date, step.day), s.from, s.tz);
  // Late start or a late send never bunches reminders together: keep the planned gap.
  if (b.stepAt) t = Math.max(t, b.stepAt + (b.step ? step.day - STEPS[b.step - 1].day : 1) * DAY);
  t = Math.max(t, b.created);
  const third = b.sends[b.sends.length - MAX_PER_WEEK];
  if (third) t = Math.max(t, third + 7 * DAY);
  return { at: intoHours(t, s), step: b.step, level: Math.min(3, step.level + b.broken + (promised && b.step ? 1 : 0)) };
}

/** Every reminder still to come if nobody replies. Used for the preview. */
export function forecast(b, s, now) {
  const out = [];
  let x = b;
  for (let n = next(x, s); n; n = next(x, s)) {
    const at = intoHours(Math.max(n.at, now), s);
    out.push({ ...n, at });
    x = { ...x, step: x.step + 1, stepAt: at, sends: [...x.sends, at] };
  }
  return out;
}

/* ---------- things that happen to a bill ---------- */
const cleanPlan = (b, plan, today) => {
  if (!Array.isArray(plan) || plan.length < 1 || plan.length > 12) bad('plan');
  const p = plan.map((x) => ({ date: x?.date, amount: x?.amount }));
  if (p.some((x, i) => !isDate(x.date) || !whole(x.amount) || x.date < (i ? addDays(p[i - 1].date, 1) : today))) bad('plan');
  if (p.reduce((a, x) => a + x.amount, 0) !== left(b)) bad('plan');
  if (daysBetween(today, p[p.length - 1].date) > 370) bad('plan');
  return p;
};
const usePlan = (b, plan, today) => {
  const missed = b.plan && current(b).date < today;
  return { ...b, status: 'open', plan, planBase: b.paid, proposal: null, step: 0, stepAt: 0, broken: b.broken + (missed ? 1 : 0) };
};
const MINE = ['share', 'sent', 'skip', 'pay', 'markpaid', 'unmark', 'plan', 'accept', 'decline', 'notpaid', 'reopen', 'pause', 'close', 'dispute', 'claim'];
const THEIRS = ['claim', 'plan', 'dispute'];

/**
 * Applies one action and returns the new bill plus a log entry.
 * by: 'you' (the person owed) or 'them' (the person who owes).
 */
export function act(b, a, { now, by, settings }) {
  if (!(by === 'you' ? MINE : THEIRS).includes(a?.type)) bad('action');
  if (['paid', 'closed'].includes(b.status) && !(by === 'you' && ['reopen', 'unmark'].includes(a.type))) bad('finished');
  const today = dateIn(now, settings.tz);
  const log = (type, data = {}) => ({ at: now, by, type, data });
  switch (a.type) {
    case 'share': // the first hello: not a reminder, but give them a day before one
      return { bill: { ...b, shared: true, stepAt: Math.max(b.stepAt, now) }, event: log('share') };
    case 'sent': {
      if (b.status !== 'open') bad('action');
      const level = next(b, settings)?.level || 1;
      return { bill: { ...b, shared: true, step: Math.min(b.step + 1, STEPS.length), stepAt: now, sends: [...b.sends, now].slice(-20) }, event: log('sent', { level }) };
    }
    case 'skip':
      return { bill: { ...b, step: Math.min(b.step + 1, STEPS.length), stepAt: now }, event: log('skip') };
    case 'pay': {
      if (!whole(a.amount) || a.amount > left(b)) bad('amount');
      const before = current(b);
      const x = { ...b, paid: b.paid + a.amount, status: 'open', proposal: null };
      if (!left(x)) return { bill: { ...x, status: 'paid' }, event: log('paid', { amount: a.amount }) };
      const moved = x.plan && current(x).part !== before.part;
      return { bill: { ...x, step: moved ? 0 : x.step, stepAt: moved ? 0 : now }, event: log('part', { amount: a.amount }) };
    }
    case 'markpaid': // the money arrived some other way: settle what is left, and keep what it was for an undo
      return { bill: { ...b, paid: b.amount, status: 'paid', proposal: null, undo: { paid: b.paid, status: b.status, proposal: b.proposal } }, event: log('paid', { amount: left(b) }) };
    case 'unmark':
      if (b.status !== 'paid' || !b.undo) bad('action');
      return { bill: { ...b, ...b.undo, undo: null }, event: log('unmark') };
    case 'claim':
      return { bill: { ...b, status: 'checking' }, event: log('claim') };
    case 'notpaid':
      if (b.status !== 'checking') bad('action');
      return { bill: { ...b, status: 'open', stepAt: now }, event: log('notpaid') };
    case 'plan': {
      const plan = cleanPlan(b, a.plan, today);
      // One date within a month is accepted on the spot, twice. Anything bigger is a request.
      const easy = plan.length === 1 && daysBetween(today, plan[0].date) <= 31 && b.moves < 2 && b.status === 'open';
      if (by === 'you' || easy) return { bill: { ...usePlan(b, plan, today), moves: b.moves + (by === 'them' ? 1 : 0) }, event: log('plan', { plan }) };
      return { bill: { ...b, status: 'proposed', proposal: plan }, event: log('propose', { plan }) };
    }
    case 'accept':
      if (b.status !== 'proposed') bad('action');
      return { bill: usePlan(b, cleanPlan(b, b.proposal, b.proposal[0].date < today ? b.proposal[0].date : today), today), event: log('accept', { plan: b.proposal }) };
    case 'decline':
      if (b.status !== 'proposed') bad('action');
      return { bill: { ...b, status: 'open', proposal: null, stepAt: now }, event: log('decline') };
    case 'dispute':
      return { bill: { ...b, status: 'disputed' }, event: log('dispute', { note: str(a.note, 300) }) };
    case 'pause':
      return { bill: { ...b, status: 'paused' }, event: log('pause') };
    case 'reopen':
      return { bill: { ...b, status: left(b) ? 'open' : 'paid', proposal: null, stepAt: b.stepAt ? now : 0 }, event: log('reopen') };
    case 'close':
      return { bill: { ...b, status: 'closed' }, event: log('close') };
  }
}

/** The part of a bill the other person is allowed to see. */
export const publicView = (b, s) => ({
  from: s.name, fromPhone: s.phone, to: b.to, currency: b.currency, items: b.items, amount: b.amount, paid: b.paid,
  due: b.due, plan: b.plan, status: b.status, lang: b.lang, qr: s.qr, bank: s.bank, payee: s.payee,
});

/* ---------- a whole bill inside a link ---------- */
const b64 = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const pipe = async (u8, stream, max = 1e5) => {
  const r = new Blob([u8]).stream().pipeThrough(stream).getReader();
  const out = [];
  let n = 0;
  for (let c = await r.read(); !c.done; c = await r.read()) {
    n += c.value.length;
    if (n > max) bad('link');
    out.push(c.value);
  }
  return new Uint8Array(await new Blob(out).arrayBuffer());
};
export async function pack(v) {
  const a = [1, v.from, v.fromPhone, v.to, v.currency, v.items.map((i) => [i.label, i.amount]), v.due, v.lang, v.qr, v.bank, v.payee];
  return b64(await pipe(new TextEncoder().encode(JSON.stringify(a)), new CompressionStream('deflate-raw')));
}
export async function unpack(text) {
  if (!/^[\w-]{10,8000}$/.test(text)) bad('link');
  let a;
  try { a = JSON.parse(new TextDecoder().decode(await pipe(unb64(text), new DecompressionStream('deflate-raw')))); } catch { bad('link'); }
  if (!Array.isArray(a) || a[0] !== 1 || !Array.isArray(a[5])) bad('link');
  const bill = cleanBill({ to: a[3], currency: a[4], items: a[5].map((i) => ({ label: i?.[0], amount: i?.[1] })), due: a[6], lang: a[7] });
  const s = cleanSettings({ name: a[1], phone: a[2], qr: a[8], bank: a[9], payee: a[10] });
  return publicView({ ...bill, paid: 0, plan: null, status: 'open' }, s);
}
