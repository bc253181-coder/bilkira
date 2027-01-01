import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../public/js/core.js';
import { reminder, replyFor, REASONS, answer } from '../public/js/words.js';

const s = K.cleanSettings({ name: 'Mei', phone: '60123456789' });
const t0 = K.atHour('2027-01-05', 12, s.tz);
const input = { to: 'Ahmad', currency: 'MYR', items: [{ label: 'Dinner', amount: 10000 }], due: '2027-01-10', lang: 'en' };
const mk = (o = {}) => K.newBill({ ...input, ...o }, t0);
const you = (b, a, now) => K.act(b, a, { now, by: 'you', settings: s }).bill;
const them = (b, a, now) => K.act(b, a, { now, by: 'them', settings: s }).bill;
const on = (t) => K.dateIn(t, s.tz);
const days = (b, now = t0) => K.forecast(b, s, now).map((x) => on(x.at));

test('money: text to minor units and back', () => {
  assert.equal(K.toMinor('1,234.5', 'MYR'), 123450);
  assert.equal(K.toMinor('0.29', 'MYR'), 29);
  assert.equal(K.toMinor('500', 'JPY'), 500);
  for (const x of ['', '-5', 'abc', '1.234', '1e5']) assert.equal(K.toMinor(x, 'MYR'), 0, x);
  assert.equal(K.money(123450, 'MYR'), 'RM1,234.50');
  assert.equal(K.split(10000, 3).reduce((a, b) => a + b), 10000);
});
test('phone numbers become wa.me numbers', () => {
  assert.equal(K.phone('012-345 6789'), '60123456789');
  assert.equal(K.phone('+65 9123 4567'), '6591234567');
  assert.equal(K.phone('60123456789'), '60123456789');
  assert.equal(K.phone('123'), '');
});
test('time zones, including daylight saving', () => {
  assert.equal(new Date(K.atHour('2027-01-10', 10, 'Asia/Kuala_Lumpur')).toISOString(), '2027-01-10T02:00:00.000Z');
  assert.equal(new Date(K.atHour('2027-07-10', 10, 'America/New_York')).toISOString(), '2027-07-10T14:00:00.000Z');
  assert.equal(new Date(K.atHour('2027-01-10', 10, 'America/New_York')).toISOString(), '2027-01-10T15:00:00.000Z');
  assert.equal(K.addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(K.isDate('2027-02-30'), false);
});
test('schedule: six reminders on fixed days, three levels, then it stops', () => {
  const f = K.forecast(mk(), s, t0);
  assert.deepEqual(f.map((x) => on(x.at)), ['2027-01-10', '2027-01-13', '2027-01-17', '2027-01-24', '2027-01-31', '2027-02-14']);
  assert.deepEqual(f.map((x) => x.level), [1, 1, 2, 2, 3, 3]);
  assert.ok(f.every((x) => K.hourIn(x.at, s.tz) === 10));
});
test('an old debt starts friendly and is never bunched up', () => {
  const f = K.forecast(mk({ due: '2026-06-01' }), s, t0);
  assert.equal(f[0].level, 1);
  assert.equal(on(f[0].at), '2027-01-05');
  for (let i = 1; i < f.length; i++) assert.ok(f[i].at - f[i - 1].at >= 3 * K.DAY);
});
test('never outside sending hours, never over three in seven days', () => {
  for (let h = 0; h < 24; h++) {
    let b = K.newBill({ ...input, due: '2026-12-01' }, K.atHour('2027-01-05', h, s.tz));
    let now = b.created;
    for (let i = 0; i < 20; i++) {
      const n = K.next(b, s);
      if (!n) break;
      now = Math.max(now, n.at);
      assert.ok(K.inHours(n.at, s), `hour ${K.hourIn(n.at, s.tz)}`);
      b = you(b, { type: 'sent' }, now);
      if (i % 2) b = you(b, { type: 'plan', plan: [{ date: on(now), amount: K.left(b) }] }, now);
      assert.ok(b.sends.filter((x) => x > now - 7 * K.DAY).length <= 3);
    }
  }
});
test('a promised date silences everything until that day', () => {
  const b = them(mk(), { type: 'plan', plan: [{ date: '2027-01-20', amount: 10000 }] }, t0);
  assert.equal(b.status, 'open');
  assert.equal(days(b)[0], '2027-01-20');
});
test('a broken promise makes the next round firmer', () => {
  let b = them(mk(), { type: 'plan', plan: [{ date: '2027-01-12', amount: 10000 }] }, t0);
  b = them(b, { type: 'plan', plan: [{ date: '2027-01-25', amount: 10000 }] }, K.atHour('2027-01-15', 12, s.tz));
  assert.equal(b.broken, 1);
  assert.equal(K.next(b, s).level, 2);
});
test('they can move the date twice; the third time is a request', () => {
  let b = mk();
  for (const d of ['2027-01-12', '2027-01-14']) b = them(b, { type: 'plan', plan: [{ date: d, amount: 10000 }] }, t0);
  b = them(b, { type: 'plan', plan: [{ date: '2027-01-16', amount: 10000 }] }, t0);
  assert.equal(b.status, 'proposed');
  assert.equal(K.next(b, s), null);
  assert.equal(you(b, { type: 'accept' }, t0).plan[0].date, '2027-01-16');
  assert.equal(you(b, { type: 'decline' }, t0).status, 'open');
});
test('instalments: ask for one part at a time and move on when it is paid', () => {
  const plan = [['2027-01-15', 3334], ['2027-02-15', 3333], ['2027-03-15', 3333]].map(([date, amount]) => ({ date, amount }));
  let b = you(them(mk(), { type: 'plan', plan }, t0), { type: 'accept' }, t0);
  assert.equal(K.current(b).amount, 3334);
  b = you(b, { type: 'sent' }, K.next(b, s).at);
  b = you(b, { type: 'pay', amount: 3334 }, K.atHour('2027-01-16', 12, s.tz));
  assert.deepEqual([K.current(b).part, K.current(b).amount, b.step, on(K.next(b, s).at)], [2, 3333, 0, '2027-02-15']);
  b = you(b, { type: 'pay', amount: 1000 }, K.atHour('2027-02-15', 12, s.tz));
  assert.equal(K.current(b).amount, 2333);
  b = you(b, { type: 'pay', amount: 5666 }, K.atHour('2027-02-16', 12, s.tz));
  assert.equal(b.status, 'paid');
});
test('paid, disputed, paused, claimed and closed bills send nothing', () => {
  for (const a of [{ type: 'pay', amount: 10000 }, { type: 'dispute' }, { type: 'pause' }, { type: 'claim' }, { type: 'close' }]) assert.equal(K.next(you(mk(), a, t0), s), null, a.type);
  assert.ok(K.next(you(you(mk(), { type: 'pause' }, t0), { type: 'reopen' }, t0), s));
});
test('marking as paid settles the rest, silences reminders and can be undone', () => {
  const part = you(mk(), { type: 'pay', amount: 2500 }, t0);
  const done = you(part, { type: 'markpaid' }, t0);
  assert.equal(done.status, 'paid'); assert.equal(K.left(done), 0); assert.equal(K.next(done, s), null); assert.deepEqual(K.forecast(done, s, t0), []);
  const back = you(done, { type: 'unmark' }, t0);
  assert.equal(back.status, 'open'); assert.equal(back.paid, 2500); assert.deepEqual(K.next(back, s), K.next(part, s));
  for (const type of ['markpaid', 'unmark']) assert.throws(() => them(mk(), { type }, t0), K.BadInput, type);
  assert.throws(() => you(mk(), { type: 'unmark' }, t0), K.BadInput);
});
test('the other person cannot mark a bill paid or change your side', () => {
  for (const type of ['pay', 'sent', 'close', 'accept', 'reopen', 'notpaid', 'constructor']) assert.throws(() => them(mk(), { type, amount: 10000 }, t0), K.BadInput, type);
  assert.throws(() => them(you(mk(), { type: 'pay', amount: 10000 }, t0), { type: 'dispute' }, t0), K.BadInput);
});
test('bad plans and payments are refused', () => {
  const p = (plan) => () => them(mk(), { type: 'plan', plan }, t0);
  assert.throws(p([{ date: '2027-01-20', amount: 9999 }]));
  assert.throws(p([{ date: '2026-01-20', amount: 10000 }]));
  assert.throws(p([{ date: '2029-01-20', amount: 10000 }]));
  assert.throws(p([{ date: '2027-01-20', amount: 5000 }, { date: '2027-01-20', amount: 5000 }]));
  assert.throws(p([]));
  assert.throws(() => you(mk(), { type: 'pay', amount: 10001 }, t0));
  assert.throws(() => you(mk(), { type: 'pay', amount: 0.5 }, t0));
});
test('a bill survives the trip through a link', async () => {
  const v = K.publicView(mk({ lang: 'zh', to: '阿明 🍜' }), K.cleanSettings({ ...s, qr: '000201010211ABC', bank: 'Maybank\n1234', payee: 'TAN MEI' }));
  assert.deepEqual(await K.unpack(await K.pack(v)), v);
});
test('hostile links are refused', async () => {
  for (const x of ['', 'abc', 'A'.repeat(9000), '<script>', 'x'.repeat(50)]) await assert.rejects(K.unpack(x), K.BadInput);
  const v = K.publicView(mk(), s);
  await assert.rejects(K.unpack(await K.pack({ ...v, items: [{ label: 'x', amount: -5 }] })), K.BadInput);
  await assert.rejects(K.unpack(await K.pack({ ...v, bank: '0'.repeat(300000) })), K.BadInput);
});
test('a reminder sent early never claims the day has come', () => {
  const b = them(mk(), { type: 'plan', plan: [{ date: '2027-01-20', amount: 10000 }] }, t0);
  assert.match(reminder(b, s, 1, t0, 'LINK'), /due 20 Jan/);
  assert.match(reminder(b, s, 1, K.atHour('2027-01-20', 10, s.tz), 'LINK'), /today is the date you picked/);
  assert.match(reminder(b, s, 2, K.atHour('2027-01-23', 10, s.tz), 'LINK'), /hasn't come in/);
});
test('every message exists in three languages, carries the link and never threatens', () => {
  for (const lang of K.LANGS) {
    const b = mk({ lang });
    const later = K.atHour('2027-02-01', 12, s.tz);
    const texts = [0, 1, 2, 3].map((l) => reminder(b, s, l, later, 'LINK')).concat(REASONS.filter((r) => r !== 'paid').map((r) => replyFor(r, b, s, later, 'LINK').text));
    for (const x of texts) { assert.match(x, /LINK/); assert.doesNotMatch(x, /undefined|NaN|police|lawyer|court|报警|律师|法庭|起诉|polis|peguam|mahkamah/i); }
    const v = K.publicView(b, s);
    for (const [type, d] of [['claim'], ['plan', { plan: [{ date: '2027-01-20', amount: 10000 }] }], ['dispute', { note: 'x' }]]) assert.doesNotMatch(answer(type, v, d), /undefined/);
  }
});

test('each app opens with the message filled in, and SMS to Malaysia has no link', () => {
  const m = 'Hi Ann & Bob, pay +5:\nhttps://x.test/b/#k=1\nMei';
  assert.equal(K.appLink('whatsapp', '60123', m), 'https://wa.me/60123?text=' + encodeURIComponent(m));
  assert.equal(new URL(K.appLink('telegram', '60123', m)).searchParams.get('text'), m);
  const share = new URL(K.appLink('telegram', '', m)).searchParams;
  assert.equal(share.get('url'), 'https://x.test/b/#k=1'); assert.equal(share.get('text'), 'Hi Ann & Bob, pay +5:\nMei');
  assert.equal(K.appLink('telegram', '', 'no link here'), '');
  assert.ok(K.appLink('sms', '60123', m).startsWith('sms:+60123?&body=Hi%20Ann%20%26%20Bob')); assert.ok(K.appLink('email', '', m).startsWith('mailto:?subject='));
  assert.ok(K.noLinks('sms', '60123')); assert.ok(K.noLinks('sms', '', '60')); assert.ok(!K.noLinks('sms', '6591234567')); assert.ok(!K.noLinks('whatsapp', '60123'));
});
test('messages without a link read complete in every language', () => {
  for (const lang of ['en', 'zh', 'ms']) for (const [due, level] of [['2027-02-01', 0], ['2027-01-10', 1], ['2027-01-01', 2], ['2026-12-01', 3]]) {
    const s = { ...K.DEFAULTS, name: 'Mei' }, now = Date.parse('2027-01-10T04:00:00Z'), b = K.newBill({ to: 'Ahmad', currency: 'MYR', items: [{ label: 'Dinner', amount: 10000 }], due, lang }, now);
    const x = reminder(b, s, level, now, '');
    assert.match(x, /RM100\.00/); assert.doesNotMatch(x, /undefined|NaN|http|[:：]\n/); assert.ok(x.endsWith('\nMei'));
    for (const r of ['later', 'tight', 'wrong', 'paid']) assert.doesNotMatch(replyFor(r, b, s, now, '').text, /undefined|here|这里|di sini|[:：]$/);
  }
});
test('dates outside this century are refused', () => { assert.ok(!K.isDate('9999-12-31')); assert.ok(!K.isDate('0001-01-01')); assert.ok(K.isDate('2028-02-29')); });
