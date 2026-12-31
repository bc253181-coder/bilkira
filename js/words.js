// Every message Bilkira can write for you, in English, Chinese and Malay.
// Rules for all of them: state facts, never threaten, always leave a way to answer.
import { current, money, dateIn, daysBetween, addDays } from './core.js';

export const LOCALE = { en: 'en-GB', zh: 'zh-CN', ms: 'ms-MY' };
export const day = (d, lang, long) => new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'UTC', day: 'numeric', month: long ? 'long' : 'short', ...(long ? { year: 'numeric' } : {}) }).format(new Date(d + 'T00:00:00Z'));

const T = {
  en: {
    due: (v) => `Hi ${v.to}, ${v.what} is due today: ${v.amt}. Details and payment are all here:`,
    late: (v) => `Hi ${v.to}, a small reminder that ${v.what} (${v.amt}) was due on ${v.date}. Here is the bill, in case it got buried:`,
    today: (v) => `Hi ${v.to}, today is the date you picked for ${v.what}: ${v.amt}. Here is the bill again:`,
    missed: (v) => `Hi ${v.to}, you picked ${v.date} for ${v.what} (${v.amt}) and it hasn't come in yet. Can you pay today, or choose a new date here?`,
    firm: (v) => `Hi ${v.to}, ${v.amt} for ${v.what} is now ${v.days} days past ${v.date}. Please pay, or choose a date you can keep:`,
    formal: (v) => `Hi ${v.to}, for the record: ${v.amt} for ${v.what} was due on ${v.date}, ${v.days} days ago.${v.sent ? ` I have sent ${v.sent} reminder${v.sent > 1 ? 's' : ''}.` : ''} Please pay or agree a date by ${v.by}. If you think the amount is wrong, say so on the same page:`,
    first: (v) => `Hi ${v.to}, here is the bill for ${v.what}: ${v.amt}, due ${v.date}. You can pay or pick a date on the page:`,
    bare: (v) => v.early ? `Hi ${v.to}, ${v.amt} for ${v.what} is due on ${v.date}. If you need another date or the full bill, just reply.`
      : v.formal ? `Hi ${v.to}, for the record: ${v.amt} for ${v.what} was due on ${v.date}, ${v.days} days ago. Please pay or agree a date by ${v.by}. If the amount looks wrong, just reply.`
      : `Hi ${v.to}, ${v.amt} for ${v.what} ${v.days ? `was due on ${v.date}` : 'is due today'}. Can you pay, or tell me which date works? Reply if you want the full bill.`,
    sign: (n) => (n ? `\n${n}` : ''),
    and: (a, n) => `${a} and ${n} more`,
  },
  zh: {
    due: (v) => `${v.to}你好，${v.what}今天到期，${v.amt}。明细和付款方式都在这里：`,
    late: (v) => `${v.to}你好，提醒一下，${v.what}（${v.amt}）是 ${v.date} 到期的，怕你没看到，账单再发一次：`,
    today: (v) => `${v.to}你好，今天是你选的付款日，${v.what}，${v.amt}。账单在这里：`,
    missed: (v) => `${v.to}你好，${v.what}（${v.amt}）你选了 ${v.date} 付，目前还没收到。今天方便付吗？不方便的话，在这里重新选个日期：`,
    firm: (v) => `${v.to}你好，${v.what}的 ${v.amt} 已经过了 ${v.date}，到今天 ${v.days} 天。请付款，或者选一个你能做到的日期：`,
    formal: (v) => `${v.to}你好，正式跟你确认：${v.what}，${v.amt}，${v.date} 到期，至今 ${v.days} 天。${v.sent ? `我已经提醒过 ${v.sent} 次。` : ''}请在 ${v.by} 前付款或约定日期。如果你认为金额不对，也请在同一页告诉我：`,
    first: (v) => `${v.to}你好，这是${v.what}的账单，${v.amt}，${v.date} 到期。页面上可以直接付款，也可以选日期：`,
    bare: (v) => v.early ? `${v.to}你好，${v.what}，${v.amt}，${v.date} 到期。想换个日期，或者要看明细，回复我就行。`
      : v.formal ? `${v.to}你好，正式跟你确认：${v.what}，${v.amt}，${v.date} 到期，至今 ${v.days} 天。请在 ${v.by} 前付款或约定日期。如果金额不对，请回复我。`
      : `${v.to}你好，${v.what}（${v.amt}）${v.days ? `是 ${v.date} 到期的` : '今天到期'}。方便付吗？不方便的话，告诉我哪一天可以。要看明细就回复我。`,
    sign: (n) => (n ? `\n${n}` : ''),
    and: (a, n) => `${a}等 ${n + 1} 项`,
  },
  ms: {
    due: (v) => `Hai ${v.to}, ${v.what} perlu dibayar hari ini: ${v.amt}. Butiran dan cara bayar ada di sini:`,
    late: (v) => `Hai ${v.to}, sekadar peringatan, ${v.what} (${v.amt}) sepatutnya dibayar pada ${v.date}. Ini bilnya, takut terlepas pandang:`,
    today: (v) => `Hai ${v.to}, hari ini tarikh yang anda pilih untuk ${v.what}: ${v.amt}. Ini bilnya sekali lagi:`,
    missed: (v) => `Hai ${v.to}, anda pilih ${v.date} untuk ${v.what} (${v.amt}) tetapi bayaran belum masuk. Boleh bayar hari ini, atau pilih tarikh baharu di sini?`,
    firm: (v) => `Hai ${v.to}, ${v.amt} untuk ${v.what} sudah ${v.days} hari melepasi ${v.date}. Sila bayar, atau pilih tarikh yang anda boleh tepati:`,
    formal: (v) => `Hai ${v.to}, untuk rekod: ${v.amt} untuk ${v.what} perlu dibayar pada ${v.date}, ${v.days} hari lalu.${v.sent ? ` Saya sudah hantar ${v.sent} peringatan.` : ''} Sila bayar atau tetapkan tarikh sebelum ${v.by}. Jika jumlah ini tidak betul, beritahu saya di halaman yang sama:`,
    first: (v) => `Hai ${v.to}, ini bil untuk ${v.what}: ${v.amt}, tarikh akhir ${v.date}. Anda boleh bayar atau pilih tarikh di halaman ini:`,
    bare: (v) => v.early ? `Hai ${v.to}, ${v.amt} untuk ${v.what} perlu dibayar pada ${v.date}. Jika perlu tarikh lain atau bil penuh, balas sahaja.`
      : v.formal ? `Hai ${v.to}, untuk rekod: ${v.amt} untuk ${v.what} perlu dibayar pada ${v.date}, ${v.days} hari lalu. Sila bayar atau tetapkan tarikh sebelum ${v.by}. Jika jumlah ini tidak betul, balas sahaja.`
      : `Hai ${v.to}, ${v.amt} untuk ${v.what} ${v.days ? `sepatutnya dibayar pada ${v.date}` : 'perlu dibayar hari ini'}. Boleh bayar, atau beritahu saya tarikh yang sesuai? Balas jika mahu bil penuh.`,
    sign: (n) => (n ? `\n${n}` : ''),
    and: (a, n) => `${a} dan ${n} lagi`,
  },
};

const facts = (b, s, now) => {
  const c = current(b), t = T[b.lang], today = dateIn(now, s.tz);
  return {
    to: b.to, amt: money(c.amount, b.currency), date: day(c.date, b.lang), days: Math.max(0, daysBetween(c.date, today)),
    what: b.items.length > 1 ? t.and(b.items[0].label, b.items.length - 1) : b.items[0].label,
    early: c.date > today, sent: b.sends.length, by: day(addDays(today, 7), b.lang), promised: c.promised,
  };
};

/** The reminder text for a level (1 friendly, 2 clear, 3 formal). Level 0 is the first hello. No link gives a version that makes sense without one. */
export function reminder(b, s, level, now, link) {
  const t = T[b.lang], v = facts(b, s, now);
  if (!link) return t.bare({ ...v, formal: level === 3 && v.days > 0 }) + t.sign(s.name);
  const line = level === 0 || v.early ? t.first(v)
    : v.days === 0 ? (v.promised ? t.today(v) : t.due(v))
    : level === 3 ? t.formal(v)
    : v.promised ? t.missed(v)
    : level === 2 ? t.firm(v) : t.late(v);
  return `${line}\n${link}${t.sign(s.name)}`;
}

// What to answer when they come back with a reason. `then` is the action the app offers next.
const REPLIES = {
  later: { then: 'date',
    en: (v) => `No problem. Which date works for you? Pick one here and I won't message before then:`,
    zh: () => `没问题，哪一天方便？你在这里选个日期，到那天之前我不会再发消息：`,
    ms: () => `Tiada masalah. Tarikh mana sesuai? Pilih di sini, saya tidak akan mesej sebelum tarikh itu:` },
  tight: { then: 'split',
    en: (v) => `Thanks for telling me. We can split ${v.amt} into smaller payments. Choose what you can manage here:`,
    zh: (v) => `谢谢你直接告诉我。${v.amt} 可以分几次还，你在这里选一个负担得来的方式：`,
    ms: (v) => `Terima kasih kerana beritahu. ${v.amt} boleh dibayar sikit-sikit. Pilih cara yang anda mampu di sini:` },
  wrong: { then: 'dispute',
    en: () => `Let's check it together. The full breakdown is here. Which line looks wrong to you?`,
    zh: () => `我们对一下。明细都在这里，你看哪一项不对？`,
    ms: () => `Mari kita semak. Butiran penuh ada di sini. Baris mana yang tidak betul?` },
  paid: { then: 'claim',
    en: () => `Thanks! I'll check my account. If you have the transfer slip, send it over and I'll match it faster.`,
    zh: () => `谢谢！我查一下账户。方便的话把转账截图发给我，核对会快一点。`,
    ms: () => `Terima kasih! Saya semak akaun dahulu. Kalau ada slip pindahan, hantar kepada saya supaya cepat dipadankan.` },
};
const BARE = {
  later: { en: () => 'No problem. Which date works for you?', zh: () => '没问题，哪一天方便？', ms: () => 'Tiada masalah. Tarikh mana sesuai?' },
  tight: { en: (v) => `Thanks for telling me. We can split ${v.amt} into smaller payments. How much can you manage each month?`, zh: (v) => `谢谢你直接告诉我。${v.amt} 可以分几次还，你每个月大概能还多少？`, ms: (v) => `Terima kasih kerana beritahu. ${v.amt} boleh dibayar sikit-sikit. Berapa yang anda mampu setiap bulan?` },
  wrong: { en: () => 'Let’s check it together. Which part looks wrong to you?', zh: () => '我们对一下，你看哪一项不对？', ms: () => 'Mari kita semak. Bahagian mana yang tidak betul?' },
};
export const REASONS = Object.keys(REPLIES);
export const replyFor = (reason, b, s, now, link) => {
  const r = REPLIES[reason];
  if (!link) return { then: r.then, text: (BARE[reason] || r)[b.lang](facts(b, s, now)) };
  return { then: r.then, text: r[b.lang](facts(b, s, now)) + (reason === 'paid' ? '' : `\n${link}`) };
};

/** What the other person sends back from a link that has no server behind it. */
export const answer = (type, v, d = {}) => {
  const L = v.lang, amt = money(v.amount - v.paid, v.currency), what = v.items[0].label, me = v.to;
  const plan = (d.plan || []).map((p) => `${day(p.date, L)}  ${money(p.amount, v.currency)}`).join('\n');
  return {
    en: { claim: `Hi ${v.from}, I've paid ${amt} for ${what}. ${me}`, plan: d.plan?.length > 1 ? `Hi ${v.from}, can I split ${amt} for ${what} like this?\n${plan}\n${me}` : `Hi ${v.from}, I'll pay ${amt} for ${what} on ${d.plan && day(d.plan[0].date, L)}. ${me}`, dispute: `Hi ${v.from}, something looks wrong on the bill for ${what} (${amt}): ${d.note || ''}\n${me}` },
    zh: { claim: `${v.from}你好，${what}的 ${amt} 我已经付了。${me}`, plan: d.plan?.length > 1 ? `${v.from}你好，${what}的 ${amt} 可以这样分期吗？\n${plan}\n${me}` : `${v.from}你好，${what}的 ${amt}，我 ${d.plan && day(d.plan[0].date, L)} 付。${me}`, dispute: `${v.from}你好，${what}的账单（${amt}）好像不对：${d.note || ''}\n${me}` },
    ms: { claim: `Hai ${v.from}, saya sudah bayar ${amt} untuk ${what}. ${me}`, plan: d.plan?.length > 1 ? `Hai ${v.from}, boleh saya bayar ${amt} untuk ${what} begini?\n${plan}\n${me}` : `Hai ${v.from}, saya akan bayar ${amt} untuk ${what} pada ${d.plan && day(d.plan[0].date, L)}. ${me}`, dispute: `Hai ${v.from}, ada yang tidak kena pada bil ${what} (${amt}): ${d.note || ''}\n${me}` },
  }[L][type];
};
