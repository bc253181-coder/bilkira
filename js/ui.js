// Small shared helpers for every page. Text is always set as text, never as HTML.
import { qrcode } from '../vendor/qrcode.mjs';

qrcode.stringToBytes = (s) => [...new TextEncoder().encode(s)];

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter((x) => x != null && x !== false));
  return el;
}

/** Draws text as a crisp QR code on a canvas, quiet zone included. */
export function qrCanvas(text, px = 640) {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  const n = q.getModuleCount(), cell = Math.floor(px / (n + 8)), size = cell * (n + 8);
  const c = h('canvas', { width: size, height: size });
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, size, size);
  g.fillStyle = '#000';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 4) * cell, (y + 4) * cell, cell, cell);
  return c;
}

/** Reads the text out of a photo or screenshot of a QR code. Nothing is uploaded. */
export async function readQr(file) {
  const img = await createImageBitmap(file);
  if (!window.jsQR) await new Promise((ok, no) => document.head.append(h('script', { src: new URL('../vendor/jsQR.js', import.meta.url), onload: ok, onerror: no })));
  for (const max of [1000, 1800, 600]) {
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = h('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height);
    const r = window.jsQR(d.data, d.width, d.height);
    if (r?.data) return r.data;
  }
  return '';
}

export async function copy(text, btn, done) {
  try { await navigator.clipboard.writeText(text); } catch {
    const t = h('textarea', { value: text, style: 'position:fixed;opacity:0' });
    document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
  }
  const was = btn.textContent;
  if (was === done) return;
  btn.textContent = done;
  setTimeout(() => { btn.textContent = was; }, 1600);
}

/* ---------- interface language and logo ---------- */
export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('bilkira:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bilkira:' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const UI = { en: ['EN', 'English', 'en'], zh: ['华语', '华语', 'zh-Hans'], ms: ['BM', 'Bahasa Melayu', 'ms'] };
export const htmlLang = (l) => UI[l][2];
export const uiLang = () => {
  const q = new URLSearchParams(location.search).get('lang');
  if (Object.hasOwn(UI, q || '')) { store.set('ui', q); return q; }
  const s = store.get('ui'), n = navigator.language.slice(0, 2).toLowerCase();
  return Object.hasOwn(UI, s || '') ? s : Object.hasOwn(UI, n) ? n : 'en';
};
export const langSwitch = (lang, change) => h('div', { class: 'langs' }, Object.entries(UI).map(([l, [n, name, tag]]) => h('button', { type: 'button', lang: tag, 'aria-label': name, 'aria-pressed': String(l === lang), onclick: () => { store.set('ui', l); change(l); } }, n)));
export function logo(href) {
  const a = h('a', { class: 'logo', href });
  a.innerHTML = '<svg viewBox="0 0 52 60" aria-hidden="true"><path fill="currentColor" d="M4 0h44a4 4 0 0 1 4 4v56l-6.500-5-6.500 5-6.500-5-6.500 5-6.500-5-6.500 5-6.500-5L0 60V4a4 4 0 0 1 4-4Z"/><path fill="none" stroke="#ff9fc2" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="m14 27 9 9 16-19"/></svg>Bilkira';
  return a;
}
