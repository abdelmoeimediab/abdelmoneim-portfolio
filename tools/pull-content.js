// Copies the live content from Supabase into the repo's assets/js/content.js (the local fallback used by
// `node build.js --local`). Run it after editing in the admin dashboard if you want the repo copy to match:
//   node tools/pull-content.js
const fs = require('fs');
const path = require('path');
const src = require('./site-source');

src.loadEnv(path.join(__dirname, '..'));
(async () => {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) { console.error('Set SUPABASE_URL and SUPABASE_ANON_KEY (or a .env file).'); process.exit(1); }
  const S = await src.fetchSite(url, key);
  const errs = src.validate(S);
  if (errs.length) { console.error('Content checks failed:\n  - ' + errs.join('\n  - ')); process.exit(1); }
  fs.writeFileSync(path.join(__dirname, '../assets/js/content.js'), src.serialize(S));
  console.log('assets/js/content.js updated: ' + S.companies.length + ' companies, ' + S.projects.length + ' projects.');
})();
