// Contact form endpoint (Vercel Function, Node runtime): POST /api/contact with JSON
// { name, email, phone (optional), service, message, website (honeypot), t (ms the form was open) }.
// { ..., locale ('en' | 'ar', the site language the form was sent in) }.
// Sends the message through Resend (https://api.resend.com/emails) to the owner, with Reply-To set to the visitor,
// so replying from Gmail goes straight to them. Only after that email is accepted, a confirmation (auto-reply) in the
// visitor's language goes to the visitor, from and reply-to me@; if it fails the form still reports success.
// RESEND_API_KEY is read here only and never reaches the browser.
'use strict';

const { buildAutoReply } = require('./_autoreply');
const AUTO_FROM = 'Abdelmoneim Diab <me@abdelmoneimdiab.com>';
const AUTO_REPLY_TO = 'me@abdelmoneimdiab.com';

const TO = ['me@abdelmoneimdiab.com'];
const FROM = 'Abdelmoneim Portfolio <noreply@abdelmoneimdiab.com>';
const SERVICES = {
  identity: 'Brand Identity',
  motion: 'Motion & Video',
  direction: 'Art Direction',
  campaign: 'Creative Campaign',
  other: 'Other'
};
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

// Best-effort limit per IP (per warm instance): 5 messages per 10 minutes.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 5;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, max) : '');

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // same-origin form posts from some browsers omit it; the other checks still apply
  try { return new URL(origin).host === req.headers.host; } catch (e) { return false; }
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'method' }); }
  if (!sameOrigin(req)) return res.status(403).json({ ok: false, error: 'origin' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== 'object') return res.status(400).json({ ok: false, error: 'invalid' });

  // Bots: a filled honeypot or a form sent faster than a person can type gets a quiet "ok" and nothing is sent.
  if (clean(body.website, 200) || (Number(body.t) > 0 && Number(body.t) < 2500)) return res.status(200).json({ ok: true });

  const name = clean(body.name, 120).replace(/\s+/g, ' ');
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 30);
  const phoneDigits = phone.replace(/\D/g, '');
  const service = SERVICES[body.service] ? body.service : '';
  const message = clean(body.message, 5000);
  const errors = {};
  if (!name) errors.name = 'required';
  if (!EMAIL_RE.test(email)) errors.email = 'invalid';
  if (phone && (!/^\+?[\d\s().-]+$/.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15)) errors.phone = 'invalid';
  if (message.length < 2) errors.message = 'required';
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, error: 'validation', fields: errors });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ ok: false, error: 'rate' });

  const key = process.env.RESEND_API_KEY;
  if (!key) { console.error('contact: RESEND_API_KEY is not set'); return res.status(500).json({ ok: false, error: 'config' }); }

  const label = service ? SERVICES[service] : 'Not specified';
  const subject = 'New inquiry from ' + name + (service ? ' · ' + label : '');
  const row = (k, v) => '<tr><td style="padding:6px 16px 6px 0;color:#565C57;font-size:13px;vertical-align:top;white-space:nowrap">' + k +
    '</td><td style="padding:6px 0;font-size:15px;color:#1C2320">' + v + '</td></tr>';
  const html = '<!doctype html><html><body style="margin:0;padding:32px;background:#E7E5DE;font-family:Arial,Helvetica,sans-serif;color:#1C2320">' +
    '<div style="max-width:600px;margin:0 auto;background:#ffffff;padding:32px">' +
    '<p style="margin:0 0 4px;font-size:13px;color:#00694F">abdelmoneimdiab.com · Contact form</p>' +
    '<h1 style="margin:0 0 24px;font-size:22px;font-weight:600">New inquiry</h1>' +
    '<table role="presentation" style="border-collapse:collapse;margin-bottom:24px">' +
    row('Name', esc(name)) +
    row('Email', '<a href="mailto:' + esc(email) + '" style="color:#00694F">' + esc(email) + '</a>') +
    row('Phone', phone ? '<a href="tel:' + esc(phone.replace(/[^\d+]/g, '')) + '" style="color:#00694F">' + esc(phone) + '</a>' : 'Not given') +
    row('Inquiry', esc(label)) +
    '</table>' +
    '<div style="border-top:1px solid #DAD7CD;padding-top:20px;font-size:15px;line-height:1.6;white-space:pre-wrap" dir="auto">' + esc(message) + '</div>' +
    '<p style="margin:28px 0 0;font-size:12px;color:#565C57">Reply to this email to answer ' + esc(name) + ' directly.</p>' +
    '</div></body></html>';
  const text = 'New inquiry (abdelmoneimdiab.com contact form)\n\n' +
    'Name: ' + name + '\nEmail: ' + email + '\nPhone: ' + (phone || 'Not given') + '\nInquiry: ' + label + '\n\nMessage:\n' + message + '\n\n' +
    'Reply to this email to answer ' + name + ' directly.\n';

  const send = (payload) => fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  // 1. The owner's notification. If this fails, the visitor sees the error state and nothing else is sent.
  try {
    const r = await send({ from: FROM, to: TO, reply_to: [email], subject, html, text });
    if (!r.ok) {
      console.error('contact: Resend answered HTTP ' + r.status + ' ' + (await r.text()).slice(0, 300));
      return res.status(502).json({ ok: false, error: 'send' });
    }
  } catch (e) {
    console.error('contact: request to Resend failed: ' + e.message);
    return res.status(502).json({ ok: false, error: 'send' });
  }

  // 2. The visitor's confirmation. Never changes the answer: the message already reached the owner.
  try {
    const locale = body.locale === 'ar' ? 'ar' : 'en';
    const auto = buildAutoReply(name, locale);
    const r = await send({ from: AUTO_FROM, to: [email], reply_to: [AUTO_REPLY_TO], subject: auto.subject, html: auto.html, text: auto.text });
    if (!r.ok) console.error('contact: auto-reply answered HTTP ' + r.status + ' ' + (await r.text()).slice(0, 300));
  } catch (e) {
    console.error('contact: auto-reply failed: ' + e.message);
  }

  return res.status(200).json({ ok: true });
};
