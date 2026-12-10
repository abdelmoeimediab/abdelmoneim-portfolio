// Confirmation email (auto-reply) sent to a visitor after their contact-form message reached the owner.
// The underscore keeps Vercel from serving this file as its own endpoint; api/contact.js requires it.
// Plain, light, text-first HTML (no images, no gradients) so it reads as a personal note and lands in Primary.
// The visitor's message is never echoed back: the form must not become a way to send arbitrary text to anyone.
'use strict';

const SITE = 'https://www.abdelmoneimdiab.com/';
const MAIL = 'me@abdelmoneimdiab.com';
const BEHANCE = 'https://www.behance.net/bodadiab';

const C = { bg: '#E7E5DE', card: '#FFFFFF', ink: '#1C2320', ink2: '#565C57', line: '#DAD7CD', teal: '#00694F' };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// First name only, and only if it looks like a name (no links, addresses or markup).
function firstName(name) {
  const n = String(name || '').trim();
  if (!n || /https?:|www\.|@|[<>{}[\]\\/]|\.[a-z]{2,}\b/i.test(n)) return '';
  return n.split(/\s+/)[0].slice(0, 40);
}

const COPY = {
  en: {
    subject: 'Thanks for reaching out — Abdelmoneim Diab',
    preheader: 'Your message arrived. I usually reply within 24–48 hours.',
    hi: (n) => (n ? 'Hi ' + n + ',' : 'Hi there,'),
    p1: 'Thank you for getting in touch. Your inquiry has been received.',
    p2: 'I read and review every message personally, and I typically respond within 24–48 hours.',
    p3: 'If you would like to add a brief, references or files in the meantime, simply reply to this email.',
    links: 'Links',
    kSite: 'Website', kMail: 'Email', kBehance: 'Behance',
    sign: 'Abdelmoneim Ashraf Diab', role: 'Multimedia Designer',
    foot: 'You are receiving this because you sent a message through the contact form on abdelmoneimdiab.com.'
  },
  ar: {
    subject: 'شكرًا لتواصلك — عبد المنعم دياب',
    preheader: 'وصلتني رسالتك، وعادةً أردّ خلال ٢٤ إلى ٤٨ ساعة.',
    hi: (n) => (n ? 'أهلًا ' + n + '،' : 'أهلًا بك،'),
    p1: 'شكرًا لتواصلك معي، وصلتني رسالتك بنجاح.',
    p2: 'أقرأ كل رسالة وأراجعها بنفسي، وعادةً أردّ خلال ٢٤ إلى ٤٨ ساعة.',
    p3: 'إذا أردت إضافة بريف أو مراجع أو ملفات في الأثناء، يكفي أن تردّ على هذه الرسالة.',
    links: 'روابط',
    kSite: 'الموقع', kMail: 'البريد', kBehance: 'Behance',
    sign: 'عبد المنعم أشرف دياب', role: 'مصمم مالتيميديا',
    foot: 'وصلتك هذه الرسالة لأنك أرسلت رسالة من نموذج التواصل على abdelmoneimdiab.com.'
  }
};

function buildAutoReply(name, locale) {
  const ar = locale === 'ar';
  const t = ar ? COPY.ar : COPY.en;
  const n = firstName(name);
  const dir = ar ? 'rtl' : 'ltr';
  const align = ar ? 'right' : 'left';
  // Latin text: a serif headline (close to the site's Gloock) and a clean sans body. Arabic: system Arabic sans, no tracking.
  const fBody = ar ? "Tahoma, 'Segoe UI', Arial, sans-serif" : "'Helvetica Neue', Helvetica, Arial, sans-serif";
  const fHead = ar ? fBody : "Georgia, 'Times New Roman', serif";
  const ltr = (s) => (ar ? '<bdi dir="ltr">' + s + '</bdi>' : s);
  const a = (href, label) => '<a href="' + esc(href) + '" style="color:' + C.teal + ';text-decoration:none">' + ltr(esc(label)) + '</a>';
  const p = (s, extra) => '<p style="margin:0 0 16px;font-size:16px;line-height:' + (ar ? '1.9' : '1.6') + ';color:' + C.ink + ';' + (extra || '') + '">' + s + '</p>';
  const link = (k, v) => '<tr>' +
    '<td style="padding:6px 0;width:96px;font-size:13px;color:' + C.ink2 + ';vertical-align:top;text-align:' + align + '">' + k + '</td>' +
    '<td style="padding:6px 0;font-size:15px;text-align:' + align + '">' + v + '</td></tr>';

  const html = '<!doctype html>' +
    '<html lang="' + (ar ? 'ar' : 'en') + '" dir="' + dir + '"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only">' +
    '<title>' + esc(t.subject) + '</title></head>' +
    '<body style="margin:0;padding:0;background:' + C.bg + '" dir="' + dir + '">' +
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0">' + esc(t.preheader) + '</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + C.bg + '"><tr><td align="center" style="padding:32px 16px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" dir="' + dir + '" style="max-width:560px;background:' + C.card + ';font-family:' + fBody + ';text-align:' + align + '">' +
      '<tr><td style="padding:28px 36px 0;font-size:13px;color:' + C.teal + '">' + ltr('abdelmoneimdiab.com') + '</td></tr>' +
      '<tr><td style="padding:20px 36px 8px">' +
        '<h1 style="margin:0 0 20px;font-family:' + fHead + ';font-weight:' + (ar ? '700' : '400') + ';font-size:' + (ar ? '24px' : '28px') + ';line-height:1.3;color:' + C.ink + '">' + (ar ? esc(t.hi(n ? '\u0000' : '')).replace('\u0000', '<bdi>' + esc(n) + '</bdi>') : esc(t.hi(n))) + '</h1>' +
        p(esc(t.p1)) + p(esc(t.p2)) + p(esc(t.p3), 'color:' + C.ink2 + ';margin-bottom:24px') +
      '</td></tr>' +
      '<tr><td style="padding:0 36px"><div style="border-top:1px solid ' + C.line + ';line-height:0;font-size:0">&nbsp;</div></td></tr>' +
      '<tr><td style="padding:20px 36px 8px">' +
        '<p style="margin:0 0 6px;font-size:13px;color:' + C.ink2 + '">' + esc(t.links) + '</p>' +
        '<table role="presentation" cellpadding="0" cellspacing="0" dir="' + dir + '">' +
          link(esc(t.kSite), a(SITE, 'www.abdelmoneimdiab.com')) +
          link(esc(t.kMail), a('mailto:' + MAIL, MAIL)) +
          link(ar ? ltr(esc(t.kBehance)) : esc(t.kBehance), a(BEHANCE, 'behance.net/bodadiab')) +
        '</table>' +
      '</td></tr>' +
      '<tr><td style="padding:12px 36px 0"><div style="border-top:1px solid ' + C.line + ';line-height:0;font-size:0">&nbsp;</div></td></tr>' +
      '<tr><td style="padding:20px 36px 32px">' +
        '<p style="margin:0;font-size:15px;line-height:1.5;color:' + C.ink + '"><strong style="font-weight:600">' + esc(t.sign) + '</strong>' +
        '<span style="color:' + C.ink2 + '"> — ' + esc(t.role) + '</span></p>' +
      '</td></tr>' +
    '</table>' +
    '<p dir="' + dir + '" style="max-width:560px;margin:16px auto 0;font-family:' + fBody + ';font-size:12px;line-height:1.6;color:' + C.ink2 + ';text-align:' + align + '">' + (ar ? esc(t.foot).replace('abdelmoneimdiab.com', ltr('abdelmoneimdiab.com')) : esc(t.foot)) + '</p>' +
    '</td></tr></table></body></html>';

  const text = [
    t.hi(n), '',
    t.p1, '',
    t.p2, '',
    t.p3, '',
    '—', '',
    t.kSite + ': ' + SITE,
    t.kMail + ': ' + MAIL,
    t.kBehance + ': ' + BEHANCE, '',
    t.sign + ' — ' + t.role, '',
    t.foot, ''
  ].join('\n');

  return { subject: t.subject, html, text };
}

module.exports = { buildAutoReply, firstName };
