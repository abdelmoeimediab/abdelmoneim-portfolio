// The site's content (window.SITE) read from Supabase, the same shape content.js has always had.
// Used by build.js (Vercel builds the site from the database) and tools/pull-content.js (refresh the local copy).
//   portfolio_settings 'site'   -> every top-level key except companies, projects, circle, ui
//   portfolio_settings 'ui'     -> SITE.ui (both languages)
//   portfolio_settings 'circle' -> SITE.circle (payload.people, in order)
//   portfolio_partners          -> SITE.companies (sorted by payload.order)
//   portfolio_projects          -> SITE.projects (sorted by payload.order)
// Files of the site itself are stored as absolute URLs in the database; they become relative again here.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ORIGIN = 'https://www.abdelmoneimdiab.com/';
// Older origins the database may still hold (before the custom domain, 2026-12-10); stripped the same way.
const LEGACY_ORIGINS = ['https://abdelmoneimdiab.com/', 'https://abdelmoneim-portfolio-theta.vercel.app/', 'https://abdelmoneim-portfolio-pink.vercel.app/'];

// KEY=value lines from .env (local only, git-ignored); real environment variables win.
function loadEnv(dir) {
  const f = path.join(dir || process.cwd(), '.env');
  if (!fs.existsSync(f)) return;
  fs.readFileSync(f, 'utf8').split(/\r?\n/).forEach((line) => {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  });
}

const rel = (u) => {
  if (typeof u !== 'string') return u;
  const o = [ORIGIN].concat(LEGACY_ORIGINS).find((x) => u.startsWith(x));
  return o ? u.slice(o.length) : u;
};

async function rows(url, key, table) {
  const res = await fetch(url + '/rest/v1/' + table + '?select=id,payload', {
    headers: { apikey: key, Authorization: 'Bearer ' + key, Accept: 'application/json' }
  });
  if (!res.ok) throw new Error(table + ': HTTP ' + res.status + ' ' + (await res.text()).slice(0, 200));
  return res.json();
}

async function fetchSite(url, key) {
  const [partners, projects, settings] = await Promise.all([
    rows(url, key, 'portfolio_partners'), rows(url, key, 'portfolio_projects'), rows(url, key, 'portfolio_settings')
  ]);
  const set = {};
  settings.forEach((r) => { set[r.id] = r.payload; });
  if (!set.site || !set.ui || !set.circle) throw new Error('portfolio_settings is missing site / ui / circle');
  const byOrder = (a, b) => (a.payload.order ?? 1e9) - (b.payload.order ?? 1e9) || String(a.id).localeCompare(String(b.id));
  const strip = (p) => { const o = Object.assign({}, p); delete o.order; return o; };
  const S = Object.assign({}, set.site);
  S.companies = partners.sort(byOrder).map((r) => { const c = strip(r.payload); c.logo = rel(c.logo); if (c.logoMono) c.logoMono = rel(c.logoMono); return c; });
  S.projects = projects.sort(byOrder).map((r) => strip(r.payload));
  S.circle = (set.circle.people || []).map((p) => Object.assign({}, p, { image: rel(p.image) }));
  S.ui = set.ui;
  // AI Studio projects (dashboard section «استوديو AI»); a missing row means the page shows its in-production state
  S.studio = ((set.studio && set.studio.projects) || []).filter(function (p) { return p && p.published; }).map(function (p) {
    var o = JSON.parse(JSON.stringify(p));
    (o.storyboard || []).forEach(function (f) { f.src = rel(f.src); });
    ['before', 'after'].forEach(function (k) { if (o[k]) { o[k].src = rel(o[k].src); if (o[k].poster) o[k].poster = rel(o[k].poster); } });
    return o;
  });
  if (S.person) ['portrait', 'aboutImage'].forEach((k) => { if (S.person[k]) S.person[k] = rel(S.person[k]); });
  return S;
}

// Refuse to publish a site that is obviously broken.
function validate(S) {
  const errs = [];
  if (!S.person || !S.person.en || !S.person.ar) errs.push('person (en/ar) missing');
  if (!S.contact || !S.contact.email) errs.push('contact.email missing');
  if (!Array.isArray(S.companies) || S.companies.length === 0) errs.push('no companies');
  if (!Array.isArray(S.projects) || S.projects.length === 0) errs.push('no projects');
  if (!Array.isArray(S.categories) || S.categories.length === 0) errs.push('no categories');
  const co = new Set((S.companies || []).map((c) => c.id));
  const cats = new Set((S.categories || []).map((c) => c.id));
  const pid = new Set();
  (S.projects || []).forEach((p) => {
    if (pid.has(p.id)) errs.push('duplicate project ' + p.id);
    pid.add(p.id);
    if (p.client && !co.has(p.client)) errs.push('project ' + p.id + ': unknown client ' + p.client);
    if (!cats.has(p.category)) errs.push('project ' + p.id + ': unknown category ' + p.category);
    if (!p.en || !p.ar) errs.push('project ' + p.id + ': en/ar missing');
    // collections (COLLECTIONS in app.js): shown on their own under /work, never counted as client work
    if (p.collection && !['case-studies', 'big-projects'].includes(p.collection)) errs.push('project ' + p.id + ': unknown collection ' + p.collection);
    if (p.collection && p.client) errs.push('project ' + p.id + ': a collection piece must not belong to a client');
  });
  (S.fresh || []).forEach((f) => { if (!pid.has(f.id)) errs.push('fresh: unknown project ' + f.id); });
  (S.fresh || []).forEach((f) => { if (f.added && !/^\d{4}-\d{2}-\d{2}$/.test(f.added)) errs.push('fresh: bad date on ' + f.id); });
  (S.workLead || []).forEach((id) => { if (!pid.has(id)) errs.push('workLead: unknown project ' + id); });
  (S.projects || []).filter((p) => p.type === 'campaign').forEach((p) => {
    const c = p.campaign, all = c && Array.isArray(c.sets) ? c.sets.flatMap((s) => s.items) : [];
    if (!all.length || !c.base || !c.names) errs.push('campaign ' + p.id + ': incomplete');
    else (c.lead || []).forEach((n) => { if (!all.includes(n)) errs.push('campaign ' + p.id + ': lead poster ' + n + ' is in no set'); });
  });
  (S.featured || []).forEach((id) => { if (!pid.has(id)) errs.push('featured: unknown project ' + id); });
  (S.showcaseTabs || []).forEach((t) => { if (!['realestate', 'corporate', 'health', 'food', 'auto', 'media'].includes(t.key)) errs.push('showcaseTabs: unknown key ' + t.key); });
  (S.studio || []).forEach(function (p, i) {
    var n = 'studio[' + i + '] ' + (p.id || '');
    if (!p.id) errs.push(n + ': id missing');
    if (!p.en || !p.en.title || !p.ar || !p.ar.title) errs.push(n + ': en/ar title missing');
    if (!p.after || !/^(https:\/\/|assets\/)/.test(p.after.src || '')) errs.push(n + ': after film missing or not https');
    if (p.before && p.before.src && !/^(https:\/\/|assets\/)/.test(p.before.src)) errs.push(n + ': before is not https');
  });
  Object.keys(S.showcase || {}).forEach((k) => (S.showcase[k] || []).forEach((id) => { if (!pid.has(id)) errs.push('showcase.' + k + ': unknown project ' + id); }));
  return errs;
}

function serialize(S) {
  return '/* Generated from Supabase by tools/site-source.js. Edit the content in the admin dashboard (/admin), not here. */\n' +
    'window.SITE = ' + JSON.stringify(S, null, 1) + ';\n';
}

function readLocal(file) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx);
  return JSON.parse(JSON.stringify(ctx.window.SITE));
}

module.exports = { ORIGIN, loadEnv, fetchSite, validate, serialize, readLocal };
