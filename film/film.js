// The film page: one video per language, captions included. Text is set as text, never as HTML.
const REL = 'https://github.com/bc253181-coder/bilkira';
const X = {
  en: { name: 'EN', full: 'English', h: 'One line. Two ends.', make: 'Make a bill link', code: 'Get the code', save: 'Download the film', notes: ['Free, source available, not for resale. You run your own copy, with your own accounts and keys.', 'Studies quoted: Dezső & Loewenstein (2012), a survey of 971 people; Cadena & Schoar (2011), NBER Working Paper 17020, a randomised trial with 1,121 borrowers in Uganda. Neither tested Bilkira.', 'Visuals built in code. Music and voice generated with AI. Names and amounts are examples.'] },
  zh: { name: '华语', full: '华语', h: '一根线，两头都轻松。', make: '做一张账单链接', code: '查看代码', save: '下载影片', notes: ['免费、源码公开，不可出售。你自己部署，用自己的账号和 key。', '片中引用的研究：Dezső & Loewenstein（2012），971 人的问卷调查；Cadena & Schoar（2011），NBER 工作论文 17020，乌干达 1,121 名借款人的随机实验。两项研究都没有测试 Bilkira。', '画面由代码制作，配乐和旁白由 AI 生成。名字和金额都是示例。'] },
  ms: { name: 'BM', full: 'Bahasa Melayu', h: 'Satu talian. Dua hujung.', make: 'Buat pautan bil', code: 'Lihat kod', save: 'Muat turun filem', notes: ['Percuma, kod sumber boleh dilihat, tidak boleh dijual. Anda jalankan salinan sendiri, dengan akaun dan kunci sendiri.', 'Kajian yang dipetik: Dezső & Loewenstein (2012), tinjauan 971 orang; Cadena & Schoar (2011), Kertas Kerja NBER 17020, eksperimen rawak dengan 1,121 peminjam di Uganda. Kedua-duanya tidak menguji Bilkira.', 'Visual dibina dengan kod. Muzik dan suara dijana AI. Nama dan jumlah adalah contoh.'] },
};
const $ = (s) => document.querySelector(s), el = (t, p, text) => Object.assign(document.createElement(t), p, text ? { textContent: text } : {});
const v = $('video'), code = (l) => (l === 'zh' ? 'zh-Hans' : l);
function show(l) {
  const t = X[l], at = v.currentTime, on = v.src && !v.paused; document.documentElement.lang = code(l);
  v.poster = `poster-${l}.jpg`; v.replaceChildren(el('track', { kind: 'captions', srclang: l, label: t.full, src: `${l}.vtt` })); v.src = `bilkira-${l}.mp4`; v.setAttribute('aria-label', t.h);
  if (at) v.currentTime = at; if (on) v.play().catch(() => {});
  $('h1').textContent = t.h;
  $('.go').replaceChildren(el('a', { className: 'btn', href: `../new/?lang=${l}` }, t.make), el('a', { className: 'btn line', href: REL }, t.code), el('a', { className: 'btn line', href: `bilkira-${l}.mp4`, download: `Bilkira_${l}.mp4` }, t.save));
  $('.notes').replaceChildren(...t.notes.map((n) => el('p', {}, n)));
  for (const b of document.querySelectorAll('.langs button')) b.setAttribute('aria-pressed', b.dataset.l === l);
  history.replaceState(null, '', '?lang=' + l);
}
for (const l in X) $('.langs').append(Object.assign(el('button', { type: 'button', lang: code(l), onclick: () => show(l) }, X[l].name), {})), ($('.langs').lastChild.dataset.l = l);
const q = new URLSearchParams(location.search).get('lang'), n = navigator.language.slice(0, 2); show(X[q] ? q : X[n] ? n : 'en');
