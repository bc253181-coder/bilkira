// A pretend backend for the public demo. Same routes and the same core rules as the Worker, kept in memory.
import { act, addDays, atHour, BadInput, cleanSettings, dateIn, newBill } from './core.js';

export function demoApi(lang) {
  const now = Date.now(), D = 864e5, say = (en, zh, ms) => ({ en, zh, ms })[lang], tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  let settings = cleanSettings({ name: say('Mei', '小美', 'Aina'), phone: '60123456789', lang, tz, bank: 'Maybank\n5123 4567 8901', payee: say('TAN MEI LING', 'TAN MEI LING', 'NUR AINA'), qr: 'BILKIRA-DEMO-NOT-A-REAL-PAYMENT-CODE' });
  const today = dateIn(now, tz), logs = {}, bills = [];
  let n = 0;
  const id = () => (++n).toString(16).padStart(12, '0');
  const run = (b, a, by, t) => { const r = act(b, a, { now: t, by, settings }); logs[b.id].push(r.event); return Object.assign(b, r.bill); };
  const add = (to, label, amount, due, ago, ...then) => {
    const b = { id: id(), token: '', ...newBill({ to, currency: 'MYR', items: [{ label, amount }], due, lang }, atHour(addDays(today, -ago), 11, tz)) };
    logs[b.id] = [{ at: b.created, by: 'you', type: 'create', data: {} }];
    bills.push(b);
    for (const [d, a, by = 'you'] of then) run(b, a, by, d < 1 ? now - d * D : atHour(addDays(today, -d), 11, tz));
  };
  add(say('Ahmad', '阿明', 'Ahmad'), say('Dinner on Saturday', '星期六的晚餐', 'Makan malam Sabtu'), 12850, addDays(today, -1), 6, [6, { type: 'share' }]);
  add('Priya', say('Website design, final half', '网站设计尾款', 'Reka bentuk laman web, separuh akhir'), 180000, addDays(today, -9), 20, [20, { type: 'share' }], [9, { type: 'sent' }], [2, { type: 'plan', plan: [0, 1, 2].map((i) => ({ date: addDays(today, 5 + i * 30), amount: 60000 })) }, 'them']);
  add(say('Wei Jie', '伟杰', 'Wei Jie'), say('Share of the room deposit', '房间押金分摊', 'Bahagian deposit bilik'), 45000, addDays(today, -3), 12, [12, { type: 'share' }], [3, { type: 'sent' }], [.1, { type: 'claim' }, 'them']);
  add('Siti', say('Birthday cake order', '生日蛋糕订单', 'Tempahan kek hari jadi'), 9600, addDays(today, -4), 10, [10, { type: 'share' }], [4, { type: 'sent' }], [3, { type: 'plan', plan: [{ date: addDays(today, 6), amount: 9600 }] }, 'them']);
  add('Daniel', say('Shared gift for Kumar', '合买的礼物', 'Hadiah kongsi untuk Kumar'), 7500, addDays(today, -14), 20, [20, { type: 'share' }], [12, { type: 'pay', amount: 7500 }]);
  let chat = null;
  const fail = (e) => ({ ok: false, error: e });
  return async (method, path, body) => {
    try {
      let m;
      if (path === '/state') return { ok: true, data: structuredClone({ settings, bills: [...bills].reverse(), telegram: { token: true, chat } }) };
      if (path === '/settings') { settings = cleanSettings(body); return { ok: true, data: settings }; }
      if (path === '/telegram/link') return fail('demo');
      if (path === '/telegram/connect') return fail('demo');
      if (path === '/bills') { const b = { id: id(), token: '', ...newBill(body, Date.now()) }; logs[b.id] = [{ at: b.created, by: 'you', type: 'create', data: {} }]; bills.push(b); return { ok: true, data: structuredClone(b) }; }
      if ((m = /^\/bills\/(\w+)(\/\w+)?$/.exec(path))) {
        const i = bills.findIndex((b) => b.id === m[1]);
        if (i < 0) return fail('missing');
        if (m[2] === '/events') return { ok: true, data: structuredClone(logs[m[1]]) };
        if (m[2] === '/act') return { ok: true, data: structuredClone(run(bills[i], body, 'you', Date.now())) };
        if (method === 'DELETE') { bills.splice(i, 1); return { ok: true, data: {} }; }
      }
      return fail('missing');
    } catch (e) { if (e instanceof BadInput) return fail(e.message); throw e; }
  };
}
