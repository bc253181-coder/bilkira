// Bilkira Worker: password login, bills in D1, a reminder check every 15 minutes, Telegram to you.
// It never messages the person who owes. You press send, from your own WhatsApp.
import { act, BadInput, cleanSettings, current, DEFAULTS, inHours, money, newBill, next, publicView } from '../public/js/core.js';
import { day } from '../public/js/words.js';

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });
const fail = (code, status = 400) => json({ error: code }, status);
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const token = () => hex(crypto.getRandomValues(new Uint8Array(16)));
/** Reads a JSON object, counting real bytes: a content-length header can be missing or untrue. */
async function body(req, max = 2e4) {
  const parts = [], r = req.body?.getReader();
  let n = 0;
  for (let c = await r?.read(); c && !c.done; c = await r.read()) {
    n += c.value.length;
    if (n > max) { r.cancel().catch(() => {}); throw new BadInput('size'); }
    parts.push(c.value);
  }
  const x = JSON.parse(await new Blob(parts).text());
  if (!x || typeof x !== 'object') throw new BadInput('json');
  return x;
}

/* ---------- database ---------- */
let ready;
const init = (db) => (ready ||= db.batch([
  db.prepare('CREATE TABLE IF NOT EXISTS bills (id TEXT PRIMARY KEY, token TEXT UNIQUE NOT NULL, data TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 0, next_at INTEGER, notified_at INTEGER)'),
  db.prepare('CREATE INDEX IF NOT EXISTS bills_next ON bills (next_at)'),
  db.prepare('CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, bill_id TEXT NOT NULL, at INTEGER NOT NULL, by TEXT NOT NULL, type TEXT NOT NULL, data TEXT NOT NULL)'),
  db.prepare('CREATE INDEX IF NOT EXISTS events_bill ON events (bill_id, id)'),
  db.prepare('CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)'),
  db.prepare('CREATE TABLE IF NOT EXISTS logins (ip TEXT PRIMARY KEY, fails INTEGER NOT NULL, until INTEGER NOT NULL)'),
]).catch((e) => { ready = null; throw e; }));

const getMeta = async (db, key) => { const r = await db.prepare('SELECT value FROM meta WHERE key = ?').bind(key).first(); return r && JSON.parse(r.value); };
const setMeta = (db, key, value) => db.prepare('INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT (key) DO UPDATE SET value = ?2').bind(key, JSON.stringify(value)).run();
/** A random value made once and kept in your database. */
const keep = async (db, key) => {
  const old = await getMeta(db, key);
  if (old) return old;
  await db.prepare('INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT (key) DO NOTHING').bind(key, JSON.stringify(token())).run();
  return getMeta(db, key);
};
const getSettings = async (db) => ({ ...DEFAULTS, ...(await getMeta(db, 'settings')) });
const shape = (r) => ({ id: r.id, token: r.token, ...JSON.parse(r.data) });
const addEvent = (db, id, e) => db.prepare('INSERT INTO events (bill_id, at, by, type, data) VALUES (?, ?, ?, ?, ?)').bind(id, e.at, e.by, e.type, JSON.stringify(e.data));

/** Applies an action to a stored bill. `rev` makes two simultaneous writes safe. */
async function change(db, row, action, by, settings, now) {
  const { bill, event } = act(JSON.parse(row.data), action, { now, by, settings });
  const r = await db.prepare('UPDATE bills SET data = ?, rev = rev + 1, next_at = ?, notified_at = NULL WHERE id = ? AND rev = ?')
    .bind(JSON.stringify(bill), next(bill, settings)?.at ?? null, row.id, row.rev).run();
  if (!r.meta.changes) return null;
  await addEvent(db, row.id, event).run();
  return { bill, event };
}

/* ---------- login ---------- */
const hmac = async (secret, text) => {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
};
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return d === 0; };
const SESSION = 30 * 864e5;
// Signed with the password and a random value, so a leaked cookie can't be used to test passwords.
// Signing out replaces the random value, which ends every session.
const sign = async (env, exp) => hmac(await hmac(env.ADMIN_PASSWORD, 'key:' + await keep(env.DB, 'session')), 'session:' + exp);
const makeCookie = async (env, now) => { const exp = now + SESSION; return `s=${exp}.${await sign(env, exp)}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION / 1000}`; };
const loggedIn = async (req, env, now) => {
  const m = /(?:^|;\s*)s=(\d+)\.([0-9a-f]{64})/.exec(req.headers.get('cookie') || '');
  return !!m && Number(m[1]) > now && same(m[2], await sign(env, m[1]));
};
// One person can hold billions of IPv6 addresses, so those are counted per /48 network.
const network = (ip) => {
  if (!ip.includes(':')) return ip;
  const [a, b] = ip.split('::').map((x) => x.split(':').filter(Boolean));
  return [...a, ...(b ? Array(Math.max(0, 8 - a.length - b.length)).fill('0').concat(b) : [])].slice(0, 3).map((x) => parseInt(x, 16)).join(':');
};
async function login(req, env, now) {
  const { password } = await body(req, 2000);
  const ip = (await hmac(env.ADMIN_PASSWORD, 'ip:' + network(req.headers.get('cf-connecting-ip') || 'local'))).slice(0, 32);
  // Someone already locked out costs a read, not a write.
  if (await env.DB.prepare('SELECT 1 FROM logins WHERE ip = ? AND fails >= 5 AND until >= ?').bind(ip, now).first()) return fail('slow', 429);
  // Count the attempt before checking it, so parallel guesses cannot slip through.
  const row = await env.DB.prepare('INSERT INTO logins (ip, fails, until) VALUES (?1, 1, ?2) ON CONFLICT (ip) DO UPDATE SET fails = CASE WHEN until < ?3 THEN 1 ELSE fails + 1 END, until = CASE WHEN until < ?3 THEN ?2 ELSE until END RETURNING fails')
    .bind(ip, now + 15 * 6e4, now).first();
  if (row.fails > 5) return fail('slow', 429);
  if (!same(await hmac('compare', String(password)), await hmac('compare', env.ADMIN_PASSWORD))) return fail('password', 401);
  await env.DB.prepare('DELETE FROM logins WHERE ip = ? OR until < ?').bind(ip, now).run();
  await setMeta(env.DB, 'origin', new URL(req.url).origin); // reminders need to know where the dashboard lives
  return json({ ok: true }, 200, { 'set-cookie': await makeCookie(env, now) });
}

/* ---------- Telegram ---------- */
const telegram = async (env, method, body) => {
  if (!env.TELEGRAM_BOT_TOKEN) return { ok: false };
  try {
    const r = await fetch(`${env.TELEGRAM_API || 'https://api.telegram.org'}/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    return await r.json();
  } catch { return { ok: false }; } // never log this error: the URL holds the token
};
const SAY = {
  en: { due: (b, c) => `🔔 Time to remind ${b.to}: ${c}`, open: 'Read it, then send', see: 'Open the bill',
    claim: (b, c) => `✅ ${b.to} says they paid ${c}. Check your account, then confirm.`, plan: (b, c, d) => `📅 ${b.to} picked ${d} for ${c}. Reminders wait until then.`,
    propose: (b, c, d) => `🤝 ${b.to} asks to pay ${c} like this: ${d}. Accept or decline.`, dispute: (b, c, d) => `❗ ${b.to} says something is wrong on ${c}: ${d}`, test: 'Bilkira is connected. Reminders will arrive here.' },
  zh: { due: (b, c) => `🔔 该提醒 ${b.to} 了：${c}`, open: '看一眼，再发送', see: '打开账单',
    claim: (b, c) => `✅ ${b.to} 说 ${c} 已经付了。查一下账户，再确认收款。`, plan: (b, c, d) => `📅 ${b.to} 选了 ${d} 付 ${c}，到那天之前不再提醒。`,
    propose: (b, c, d) => `🤝 ${b.to} 想这样付 ${c}：${d}。请接受或拒绝。`, dispute: (b, c, d) => `❗ ${b.to} 说 ${c} 有问题：${d}`, test: 'Bilkira 已连接，提醒会发到这里。' },
  ms: { due: (b, c) => `🔔 Masa untuk ingatkan ${b.to}: ${c}`, open: 'Baca dahulu, kemudian hantar', see: 'Buka bil',
    claim: (b, c) => `✅ ${b.to} kata sudah bayar ${c}. Semak akaun anda, kemudian sahkan.`, plan: (b, c, d) => `📅 ${b.to} memilih ${d} untuk ${c}. Tiada peringatan sebelum tarikh itu.`,
    propose: (b, c, d) => `🤝 ${b.to} minta bayar ${c} begini: ${d}. Terima atau tolak.`, dispute: (b, c, d) => `❗ ${b.to} kata ada yang salah pada ${c}: ${d}`, test: 'Bilkira sudah disambungkan. Peringatan akan sampai di sini.' },
};
async function tell(env, settings, kind, bill, id, extra) {
  const chat = await getMeta(env.DB, 'chat'), origin = await getMeta(env.DB, 'origin');
  if (!chat || !origin) return false;
  const w = SAY[settings.lang] || SAY.en;
  const what = `${money(current(bill).amount, bill.currency)} · ${bill.items[0].label}`;
  const hash = kind === 'due' ? 'send' : 'bill';
  const button = { text: kind === 'due' ? w.open : w.see, url: `${origin}/app/#${hash}=${id}` };
  // Telegram refuses buttons that point at localhost, so local runs get plain text.
  const markup = origin.startsWith('https:') ? { reply_markup: { inline_keyboard: [[button]] } } : {};
  return (await telegram(env, 'sendMessage', { chat_id: chat.id, text: w[kind](bill, what, extra), link_preview_options: { is_disabled: true }, ...markup })).ok;
}

/** Finds reminders that are due and tells you about each one, once every three days until you act. */
export async function check(env, now) {
  await init(env.DB);
  await env.DB.prepare('DELETE FROM logins WHERE until < ?').bind(now).run();
  const settings = await getSettings(env.DB);
  if (!inHours(now, settings)) return 0;
  const again = now - 3 * 864e5;
  const { results } = await env.DB.prepare('SELECT * FROM bills WHERE next_at <= ? AND (notified_at IS NULL OR notified_at < ?) ORDER BY next_at LIMIT 20').bind(now, again).all();
  let told = 0;
  for (const row of results) {
    // Claim the row first: overlapping runs must not send twice.
    const c = await env.DB.prepare('UPDATE bills SET notified_at = ? WHERE id = ? AND rev = ? AND (notified_at IS NULL OR notified_at < ?)').bind(now, row.id, row.rev, again).run();
    if (!c.meta.changes) continue;
    let ok = false;
    try { ok = await tell(env, settings, 'due', JSON.parse(row.data), row.id); } catch (e) { console.error('reminder failed:', e.name); } // one bad bill must not stop the rest
    if (ok) told++;
    else await env.DB.prepare('UPDATE bills SET notified_at = NULL WHERE id = ? AND rev = ? AND notified_at = ?').bind(row.id, row.rev, now).run();
  }
  return told;
}

/* ---------- requests ---------- */
async function api(req, env, ctx) {
  const url = new URL(req.url), path = url.pathname.slice(4), method = req.method, now = Date.now(), db = env.DB;
  if ((env.ADMIN_PASSWORD || '').length < 10) return fail('setup', 503);
  if (method !== 'GET') {
    if (!(req.headers.get('content-type') || '').startsWith('application/json')) return fail('type', 415);
    if (Number(req.headers.get('content-length') || 0) > 2e4) return fail('size', 413);
  }
  await init(db);

  // Open to anyone holding a bill's private link.
  let m = /^\/r\/([0-9a-f]{32})$/.exec(path);
  if (m) {
    const settings = await getSettings(db);
    const row = await db.prepare('SELECT * FROM bills WHERE token = ?').bind(m[1]).first();
    if (!row) return fail('missing', 404);
    if (method === 'GET') {
      const bill = JSON.parse(row.data), view = publicView(bill, settings);
      // Only the signed-in owner learns the bill's id, which the owner's buttons need.
      return json((await loggedIn(req, env, now)) ? { ...view, owner: { id: row.id, undo: bill.status === 'paid' && !!bill.undo } } : view);
    }
    if (method !== 'POST') return fail('method', 405);
    const { n } = await db.prepare("SELECT COUNT(*) AS n FROM events WHERE bill_id = ? AND by = 'them' AND at > ?").bind(row.id, now - 864e5).first();
    if (n >= 8) return fail('slow', 429);
    const done = await change(db, row, await body(req), 'them', settings, now);
    if (!done) return fail('busy', 409);
    const { bill, event } = done;
    const extra = event.type === 'dispute' ? event.data.note || '-' : (event.data.plan || []).map((p) => `${day(p.date, settings.lang)} ${money(p.amount, bill.currency)}`).join(', ');
    ctx.waitUntil(tell(env, settings, event.type, bill, row.id, extra));
    return json(publicView(bill, settings));
  }

  if (path === '/login' && method === 'POST') return login(req, env, now);
  if (!(await loggedIn(req, env, now))) return fail('login', 401);
  if (path === '/logout' && method === 'POST') { await setMeta(db, 'session', token()); return json({ ok: true }, 200, { 'set-cookie': 's=; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=0' }); }

  const settings = await getSettings(db);
  if (path === '/state' && method === 'GET') {
    const { results } = await db.prepare('SELECT * FROM bills ORDER BY rowid DESC').all();
    const chat = await getMeta(db, 'chat');
    return json({ settings, bills: results.map(shape), telegram: { token: !!env.TELEGRAM_BOT_TOKEN, chat: chat?.name || null } });
  }
  if (path === '/settings' && method === 'PUT') {
    const s = cleanSettings(await body(req));
    await setMeta(db, 'settings', s);
    // Sending hours or time zone may have moved: work out every next reminder again.
    const { results } = await db.prepare('SELECT * FROM bills WHERE next_at IS NOT NULL').all();
    if (results.length) await db.batch(results.map((r) => db.prepare('UPDATE bills SET next_at = ? WHERE id = ? AND rev = ?').bind(next(JSON.parse(r.data), s)?.at ?? null, r.id, r.rev)));
    return json(s);
  }
  if (path === '/bills' && method === 'POST') {
    const bill = newBill(await body(req), now), id = token().slice(0, 12), t = token();
    await db.batch([
      db.prepare('INSERT INTO bills (id, token, data, next_at) VALUES (?, ?, ?, ?)').bind(id, t, JSON.stringify(bill), next(bill, settings)?.at ?? null),
      addEvent(db, id, { at: now, by: 'you', type: 'create', data: {} }),
    ]);
    return json({ id, token: t, ...bill }, 201);
  }
  m = /^\/bills\/([0-9a-f]{12})(\/act|\/events)?$/.exec(path);
  if (m) {
    const row = await db.prepare('SELECT * FROM bills WHERE id = ?').bind(m[1]).first();
    if (!row) return fail('missing', 404);
    if (m[2] === '/events' && method === 'GET') {
      const { results } = await db.prepare('SELECT at, by, type, data FROM events WHERE bill_id = ? ORDER BY id').bind(row.id).all();
      return json(results.map((e) => ({ ...e, data: JSON.parse(e.data) })));
    }
    if (m[2] === '/act' && method === 'POST') {
      const done = await change(db, row, await body(req), 'you', settings, now);
      return done ? json({ id: row.id, token: row.token, ...done.bill }) : fail('busy', 409);
    }
    if (!m[2] && method === 'DELETE') {
      await db.batch([db.prepare('DELETE FROM events WHERE bill_id = ?').bind(row.id), db.prepare('DELETE FROM bills WHERE id = ?').bind(row.id)]);
      return json({ ok: true });
    }
  }
  if (path === '/telegram/link' && method === 'POST') {
    const me = await telegram(env, 'getMe', {});
    return me.ok ? json({ url: `https://t.me/${me.result.username}?start=${await keep(db, 'tgcode')}` }) : fail('token');
  }
  if (path === '/telegram/connect' && method === 'POST') {
    // Only the chat that sent our secret code counts, so a stranger who finds the bot cannot take over.
    const r = await telegram(env, 'getUpdates', { allowed_updates: ['message'] });
    if (!r.ok) return fail('token');
    const want = '/start ' + (await keep(db, 'tgcode'));
    const c = r.result.map((u) => u.message).filter((x) => x?.text === want && x.chat.type === 'private').pop()?.chat;
    if (!c) return fail('nochat');
    const name = c.first_name || c.username || 'Telegram';
    await setMeta(db, 'chat', { id: c.id, name });
    await db.prepare("DELETE FROM meta WHERE key = 'tgcode'").run(); // each code works once
    await telegram(env, 'sendMessage', { chat_id: c.id, text: (SAY[settings.lang] || SAY.en).test });
    return json({ chat: name });
  }
  return fail('missing', 404);
}

export default {
  async fetch(req, env, ctx) {
    if (!new URL(req.url).pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try { return await api(req, env, ctx); } catch (e) {
      if (e instanceof BadInput) return fail(e.message, e.message === 'size' ? 413 : 400);
      if (e instanceof SyntaxError) return fail('json');
      console.error('request failed:', e.name);
      return fail('server', 500);
    }
  },
  async scheduled(event, env) { await check(env, event.scheduledTime || Date.now()); },
};
