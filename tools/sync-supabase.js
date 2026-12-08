// Mirrors the site's content (assets/js/content.js) into Supabase, so the database always matches what the site shows.
//   node tools/sync-supabase.js            -> writes tools/out/supabase-sync.sql
// Apply the SQL with the Supabase MCP (execute_sql) or the SQL editor. It runs in one transaction:
//   - portfolio_partners: one row per company (payload = the company, plus `order` and absolute logo URLs)
//   - portfolio_projects: one row per project
//   - portfolio_settings: 'site' (everything else in SITE), 'ui' (both languages), 'circle' (Creative Circle)
//   - rows whose id is no longer on the site are deleted, so old data does not pile up.
// Run it after every content change (Phase 1 the site still reads content.js; Phase 2 will read these tables).
// WARNING (since 2026-12-08): Supabase is now the source of the content (the admin dashboard edits it and the build
// reads it). Running this pushes the repo's content.js over the database and DELETES anything added in the dashboard
// since. It refuses unless you pass --force. To bring the repo up to date instead, run tools/pull-content.js.
if (!process.argv.includes('--force')) {
  console.error('Refusing: this would overwrite the database with assets/js/content.js. Use tools/pull-content.js, or pass --force.');
  process.exit(1);
}
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ORIGIN = 'https://abdelmoneim-portfolio-theta.vercel.app/';
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/js/content.js'), 'utf8'), ctx);
const S = JSON.parse(JSON.stringify(ctx.window.SITE));

const abs = (u) => (u && !/^https?:/.test(u) ? ORIGIN + u : u);
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const j = (o) => q(JSON.stringify(o)) + '::jsonb';

const partners = S.companies.map((c, i) => Object.assign({}, c, { order: i, logo: abs(c.logo), logoMono: abs(c.logoMono) }));
const projects = S.projects.map((p, i) => Object.assign({}, p, { order: i }));
const circle = { people: S.circle.map((p) => Object.assign({}, p, { image: abs(p.image) })) };
const ui = S.ui;
const site = {};
Object.keys(S).forEach((k) => { if (!['companies', 'projects', 'circle', 'ui'].includes(k)) site[k] = S[k]; });

const upsert = (table, rows) => rows.length
  ? 'insert into public.' + table + ' (id, payload) values\n' + rows.map((r) => '  (' + q(r.id) + ', ' + j(r.payload) + ')').join(',\n') +
    '\non conflict (id) do update set payload = excluded.payload where public.' + table + '.payload is distinct from excluded.payload;\n'
  : '';
const prune = (table, ids) => 'delete from public.' + table + ' where id not in (' + ids.map(q).join(', ') + ');\n';

const sql = [
  'begin;',
  upsert('portfolio_partners', partners.map((p) => ({ id: p.id, payload: p }))),
  prune('portfolio_partners', partners.map((p) => p.id)),
  upsert('portfolio_projects', projects.map((p) => ({ id: p.id, payload: p }))),
  prune('portfolio_projects', projects.map((p) => p.id)),
  upsert('portfolio_settings', [{ id: 'site', payload: site }, { id: 'ui', payload: ui }, { id: 'circle', payload: circle }]),
  prune('portfolio_settings', ['site', 'ui', 'circle']),
  'commit;',
  ''
].join('\n');

const out = path.join(__dirname, 'out');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'supabase-sync.sql'), sql);
console.log('partners', partners.length, '| projects', projects.length, '| settings 3 | ' + (sql.length / 1024).toFixed(0) + ' KB -> tools/out/supabase-sync.sql');
