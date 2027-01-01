// Runs the real Worker with a real local D1 database and a stand-in for Telegram.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { createServer, request } from 'node:http';
import { createHmac } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addDays, dateIn } from '../public/js/core.js';

const PORT = 8795, TG = 8796, at = `http://127.0.0.1:${PORT}`, PASS = 'a-long-test-password';
const dir = mkdtempSync(join(tmpdir(), 'bilkira-'));
// A time zone where it is around midday right now, so sending hours are always open.
const off = 12 - new Date().getUTCHours(), tz = off ? `Etc/GMT${off > 0 ? '-' : '+'}${Math.abs(off)}` : 'UTC', today = dateIn(Date.now(), tz);
let dev, fake, cookie, sent = [], updates = [], down = false;

const call = async (method, path, body, headers = {}) => {
  const r = await fetch(at + '/api' + path, { method, headers: { ...(method === 'GET' ? {} : { 'content-type': 'application/json' }), ...(cookie ? { cookie } : {}), ...headers }, body: method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body ?? {}) });
  return { status: r.status, headers: r.headers, data: await r.json().catch(() => null) };
};
const tick = async () => { const r = await fetch(`${at}/cdn-cgi/handler/scheduled?cron=*`); assert.equal(r.status, 200, await r.text()); };
const settings = { name: 'Mei', phone: '60123456789', lang: 'en', tz, from: 8, to: 21, currency: 'MYR', cc: '60', bank: 'Maybank 1234567890' };
const bill = (o = {}) => ({ to: 'Ahmad', currency: 'MYR', items: [{ label: 'Dinner', amount: 10000 }], due: addDays(today, -1), lang: 'en', ...o });

before(async () => {
  fake = createServer((q, r) => { let b = ''; q.on('data', (c) => (b += c)); q.on('end', () => {
    const m = q.url.split('/').pop();
    if (m === 'sendMessage' && !down) sent.push(JSON.parse(b));
    r.end(JSON.stringify(down ? { ok: false } : { ok: true, result: m === 'getMe' ? { username: 'my_bot' } : m === 'getUpdates' ? updates : {} }));
  }); }).listen(TG, '127.0.0.1');
  dev = spawn(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'dev', '--port', PORT, '--ip', '127.0.0.1', '--persist-to', dir, '--test-scheduled', '--show-interactive-dev-session=false', '--var', `ADMIN_PASSWORD:${PASS}`, '--var', 'TELEGRAM_BOT_TOKEN:123:abc', '--var', `TELEGRAM_API:http://127.0.0.1:${TG}`], { stdio: 'pipe', env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' } });
  let out = ''; dev.stdout.on('data', (c) => (out += c)); dev.stderr.on('data', (c) => (out += c));
  for (let i = 0; i < 90; i++) { try { await fetch(at + '/icon.svg'); return; } catch { await new Promise((r) => setTimeout(r, 400)); } }
  throw new Error('Worker did not start:\n' + out);
});
after(() => {
  if (process.platform === 'win32') { try { execFileSync('taskkill', ['/pid', String(dev.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { /* already gone */ } } else dev.kill();
  fake.close(); fake.closeAllConnections();
  try { rmSync(dir, { recursive: true, force: true }); } catch { /* Windows may still hold it */ }
});

test('the dashboard API is closed without a login', async () => {
  for (const [m, p] of [['GET', '/state'], ['POST', '/bills'], ['PUT', '/settings'], ['POST', '/telegram/connect']]) assert.equal((await call(m, p)).status, 401, p);
  cookie = 's=9999999999999.' + '0'.repeat(64);
  assert.equal((await call('GET', '/state')).status, 401);
  cookie = '';
});
test('login: wrong passwords fail, the right one gives a locked-down cookie', async () => {
  assert.equal((await call('POST', '/login', { password: 'nope' })).status, 401);
  const r = await call('POST', '/login', { password: PASS });
  assert.equal(r.status, 200);
  const c = r.headers.get('set-cookie');
  assert.match(c, /HttpOnly/); assert.match(c, /SameSite=Strict/); assert.match(c, /Secure/);
  cookie = c.split(';')[0];
  assert.equal((await call('PUT', '/settings', settings)).status, 200);
});
test('no response ever contains the password or the bot token', async () => {
  const r = JSON.stringify((await call('GET', '/state')).data);
  assert.ok(!r.includes(PASS) && !r.includes('123:abc'));
});
test('Telegram links only to the chat that knows the code', async () => {
  const { url } = (await call('POST', '/telegram/link')).data, code = url.split('start=')[1];
  updates = [{ message: { text: '/start hello', chat: { id: 666, type: 'private', first_name: 'Stranger' } } }];
  assert.equal((await call('POST', '/telegram/connect')).data.error, 'nochat');
  updates.unshift({ message: { text: '/start ' + code, chat: { id: 7, type: 'private', first_name: 'Mei' } } });
  assert.equal((await call('POST', '/telegram/connect')).data.chat, 'Mei');
  assert.equal(sent.pop().chat_id, 7);
});
let b;
test('a due bill is announced once, even when checks overlap', async () => {
  b = (await call('POST', '/bills', bill())).data;
  await call('POST', '/bills', bill({ to: 'Later', due: addDays(today, 10) }));
  sent = [];
  await Promise.all([tick(), tick(), tick()]); await tick();
  assert.equal(sent.length, 1); assert.match(sent[0].text, /Ahmad.*RM100\.00/);
});
test('a failed Telegram message is tried again next time', async () => {
  const x = (await call('POST', '/bills', bill({ to: 'Retry' }))).data;
  sent = []; down = true; await tick(); assert.equal(sent.length, 0);
  down = false; await tick(); assert.equal(sent.length, 1); assert.match(sent[0].text, /Retry/);
  assert.equal((await call('DELETE', `/bills/${x.id}`)).status, 200);
});
test('after you send, the next one waits three days', async () => {
  const r = (await call('POST', `/bills/${b.id}/act`, { type: 'sent' })).data;
  assert.equal(r.step, 1); sent = []; await tick(); assert.equal(sent.length, 0);
});
test('one link shows each part payment, then paid; only the owner can mark it', async () => {
  const x = (await call('POST', '/bills', bill({ to: 'Parts' }))).data, mine = cookie, link = async () => (await call('GET', `/r/${x.token}`)).data;
  assert.deepEqual((await link()).owner, { id: x.id, undo: false });
  await call('POST', `/bills/${x.id}/act`, { type: 'pay', amount: 2500 });
  cookie = '';
  let v = await link();
  assert.equal(v.owner, undefined); assert.equal(v.amount, 10000); assert.equal(v.paid, 2500);
  assert.equal((await call('POST', `/r/${x.token}`, { type: 'markpaid' })).status, 400);
  assert.equal((await call('POST', `/bills/${x.id}/act`, { type: 'markpaid' })).status, 401);
  cookie = mine;
  await call('POST', `/bills/${x.id}/act`, { type: 'markpaid' });
  sent = []; await tick(); assert.equal(sent.length, 0);
  v = await link(); assert.equal(v.status, 'paid'); assert.equal(v.paid, 10000); assert.deepEqual(v.owner, { id: x.id, undo: true });
  await call('POST', `/bills/${x.id}/act`, { type: 'unmark' });
  v = await link(); assert.equal(v.status, 'open'); assert.equal(v.paid, 2500);
  await call('DELETE', `/bills/${x.id}`);
});
test('the bill page works without login and hides private details', async () => {
  const mine = cookie; cookie = '';
  const v = (await call('GET', `/r/${b.token}`)).data;
  assert.equal(v.amount, 10000);
  for (const k of ['id', 'token', 'sends', 'moves', 'broken', 'phone', 'step']) assert.ok(!(k in v), k);
  assert.equal((await call('GET', '/r/' + 'f'.repeat(32))).status, 404);
  assert.equal((await call('POST', `/r/${b.token}`, { type: 'pay', amount: 10000 })).status, 400);
  sent = [];
  const p = await call('POST', `/r/${b.token}`, { type: 'plan', plan: [{ date: addDays(today, 5), amount: 10000 }] });
  assert.equal(p.data.plan[0].date, addDays(today, 5));
  await new Promise((r) => setTimeout(r, 300));
  assert.match(sent[0].text, /picked/); assert.equal(sent[0].link_preview_options.is_disabled, true);
  cookie = mine;
});
test('the other person is limited to eight changes a day', async () => {
  const codes = [];
  for (let i = 0; i < 9; i++) codes.push((await call('POST', `/r/${b.token}`, { type: 'dispute', note: 'no' })).status);
  assert.equal(codes.at(-1), 429);
});
test('two payments at the same moment are counted at most once each', async () => {
  await call('POST', `/bills/${b.id}/act`, { type: 'reopen' });
  const r = await Promise.all([1, 2, 3].map(() => call('POST', `/bills/${b.id}/act`, { type: 'pay', amount: 3000 })));
  const ok = r.filter((x) => x.status === 200).length;
  const now = (await call('GET', '/state')).data.bills.find((x) => x.id === b.id);
  assert.equal(now.paid, ok * 3000); assert.ok(r.every((x) => [200, 409].includes(x.status)));
  assert.equal((await call('GET', `/bills/${b.id}/events`)).data.filter((e) => e.type === 'part').length, ok);
});
test('junk is refused without a crash', async () => {
  assert.equal((await call('POST', '/bills', '{oops')).status, 400);
  assert.equal((await call('POST', '/bills', bill({ currency: 'XXX' }))).status, 400);
  assert.equal((await call('POST', '/bills', bill(), { 'content-type': 'text/plain' })).status, 415);
  assert.equal((await call('POST', '/bills', 'x'.repeat(30000))).status, 413);
  assert.equal((await call('PUT', '/settings', { ...settings, from: 2, to: 23 })).status, 400);
  assert.equal((await call('POST', '/bills', 'null')).status, 400);
  assert.equal((await call('POST', `/bills/${b.id}/act`, 'null')).status, 400);
});
test('pages carry the security headers', async () => {
  const h = (await fetch(at + '/b/')).headers;
  assert.match(h.get('content-security-policy') || '', /default-src 'self'/); assert.equal(h.get('referrer-policy'), 'no-referrer');
});
test('signing out ends every session, even for a copied cookie', async () => {
  const old = cookie;
  assert.equal((await call('POST', '/logout')).status, 200);
  assert.equal((await call('GET', '/state')).status, 401);
  cookie = ''; const r = await call('POST', '/login', { password: PASS }); cookie = r.headers.get('set-cookie').split(';')[0];
  assert.notEqual(cookie, old); assert.equal((await call('GET', '/state')).status, 200);
});
test('neither the cookie nor the Telegram code can be used to test passwords', async () => {
  const { url } = (await call('POST', '/telegram/link')).data, [exp, sig] = cookie.slice(2).split('.');
  const mac = (t) => createHmac('sha256', PASS).update(t).digest('hex');
  assert.notEqual(sig, mac('session:' + exp)); assert.ok(!mac('telegram').startsWith(url.split('start=')[1].slice(0, 12)));
});
test('a body with no declared length is cut off', async () => {
  const status = await new Promise((ok) => { const q = request(at + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json', 'transfer-encoding': 'chunked' } }, (r) => { r.resume(); ok(r.statusCode); }); q.on('error', () => ok('cut')); q.write('{"password":"'); q.write('x'.repeat(60000)); q.end('"}'); });
  assert.ok([413, 'cut'].includes(status), String(status));
  await call('GET', '/state'); // the local test proxy may drop the request after a cut-off one; Cloudflare is not involved
});
test('changing IPv6 address inside one network does not give more guesses', async () => {
  const c = [];
  for (let i = 1; i < 8; i++) c.push((await call('POST', '/login', { password: 'guess' }, { 'cf-connecting-ip': `2001:db8:7:${i}::${i}` })).status);
  assert.deepEqual(c, [401, 401, 401, 401, 401, 429, 429]);
});
test('six wrong passwords lock that address out', async () => {
  cookie = ''; const c = [];
  for (let i = 0; i < 6; i++) c.push((await call('POST', '/login', { password: 'x' + i })).status);
  assert.deepEqual(c, [401, 401, 401, 401, 401, 429]);
  assert.equal((await call('POST', '/login', { password: PASS })).status, 429);
});
