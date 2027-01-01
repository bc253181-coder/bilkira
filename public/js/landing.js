import { addDays, cleanSettings, current, dateIn, forecast, money, newBill, split, toMinor } from './core.js';
import { answer, day, reminder } from './words.js';
import { $, $$, h, htmlLang, langSwitch, logo, uiLang } from './ui.js';
import { drawCalendar, drawReceipt, stamp } from './print.js';
import { DEPLOY, REPO } from './config.js';
import Lenis from '../vendor/lenis.js';

const ZH = {
  skip: '跳到正文', nHow: '怎么用', nPlan: '提醒', nRun: '自己部署', nSound: '声音',
  h1: '发账单，别再憋那句话。', lead: '把别人欠你的钱变成一个链接。对方可以付款、选日期，或者分期。', qGo: '生成链接', fine: '免费、源码公开，不用注册。你填的内容不会离开浏览器。',
  s1: '这种感觉你懂。', s1p: '打了又删，删了又打，最后什么都没说，又拖了一个星期。', s2: '不如打一张账单。', s2p: '什么钱、多少、哪天到期。不是你在开口，是账单在说话。',
  s3: '变成链接，发出去。', s3p: '整张账单就折在网址里。发到你们平时的对话，对方不用装东西，也不用注册。',
  s4: '现在轮到对方了。', s4p: '换你当一下对方，随便按一个。', s4c: '你会收到',
  p1: '提醒六次，然后停。', p1p: '每个洞是一天：那天你自己的机器人会叫你，不会去吵对方。早上 10 点前、晚上 8 点后不响，一星期最多三次。',
  y1: '拆开看，里面只有你自己。', y2: '钱', y2p: '直接进你的账户。我们只显示你自己的收款码或银行账户。', y3: '名字和金额', y3p: '写在链接里，或者存在你自己的 Cloudflare 数据库里。', y4: '密码和密钥', y4p: '以加密 secret 存在你的账号里，不写进代码，也不会传给我们。', y5: '追踪', y5p: '没有。不做统计，不加载外部脚本，连字体都是自带的。',
  r1: '想要提醒？部署你自己的机器人。', r1p: '它跑在你的 Cloudflare 账号里，免费方案就够用。不由我们托管，我们也关不掉它。', rGo: '部署到 Cloudflare', rDemo: '先试用后台', r2: '点部署', r2p: '登录 GitHub 和 Cloudflare，代码会复制到你的账号，数据库自动建好。', r3: '填两个空', r3p: '一个自己定的密码，一个 Telegram 机器人 token，找 @BotFather 免费领。', r4: '连上手机', r4p: '打开后台，点“连接 Telegram”，录入第一张账单。',
  w1: '它不做的事', w2: '自己发消息给别人', w2p: 'WhatsApp 禁止自动催债，机器人催也只会更糟。每一条都由你按发送。', w3: '威胁任何人', w3p: '最正式的那条也只讲事实，并且留一个回应的办法。', w4: '盯着你的银行', w4p: '它看不到钱到了没有。对方说付了，你查账，再由你确认。', w5: '逼人还钱', w5p: '它帮的是忘了的、不好意思的、这个月手头紧的人，帮不了铁了心不还的人。',
  e1: '所以，谁欠你钱？', e2: '做一张账单链接', f1: '来自马来语：bil 是账单，kira 是算账。', f2: '源代码，可自用，不可出售',
};
const MS = {
  skip: 'Terus ke kandungan', nHow: 'Cara guna', nPlan: 'Peringatan', nRun: 'Pasang sendiri', nSound: 'Bunyi',
  h1: 'Hantar bil. Tak\u00a0perlu\u00a0segan.', lead: 'Jadikan hutang orang kepada anda satu pautan. Mereka boleh bayar, pilih tarikh atau bayar ansuran.', qGo: 'Buat pautan', fine: 'Percuma, kod sumber boleh dilihat. Tiada akaun, dan apa yang anda taip tidak keluar dari pelayar anda.',
  s1: 'Anda tahu rasa ini.', s1p: 'Taip, padam, taip semula. Akhirnya senyap sahaja seminggu lagi.', s2: 'Cetak bil sahaja.', s2p: 'Untuk apa, berapa, dan bila. Bukan anda yang meminta. Itu cuma bil.',
  s3: 'Hantar sebagai pautan.', s3p: 'Seluruh bil dilipat ke dalam alamat pautan itu. Hantar dalam sembang yang sedia ada. Mereka tidak perlu pasang atau daftar apa-apa.',
  s4: 'Kini giliran mereka.', s4p: 'Cuba jadi mereka sekejap. Tekan satu.', s4c: 'Anda menerima',
  p1: 'Enam kali, lalu berhenti.', p1p: 'Setiap lubang ialah hari bot anda sendiri mengingatkan anda, bukan mereka. Tidak sebelum 10 pagi, tidak selepas 8 malam, paling banyak tiga kali seminggu.',
  y1: 'Bukalah. Hanya anda di dalamnya.', y2: 'Wang', y2p: 'Terus masuk ke akaun anda. Kami hanya memaparkan QR atau butiran bank anda.', y3: 'Nama dan jumlah', y3p: 'Dalam pautan, atau dalam pangkalan data Cloudflare anda sendiri.', y4: 'Kata laluan dan token', y4p: 'Disulitkan dalam akaun anda. Tiada dalam kod, tidak dihantar kepada kami.', y5: 'Penjejakan', y5p: 'Tiada analitik, tiada skrip luar, malah fon pun disertakan sendiri.',
  r1: 'Mahu peringatan? Pasang bot anda sendiri.', r1p: 'Ia berjalan dalam akaun Cloudflare anda, pada pelan percuma. Kami tidak mengehoskannya, jadi kami tidak boleh mematikannya.', rGo: 'Pasang di Cloudflare', rDemo: 'Cuba papan pemuka', r2: 'Tekan butang pasang', r2p: 'Log masuk ke GitHub dan Cloudflare. Kod disalin ke akaun anda dan pangkalan data dibuat untuk anda.', r3: 'Isi dua kotak', r3p: 'Kata laluan pilihan anda, dan token bot Telegram, percuma daripada @BotFather.', r4: 'Sambung telefon anda', r4p: 'Buka papan pemuka, pergi ke Tetapan untuk menyambung Telegram, dan tambah bil pertama anda.',
  w1: 'Apa yang ia tidak buat', w2: 'Mesej orang sendiri', w2p: 'WhatsApp melarang kutipan hutang automatik, dan robot hanya memburukkan keadaan. Andalah yang sentiasa menekan hantar.', w3: 'Mengugut sesiapa', w3p: 'Mesej paling rasmi pun hanya menyatakan fakta dan memberi ruang untuk menjawab.', w4: 'Memerhati bank anda', w4p: 'Ia tidak nampak bila wang masuk. Mereka kata sudah bayar, anda semak, anda sahkan.', w5: 'Memaksa orang membayar', w5p: 'Ia membantu orang yang terlupa, segan atau sempit bulan ini. Bukan orang yang memang tidak mahu bayar.',
  e1: 'Jadi, siapa hutang anda?', e2: 'Buat pautan bil', f1: 'Bil, dan kira. Itulah Bilkira.', f2: 'Kod sumber: bebas diguna, tidak boleh dijual',
};
const D = {
  en: { ex: ['Ahmad', 'dinner', 'Mei'], say: ['', ' owes me RM ', ' for ', '.'], names: ['Who owes you', 'How much', 'What for'], drafts: ['hey, about the dinner', 'sorry to ask, but', 'no rush!! just wondering if'], nothing: 'saved to drafts', press: 'press', moves: ['I’ve paid', 'I’ll pay on a day', 'Split it in three', 'The amount is wrong'], stamps: (d) => [['PAID'], [d, 'his date'], ['IN THREE', 'agreed?'], ['CHECK', 'the amount']], note: 'I only had the noodles', lv: ['Friendly', 'Clear', 'Formal'], cal: 'Reminder days', title: 'Send the bill, not the awkward text', link: '[your bill link]', red: 'press the red key', due: (x) => `Due ${x}. Drag to let them pick a later day`, vow: (x) => `They promise to pay on ${x}` },
  zh: { ex: ['阿明', '晚餐', '小美'], say: ['', ' 欠我 RM ', '，是', '的钱。'], names: ['谁欠你', '多少', '什么钱'], drafts: ['嗨，那天的饭钱', '不好意思问一下', '不急哈！！就是想问'], nothing: '已存入草稿', press: '按', moves: ['我已经付了', '我选一天付', '分三次还', '金额不对'], stamps: (d) => [['已付'], [d, '对方自己选的'], ['分三次', '可以吗'], ['请核对', '金额不对']], note: '我只吃了面', lv: ['客气', '明确', '正式'], cal: '提醒的日子', title: '发账单，别再憋那句话', link: '［账单链接］', red: '按红色的键', due: (x) => `${x} 到期，拖动看对方改日期`, vow: (x) => `对方答应 ${x} 付` },
  ms: { ex: ['Ahmad', 'makan malam', 'Aina'], say: ['', ' hutang saya RM ', ' untuk ', '.'], names: ['Siapa hutang anda', 'Berapa', 'Untuk apa'], drafts: ['hai, pasal makan malam', 'maaf tanya, tapi', 'tak kisah lambat!!'], nothing: 'disimpan sebagai draf', press: 'tekan', moves: ['Saya sudah bayar', 'Saya pilih tarikh', 'Bayar tiga kali', 'Jumlahnya salah'], stamps: (d) => [['DIBAYAR'], [d, 'tarikh pilihannya'], ['TIGA KALI', 'boleh?'], ['SEMAK', 'jumlahnya']], note: 'Saya makan mi sahaja', lv: ['Mesra', 'Jelas', 'Rasmi'], cal: 'Hari peringatan', title: 'Hantar bil. Tak perlu segan', link: '[pautan bil anda]', red: 'tekan kekunci merah', due: (x) => `Tarikh akhir ${x}. Seret untuk tarikh lebih lewat`, vow: (x) => `Mereka janji bayar pada ${x}` },
};
D.en.stamps = (d) => [['PAID'], [d, 'their own date'], ['IN THREE', 'is that OK?'], ['CHECK', 'the amount']];

const EN = Object.fromEntries($$('[data-t]').map((e) => [e.dataset.t, e.textContent]));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const S = cleanSettings({ name: 'Mei', tz: 'Asia/Kuala_Lumpur' }), today = dateIn(Date.now(), S.tz), H = 1960;
let lang = uiLang(), d = D[lang], st = null;
$('#logo').append(logo('./'));
$$('[data-repo]').forEach((a) => { a.href = REPO; });
$('[data-deploy]').href = DEPLOY;

/* ---------- the sentence, the keys and the bill they print ---------- */
const receipt = h('canvas'), calendar = h('canvas'), quick = $('#quick');
const box = Object.fromEntries(['to', 'amount', 'what'].map((n, i) => [n, h('input', { name: n, maxlength: [40, 12, 40][i], autocomplete: 'off', spellcheck: 'false', inputmode: n === 'amount' ? 'decimal' : null })]));
const ruler = h('canvas').getContext('2d');
let move = -1, stamped = false, acc = null, op = '', fresh = true;
const amount = () => (box.amount.value ? toMinor(box.amount.value, 'MYR') || 0 : 12850);
const bill = () => ({ from: d.ex[2], to: box.to.value.trim() || d.ex[0], items: [{ label: box.what.value.trim() || d.ex[1], amount: amount() }], amount: amount(), paid: 0, currency: 'MYR', due: addDays(today, 7), lang });
function fit() {
  const s = getComputedStyle(box.to); ruler.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  for (const i of Object.values(box)) i.style.width = Math.ceil(ruler.measureText(i.value || i.placeholder).width + 14) + 'px';
}
function print(kick) {
  const v = bill();
  if (stamped) v.items[0].amount = 12850, v.to = d.ex[0], v.items[0].label = d.ex[1];
  drawReceipt(receipt, v, H);
  if (stamped) stamp(receipt, d.stamps(day(addDays(today, 14), lang))[move]);
  st?.redraw(); if (kick) st?.print();
}
const face = () => { if (st && st.at < .8) st.screen(box.to.value || d.ex[0], box.amount.value || '128.50'); };
let wait;
quick.addEventListener('input', (e) => { fit(); face(); if (e.target.name === 'amount') { acc = null; op = ''; fresh = false; const k = e.data; if (k) st?.press({ '.': 'dot' }[k] || k, true); } clearTimeout(wait); wait = setTimeout(() => print(), 120); });
quick.addEventListener('submit', (e) => {
  e.preventDefault();
  try { sessionStorage.setItem('bilkira:start', JSON.stringify({ to: box.to.value, what: box.what.value, amount: box.amount.value })); } catch { /* the form simply starts empty */ }
  location.href = 'new/';
});
/** The 3D keys work like the calculator they look like. */
function key(id) {
  click(id === 'go');
  if (st.at > 7.3) { if (id === 'go') { st.print(); setTimeout(() => { location.href = 'new/'; }, 650); } return; }
  let v = box.amount.value; const n = () => parseFloat(box.amount.value) || 0, set = (x) => { const r = Math.round(Math.max(0, x) * 100) / 100; box.amount.value = Number.isInteger(r) ? String(r) : r.toFixed(2); };
  const work = () => { if (op) set(op === 'times' ? acc * n() : acc - n()); op = ''; acc = null; };
  if (/^\d$/.test(id)) { v = fresh ? '' : v; if (/\.\d\d$/.test(v) || v.length > 8) return; box.amount.value = v === '0' ? id : v + id; fresh = false; }
  else if (id === 'dot') { v = fresh ? '' : v; if (!v.includes('.')) box.amount.value = (v || '0') + '.'; fresh = false; }
  else if (id === 'C') { box.amount.value = ''; op = ''; acc = null; fresh = true; }
  else if (id === 'pct') { set(op ? acc * n() / 100 : n() / 100); fresh = true; }
  else if (id === 'go') { work(); if (box.amount.value.endsWith('.')) box.amount.value = box.amount.value.slice(0, -1); fresh = true; print(true); }
  else { work(); acc = n(); op = id; fresh = true; }
  fit(); face(); if (id !== 'go') { clearTimeout(wait); wait = setTimeout(() => print(), 120); }
}

/* ---------- sound, only if asked for ---------- */
let ac = null, noise;
$('#sound').addEventListener('click', (e) => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on)); if (on) { ac ||= new AudioContext(); ac.resume(); noise ||= (() => { const b = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; return b; })(); click(false); } else ac?.suspend(); });
function tick(at, f, len, vol) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 2.2; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0001, at + len); s.connect(b).connect(g).connect(ac.destination); s.start(at); s.stop(at + len); }
function click(big) { if (ac?.state !== 'running') return; const t = ac.currentTime; tick(t, 2600, .03, .5); tick(t + .012, 420, .07, .7); if (big) for (let i = 0; i < 16; i++) tick(t + .1 + i * .045, 1500 + (i % 2) * 700, .035, .28); }

/* ---------- being the other person ---------- */
function choose(i, quiet) {
  move = i; stamped = true;
  const v = { ...bill(), to: d.ex[0], amount: 12850, items: [{ label: d.ex[1], amount: 12850 }] }, a = [['claim'], ['plan', { plan: [{ date: addDays(today, 14), amount: 12850 }] }], ['plan', { plan: split(12850, 3).map((x, k) => ({ date: addDays(today, 7 + k * 14), amount: x })) }], ['dispute', { note: d.note }]][i];
  $('#reply').textContent = answer(a[0], v, a[1]).trim();
  $$('#moves button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  print(); if (!quiet) { st?.nudge(); click(true); }
}

/* ---------- the real reminder engine, punched into a calendar ---------- */
const shift = $('#shift'); let chosen = 0;
function plan() {
  const due = addDays(today, 3), n = +shift.value, now = Date.now();
  let b = newBill({ to: d.ex[0], currency: 'MYR', items: [{ label: d.ex[1], amount: 12850 }], due, lang }, now);
  if (n) b = { ...b, plan: [{ date: addDays(due, n), amount: 12850 }] };
  const list = forecast(b, S, now).map((r) => ({ ...r, date: dateIn(r.at, S.tz) })), c = current(b), r = list[chosen];
  drawCalendar(calendar, { first: addDays(due, -((new Date(due + 'T00:00:00Z').getUTCDay() + 6) % 7)), due: c.date, marks: new Map(list.map((x, i) => [x.date, { level: x.level, on: i === chosen }])), lang, H });
  st?.redraw();
  $('#holes').replaceChildren(...list.map((x, i) => h('button', { type: 'button', class: `l${x.level}`, 'aria-pressed': String(i === chosen), 'aria-label': `${day(x.date, lang, true)}, ${d.lv[x.level - 1]}`, onclick: () => { chosen = i; plan(); click(false); $$('#holes button')[i].focus(); } }, day(x.date, lang))));
  $('#promise').textContent = n ? d.vow(day(c.date, lang)) : d.due(day(due, lang));
  shift.setAttribute('aria-valuetext', $('#promise').textContent); shift.style.setProperty('--v', n / 28);
  $('#said').textContent = reminder({ ...b, sends: Array(chosen).fill(0) }, { ...S, name: '' }, r.level, r.at, d.link).replace('\n', ' ');
  $('#saidAt').textContent = `${day(r.date, lang, true)}, 10:00 · ${d.lv[r.level - 1]}`;
}
shift.addEventListener('input', plan);

/* ---------- scroll ---------- */
const chapters = $$('.ch'), mark = $('.mark'), wires = $('#wires'), GROUND = [[0, '#ff9fc2'], [2.95, '#ff9fc2'], [3.12, '#ff4d1f'], [3.84, '#ff4d1f'], [4, '#0b6a4b'], [4.84, '#0b6a4b'], [5, '#a8e3c4'], [5.92, '#a8e3c4'], [6.1, '#ff9fc2'], [7.1, '#ff9fc2'], [7.4, '#ff4d1f'], [8, '#ff4d1f']];
let tops = [], solid = false, lastY = 0;
const measure = () => { tops = chapters.map((c) => c.getBoundingClientRect().top + scrollY); };
const where = () => { let i = 0; while (i < tops.length - 1 && scrollY >= tops[i + 1] - 1) i++; return i === tops.length - 1 ? i : i + (scrollY - tops[i]) / (tops[i + 1] - tops[i]); };
function scroll() {
  const p = where(), rest = [0, 1.5, 2.85, 3.18, 4.5, 5.5, 6.7, 7.2, 8];
  chapters.forEach((c, i) => c.classList.toggle('on', p > i - (i === 4 || i === 5 ? .03 : .18) && p < i + (i ? .96 : .6)));
  if (Math.abs(scrollY - lastY) > 6) { $('.nav').classList.toggle('up', scrollY > lastY && scrollY > innerHeight * .8); lastY = scrollY; }
  st?.to(still ? rest[Math.min(8, Math.round(p - .25))] ?? 0 : p);
}
function draw(p, s) { // follows the eased camera, not the raw scroll
  let i = 0; while (i < GROUND.length - 2 && p > GROUND[i + 1][0]) i++;
  const [a, ca] = GROUND[i], [b, cb] = GROUND[i + 1], k = clamp((p - a) / (b - a));
  const r = document.documentElement.style; r.setProperty('--ga', ca); r.setProperty('--gb', cb); r.setProperty('--gk', (k * 100).toFixed(1) + '%'); // the next colour is pulled up like a sheet, never mixed
  const out = clamp((p - .35) / .5), back = clamp((p - 7.45) / .5);
  mark.style.setProperty('--k', p < 4 ? out : 1 - back); mark.classList.toggle('fin', p > 4);
  document.body.dataset.tone = p > 4.02 && p < 5.02 ? 'dark' : 'light';
  if (p > .95 && p < 2.02) { // typing and deleting
    const f = clamp((p - 1.05) / .78) * d.drafts.length, n = Math.min(d.drafts.length - 1, f | 0), t = f - n, w = d.drafts[n];
    st.screen(f >= d.drafts.length ? d.nothing : w.slice(0, Math.round(w.length * clamp(t < .72 ? t / .5 : (1 - t) / .28))), '', f < d.drafts.length && (still || performance.now() % 900 < 520));
  } else if (p >= 2.02 && p <= 7.2) st.screen(d.ex[0], '128.50'); else if (p > 7.2) st.screen(d.red, ''); else face();
  const want = move >= 0 && p > 3.96 && p < 5.15; if (want !== stamped) { stamped = want; print(); } // only the other person's copy is stamped
  if (p > 4.34 && p < 4.9 && move < 0) choose(1, true); // show what a press does
  chapters[6].classList.toggle('open', s.x > .4); const open = s.x > .55 && innerWidth > 1000; wires.classList.toggle('on', open);
  if (open) $$('.c6 [data-part]').forEach((e, j) => { const at = st.spot(e.dataset.part), r = e.getBoundingClientRect(), right = r.left > innerWidth / 2, x = right ? r.left - 14 : r.right + 14, y = r.top + 15, l = wires.children[j]; if (at) l.setAttribute('d', `M${x} ${y}H${x + (right ? -1 : 1) * 40}L${at[0]} ${at[1]}`); });
}
wires.append(...[0, 1, 2, 3].map(() => document.createElementNS('http://www.w3.org/2000/svg', 'path')));
addEventListener('scroll', scroll, { passive: true });
addEventListener('resize', () => { measure(); fit(); scroll(); });
new ResizeObserver(() => { measure(); scroll(); }).observe($('#main'));
// The solid section hides the scene, so stop drawing while it covers the screen.
new IntersectionObserver((es) => { for (const e of es) solid = e.isIntersecting; const r = $('.solid').getBoundingClientRect(); st?.show(!(solid && r.top <= 0 && r.bottom >= innerHeight)); }, { threshold: Array.from({ length: 41 }, (_, i) => i / 40) }).observe($('.solid'));
if (!still) { const lenis = new Lenis({ lerp: .11, anchors: true, autoRaf: true }); window.lenis = lenis; }

const seen = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('seen')), { rootMargin: '0px 0px -28% 0px' });
$$('.wont li').forEach((e) => seen.observe(e));

/* ---------- pointer companion ---------- */
const cur = $('.cur'); let cx = -99, cy = -99, tx = -99, ty = -99, moving = 0;
const follow = () => { cx += (tx - cx) * .22; cy += (ty - cy) * .22; cur.style.transform = `translate(${cx}px, ${cy}px)`; moving = Math.hypot(tx - cx, ty - cy) > .3 ? requestAnimationFrame(follow) : 0; };
if (matchMedia('(hover: hover)').matches && !still) addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; if (cx < -90) { cx = tx; cy = ty; } if (!moving) moving = requestAnimationFrame(follow); }, { passive: true });
const hover = (id) => { cur.classList.toggle('on', !!id); if (id) cur.textContent = d.press; document.body.style.cursor = id ? 'pointer' : ''; };

/* ---------- language ---------- */
/** Splits a heading into words that rise into place. */
function rise(el, text) {
  const parts = lang === 'zh' ? [...new Intl.Segmenter('zh', { granularity: 'word' }).segment(text)].reduce((a, { segment: s }) => (/^[，。？！、]$/.test(s) && a.length ? a[a.length - 1] += s : a.push(s), a), []) : text.split(' ');
  el.setAttribute('aria-label', text);
  el.replaceChildren(...parts.flatMap((w, i) => [h('span', { class: 'w', 'aria-hidden': 'true' }, h('span', { style: `--i:${i}` }, w)), lang === 'zh' ? '' : ' ']));
}
function speak(l) {
  lang = l; d = D[l];
  document.documentElement.lang = htmlLang(l);
  document.title = `Bilkira | ${d.title}`;
  $$('[data-t]').forEach((e) => { const t = { en: EN, zh: ZH, ms: MS }[l][e.dataset.t]; if (/^H[12]$/.test(e.tagName)) rise(e, t); else e.textContent = t; });
  [box.to.placeholder, box.what.placeholder] = d.ex; box.amount.placeholder = '128.50';
  ['to', 'amount', 'what'].forEach((n, i) => box[n].setAttribute('aria-label', d.names[i]));
  $('#say').replaceChildren(d.say[0], ...['to', 'amount', 'what'].flatMap((n, i) => { const s = d.say[i + 1], k = /^[.，]/.test(s) ? 1 : 0; return [h('span', { class: 'fix' }, box[n], s.slice(0, k)), s.slice(k)]; }));
  $('#lang').replaceChildren(langSwitch(l, speak));
  $('#moves').replaceChildren(...d.moves.map((m, i) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => choose(i) }, m)));
  $('#moves').setAttribute('aria-label', d.names[0]); $('#holes').setAttribute('aria-label', d.cal);
  fit(); plan(); if (stamped) choose(move, true); else { print(); $('#reply').textContent = '…'; } face(); scroll();
}
await Promise.all(['800 40px "Host Grotesk"', '500 40px "Host Grotesk"', '500 40px "Martian Mono"'].map((f) => document.fonts.load(f)));
receipt.width = calendar.width = 1024; receipt.height = calendar.height = H;
speak(lang); measure();
document.body.classList.add('ready');
try { const { stage } = await import('./stage.js'); st = await stage($('#stage'), { receipt, calendar, still, onKey: key, onHover: hover }); } catch (e) { console.error(e); }
if (st) { st.frame(draw); st.jump(where()); scroll(); face(); window.bilkira = st; document.body.classList.add('live'); }
else { document.body.classList.add('flat'); $('#stage').replaceWith(h('div', { id: 'stage' }, receipt)); }
