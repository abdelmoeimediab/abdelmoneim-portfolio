// Build step for Vercel: copies the static site (index.html, admin.html, assets/) to dist/ and writes its content.
// Content: with SUPABASE_URL and SUPABASE_ANON_KEY set (Vercel env vars, or a local git-ignored .env), the site's
// content (window.SITE) is read from Supabase and written to dist/assets/js/content.js. If Supabase cannot be read,
// or what it returns fails the checks in tools/site-source.js, the build stops: the live site stays as it was and is
// never replaced by an empty or broken one. `node build.js --local` builds from the repo's assets/js/content.js instead.
// The same two values go to dist/assets/js/supabase-config.js for the admin dashboard (the anon key is public by
// design; every write is checked by row-level security).
const fs = require('fs');
const path = require('path');
const src = require('./tools/site-source');

const OUT = 'dist';
const LOCAL = process.argv.includes('--local');
src.loadEnv(__dirname);
const url = (process.env.SUPABASE_URL || '').trim();
const key = (process.env.SUPABASE_ANON_KEY || '').trim();
// Microsoft Clarity project id (a public value, it is in every page that loads Clarity). The owner's project is the
// default; NEXT_PUBLIC_CLARITY_ID (or VITE_CLARITY_ID / CLARITY_ID) in Vercel overrides it, and the value "off"
// turns Clarity off.
const CLARITY_DEFAULT = 'zqxf8xgoaq';
const clarityEnv = (process.env.NEXT_PUBLIC_CLARITY_ID || process.env.VITE_CLARITY_ID || process.env.CLARITY_ID || '').trim();
const clarityId = clarityEnv.toLowerCase() === 'off' ? '' : clarityEnv || CLARITY_DEFAULT;
if (clarityId && !/^[a-z0-9]{6,20}$/i.test(clarityId)) { console.error('The Clarity id looks invalid; refusing to build.'); process.exit(1); }
// Public config for the visitor tracker (assets/js/track.js) and the admin dashboard.
const analytics = { clarityId: clarityId || null, vercel: true };

(async () => {
  if (url || key) {
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) || key.length < 20) {
      console.error('SUPABASE_URL / SUPABASE_ANON_KEY look invalid; refusing to build.');
      process.exit(1);
    }
  }
  let content = null;
  if (url && !LOCAL) {
    try {
      const S = await src.fetchSite(url, key);
      const errs = src.validate(S);
      if (errs.length) throw new Error('content checks failed:\n  - ' + errs.slice(0, 20).join('\n  - '));
      content = src.serialize(S);
      console.log('Content from Supabase: ' + S.companies.length + ' companies, ' + S.projects.length + ' projects.');
    } catch (e) {
      console.error('Could not build the content from Supabase; stopping so the live site stays as it is.\n' + e.message);
      process.exit(1);
    }
  } else {
    console.log('Content from the repo (assets/js/content.js).');
  }

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  // Cache-bust local CSS/JS so a new deployment is never served stale files.
  const v = Date.now().toString(36);
  ['index.html', 'admin.html'].forEach((f) => {
    if (!fs.existsSync(f)) return;
    let html = fs.readFileSync(f, 'utf8').replace(/(assets\/(?:css|js)\/[\w.-]+\.(?:css|js))"/g, '$1?v=' + v + '"');
    // Visitor analytics config, inline so the page needs no extra request (only when Supabase is configured).
    if (url) html = html.replace(/<!--analytics-config:[^>]*-->/, '<script>window.SUPABASE_CONFIG = ' +
      JSON.stringify({ url, anonKey: key }) + '; window.SITE_ANALYTICS = ' + JSON.stringify(analytics) + ';</script>');
    fs.writeFileSync(path.join(OUT, f), html);
    // /cv is the same app (it opens the CV page from the path) with the CV's own title, description and canonical,
    // so search engines see it as its own page. Served at /cv by cleanUrls.
    if (f === 'index.html') {
      const CV = {
        title: 'CV · Abdelmoneim Ashraf Diab | Multimedia Designer',
        desc: 'CV of Abdelmoneim Ashraf Diab (عبد المنعم أشرف دياب), Multimedia Designer in Cairo: brand identity, motion graphics, After Effects and AI video production for 20+ brands.',
        url: 'https://www.abdelmoneimdiab.com/cv'
      };
      const swaps = [
        [/<title>[^<]*<\/title>/, '<title>' + CV.title + '</title>'],
        [/(<meta name="description" content=")[^"]*"/, '$1' + CV.desc + '"'],
        [/(<link rel="canonical" href=")[^"]*"/, '$1' + CV.url + '"'],
        [/(<meta property="og:url" content=")[^"]*"/, '$1' + CV.url + '"'],
        [/(<meta property="og:title" content=")[^"]*"/, '$1' + CV.title + '"'],
        [/(<meta name="twitter:title" content=")[^"]*"/, '$1' + CV.title + '"']
      ];
      let cv = html;
      swaps.forEach(([re, to]) => { if (!re.test(cv)) { console.error('cv.html: could not set ' + re); process.exit(1); } cv = cv.replace(re, to); });
      fs.writeFileSync(path.join(OUT, 'cv.html'), cv);
    }
  });
  fs.cpSync('assets', path.join(OUT, 'assets'), { recursive: true });
  // Files served from the site root: robots.txt, sitemap.xml, and the CV PDF that /cv downloads.
  ['robots.txt', 'sitemap.xml', 'Abdelmoneim_Ashraf_Diab_CV.pdf', 'manifest.webmanifest'].forEach((f) => { if (fs.existsSync(f)) fs.copyFileSync(f, path.join(OUT, f)); });
  // Service worker: each build gets its own cache names, so a deployment drops the previous caches.
  fs.writeFileSync(path.join(OUT, 'sw.js'), fs.readFileSync('sw.js', 'utf8').replace(/__BUILD__/g, v));
  if (content) fs.writeFileSync(path.join(OUT, 'assets/js/content.js'), content);

  if (url) {
    fs.writeFileSync(path.join(OUT, 'assets/js/supabase-config.js'), 'window.SUPABASE_CONFIG = ' + JSON.stringify({ url, anonKey: key }) + ';\n' +
      'window.SITE_ANALYTICS = ' + JSON.stringify(analytics) + ';\n');
    console.log('Wrote Supabase config from environment variables.');
  } else {
    console.log('No Supabase env vars set; the admin dashboard will not be able to sign in.');
  }
  console.log(clarityId ? 'Microsoft Clarity: on (' + clarityId + ').' : 'Microsoft Clarity: off (NEXT_PUBLIC_CLARITY_ID=off).');
  console.log('Built static site into dist/.');
})();
