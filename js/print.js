// Draws the bill, the stamp and the punched calendar onto canvases that become paper.
import { addDays, money } from './core.js';
import { day } from './words.js';

const INK = '#1a1614', RED = '#e2320a', HEAD = '"Host Grotesk", "Bilkira CJK", "PingFang SC", "Microsoft YaHei", sans-serif', SANS = '"Host Grotesk", "PingFang SC", "Microsoft YaHei", sans-serif', MONO = '"Martian Mono", "PingFang SC", "Microsoft YaHei", monospace';
const L = {
  en: { bill: 'BILL', to: 'For', total: 'Total', due: 'Due', end: ['Pay', 'Split', 'Pick a date'], week: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], cal: 'Reminders' },
  zh: { bill: '账单', to: '给', total: '合计', due: '到期', end: ['付款', '分期', '选日期'], week: ['一', '二', '三', '四', '五', '六', '日'], cal: '提醒' },
  ms: { bill: 'BIL', to: 'Untuk', total: 'Jumlah', due: 'Tarikh akhir', end: ['Bayar', 'Ansur', 'Pilih tarikh'], week: ['I', 'S', 'R', 'K', 'J', 'S', 'A'], cal: 'Peringatan' },
};
const M = 78;

/** Blank paper with torn edges at both ends. */
function sheet(c, w, h) {
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext('2d'), t = 22;
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = '#fbf8f1'; g.beginPath(); g.moveTo(0, 18);
  for (let x = 0, i = 0; x < w; x += t, i++) g.lineTo(x + t, i % 2 ? 18 : 2);
  g.lineTo(w, h - 18);
  for (let x = w, i = 0; x > 0; x -= t, i++) g.lineTo(x - t, i % 2 ? h - 18 : h - 2);
  g.closePath(); g.fill();
  g.fillStyle = 'rgb(120 90 60 / .035)'; for (let y = 40; y < h - 40; y += 7) g.fillRect(0, y, w, 1.5);
  g.textBaseline = 'alphabetic';
  return g;
}
const font = (g, px, w = 800, f = w > 690 ? HEAD : SANS) => { g.font = `${w} ${px}px ${f}`; };
const clip = (g, t, max) => { let s = String(t); if (g.measureText(s).width <= max) return s; while (s && g.measureText(s + '…').width > max) s = s.slice(0, -1); return s + '…'; };
const fill = (g, t, x, y, max, px, w = 800) => { do font(g, px--, w); while (g.measureText(t).width > max && px > 30); g.fillText(t, x, y); return px; };
const dash = (g, y, w) => { g.save(); g.strokeStyle = INK; g.lineWidth = 4; g.setLineDash([14, 11]); g.beginPath(); g.moveTo(M, y); g.lineTo(w - M, y); g.stroke(); g.restore(); };

/** v: from, to, items, currency, due, lang. h: a fixed height, or fitted to the items. */
export function drawReceipt(c, v, h) {
  const W = 1024, n = Math.min(7, Math.max(1, v.items.length)), H = h || 1500 + 74 * n, t = L[v.lang] || L.en, g = sheet(c, W, H), R = W - M;
  const gap = Math.max(0, H - (1500 + 74 * n)) / 5;
  g.fillStyle = INK;
  let y = 118;
  font(g, 30, 600, MONO); g.textAlign = 'left'; g.fillText(t.bill, M, y); g.textAlign = 'right'; g.fillText(v.due ? day(v.due, v.lang) : '', R, y);
  g.textAlign = 'left'; g.letterSpacing = '-4px'; fill(g, clip(g, v.from || '—', 1400), M - 4, (y += 158), R - M, 168); g.letterSpacing = '0px';
  font(g, 46, 500); g.fillText(clip(g, `${t.to} ${v.to || '—'}`, R - M), M, (y += 78));
  dash(g, (y += 60 + gap), W);
  for (const i of v.items.slice(0, 6)) {
    font(g, 40, 500, MONO); const a = money(i.amount || 0, v.currency), w = g.measureText(a).width; y += 74;
    g.textAlign = 'right'; g.fillText(a, R, y); g.textAlign = 'left'; font(g, 44, 500); g.fillText(clip(g, i.label || '—', R - M - w - 40), M, y);
  }
  if (v.items.length > 6) { font(g, 44, 500); g.fillText(`+ ${v.items.length - 6}`, M, (y += 74)); }
  dash(g, (y += 46), W);
  font(g, 46, 500); g.fillText(t.total, M, (y += 92 + gap));
  g.letterSpacing = '-7px'; fill(g, money(v.items.reduce((a, i) => a + (i.amount || 0), 0), v.currency), M - 6, (y += 196), R - M, 236); g.letterSpacing = '0px';
  if (v.due) { y += 58; g.fillRect(M, y, R - M, 104); g.fillStyle = '#fbf8f1'; font(g, 46, 700); g.fillText(clip(g, `${t.due} ${day(v.due, v.lang, true)}`, R - M - 60), M + 30, y + 68); g.fillStyle = INK; y += 104; } else y += 60;
  y += 56 + gap; const bw = (R - M - 32) / 3;
  t.end.forEach((s, i) => { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(M + i * (bw + 16), y, bw, 88, 44); g.stroke(); g.textAlign = 'center'; let px = 35; do font(g, px--, 650); while (g.measureText(s).width > bw - 30); g.fillText(s, M + i * (bw + 16) + bw / 2, y + 57); });
  // A pretend barcode made from the bill itself, so it changes as you type.
  y += 150 + gap; let seed = 7; for (const ch of JSON.stringify([v.from, v.to, v.items])) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  for (let x = M; x < R - 12;) { seed = (seed * 1103515245 + 12345) >>> 0; const w = Math.min(R - x, 4 + ((seed >> 16) % 4) * 4); g.fillRect(x, y, w, 150); x += w + 5 + ((seed >> 20) % 3) * 5; }
  return c;
}

/** A rubber stamp across the printed bill. */
export function stamp(c, lines) {
  const g = c.getContext('2d'), W = c.width;
  g.save(); g.globalCompositeOperation = 'multiply'; g.translate(W * .54, c.height * .335); g.rotate(-.17); g.fillStyle = g.strokeStyle = RED; g.textAlign = 'center';
  let w = 0; const px = lines.map((s, i) => { let p = i ? 74 : 190; do font(g, p--, 800); while (g.measureText(s).width > 740); w = Math.max(w, g.measureText(s).width); return p; });
  const H = px.reduce((a, b) => a + b * 1.12, 0) + 60; w += 100;
  g.lineWidth = 18; g.beginPath(); g.roundRect(-w / 2, -H / 2, w, H, 34); g.stroke();
  let y = -H / 2 + 22; lines.forEach((s, i) => { font(g, px[i], 800); y += px[i] * 1.02; g.fillText(s, 0, y); y += px[i] * .1; });
  g.globalCompositeOperation = 'lighten'; g.fillStyle = 'rgb(251 248 241 / .5)'; // worn ink
  let s = 99; for (let i = 0; i < 420; i++) { s = (s * 16807) % 2147483647; const x = (s % 1000) / 1000 - .5; s = (s * 16807) % 2147483647; const yy = (s % 1000) / 1000 - .5, r = 1 + s % 5; g.fillRect(x * w, yy * H, r * 1.6, r); }
  g.restore();
}

/** Eleven weeks, with a hole through the paper for every reminder. marks: Map of date to { level, on }. */
export function drawCalendar(c, { first, due, marks, lang, W = 1024, H }) {
  const g = sheet(c, W, H), t = L[lang] || L.en, cw = (W - M * 2) / 7, top = 330, ch = (H - top - 90) / 11;
  g.fillStyle = INK; g.textAlign = 'left'; g.letterSpacing = '-4px'; font(g, 128); g.fillText(t.cal, M - 4, 190); g.letterSpacing = '0px';
  font(g, 30, 600, MONO); g.textAlign = 'center'; t.week.forEach((d, i) => g.fillText(d, M + cw * (i + .5), 282));
  dash(g, 306, W);
  const holes = [];
  for (let i = 0; i < 77; i++) {
    const x = addDays(first, i), cx = M + cw * (i % 7 + .5), cy = top + ch * (Math.floor(i / 7) + .5) + 8, m = marks.get(x), n = +x.slice(8);
    if (n === 1) { g.fillStyle = INK; g.fillRect(cx - 38, cy - 58, 76, 7); }
    if (x === due) { g.strokeStyle = RED; g.lineWidth = 9; g.beginPath(); g.ellipse(cx, cy, 58, 50, -.2, .2, 6.7); g.stroke(); }
    if (m) { holes.push([cx, cy, m]); continue; }
    g.fillStyle = x < due ? '#a89f94' : INK; font(g, 46, x === due ? 800 : 500); g.fillText(String(n), cx, cy + 16);
  }
  for (const [x, y, m] of holes) {
    g.beginPath(); m.level === 1 ? g.arc(x, y, 46, 0, 7) : m.level === 2 ? g.roundRect(x - 43, y - 43, 86, 86, 6) : (g.moveTo(x, y - 58), g.lineTo(x + 56, y), g.lineTo(x, y + 58), g.lineTo(x - 56, y), g.closePath());
    g.globalCompositeOperation = 'destination-out'; g.fill(); g.globalCompositeOperation = 'source-over';
    if (m.on) { g.strokeStyle = RED; g.lineWidth = 9; g.beginPath(); g.arc(x, y, 68, 0, 7); g.stroke(); }
  }
  return c;
}
