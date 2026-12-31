// The "send with" picker. It only opens the sender's own app with the message filled in: they press send.
import { appLink, APPS, noLinks } from './core.js';
import { h, store } from './ui.js';

const T = {
  en: { via: 'Send with', sms: 'SMS', email: 'Email', share: 'Other apps', go: (n) => `Open ${n}`, goShare: 'Choose an app', bare: 'Malaysian networks block SMS with links, so this version has none.', tg: 'Opens their chat if they use Telegram with this number.', tgNo: 'Add their phone number to send this on Telegram.' },
  zh: { via: '用什么发', sms: '短信', email: '邮件', share: '其他应用', go: (n) => `打开 ${n}`, goShare: '选择应用', bare: '马来西亚电讯商会拦截带链接的短信，所以这个版本不带链接。', tg: '对方用这个号码注册了 Telegram，就会直接打开聊天。', tgNo: '要用 Telegram 发这条，请先填对方的电话。' },
  ms: { via: 'Hantar dengan', sms: 'SMS', email: 'E-mel', share: 'Aplikasi lain', go: (n) => `Buka ${n}`, goShare: 'Pilih aplikasi', bare: 'Rangkaian Malaysia menyekat SMS yang ada pautan, jadi versi ini tiada pautan.', tg: 'Membuka sembang mereka jika nombor ini berdaftar di Telegram.', tgNo: 'Tambah nombor telefon mereka untuk hantar di Telegram.' },
};

/**
 * swap() is called when the message has to change between its link and no-link version.
 * sent() is called after the app was opened. Call set(text) whenever the message changes.
 */
export function sender({ lang, phone = '', cc = '', swap = () => {}, sent = () => {} }) {
  const t = T[lang], apps = [...APPS, ...(navigator.share ? ['share'] : [])];
  const name = (a) => ({ whatsapp: 'WhatsApp', telegram: 'Telegram' }[a] || t[a]);
  let app = apps.includes(store.get('app')) ? store.get('app') : 'whatsapp', text = '';
  const go = h('a', { class: 'btn pay' }), hint = h('p', { class: 'hint', role: 'status' });
  const chips = apps.map((a) => h('button', { type: 'button', onclick: () => { const was = bare(); app = a; store.set('app', a); if (was !== bare()) swap(); show(); } }, name(a)));
  const bare = () => noLinks(app, phone, cc);
  const show = () => {
    chips.forEach((c, i) => c.setAttribute('aria-pressed', String(apps[i] === app)));
    const link = app === 'share' ? '#' : appLink(app, phone, text), web = link.startsWith('https:');
    go.textContent = app === 'share' ? t.goShare : t.go(name(app));
    go.hidden = !link;
    go.setAttribute('href', link || '#');
    for (const [k, v] of [['target', '_blank'], ['rel', 'noopener']]) web ? go.setAttribute(k, v) : go.removeAttribute(k);
    hint.textContent = bare() ? t.bare : app !== 'telegram' ? '' : !link ? t.tgNo : phone ? t.tg : '';
    hint.hidden = !hint.textContent;
  };
  go.addEventListener('click', async (e) => {
    if (app !== 'share') return setTimeout(sent, 60);
    e.preventDefault();
    try { await navigator.share({ text }); sent(); } catch { /* closed without choosing */ }
  });
  return { bare, app: () => app, go, set: (x) => { text = x; show(); }, el: h('div', { class: 'via' }, h('p', { id: 'via' }, t.via), h('div', { class: 'apps', role: 'group', 'aria-labelledby': 'via' }, chips), hint) };
}
