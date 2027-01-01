/* Abdelmoneim Diab | Visual & Motion Lab — Phase 1 front-end.
   Hash router (#/, #/work, #/work/<category>, #/experience, #/contact), EN/AR switch,
   GSAP + ScrollTrigger + SplitText motion with Lenis smooth scroll synced through gsap.ticker.
   Rule: nothing is ever hidden by CSS alone. Elements are only hidden by GSAP right before it animates them,
   and a timed safety net reveals anything that is still hidden. */
(function () {
  'use strict';

  var S = window.SITE;
  var root = document.documentElement;
  var view = document.getElementById('view');
  var header = document.getElementById('header');
  var curtain = document.getElementById('curtain');
  var curtainLabel = document.getElementById('curtainLabel');
  var viewer = document.getElementById('viewer');
  var cursor = document.getElementById('cursor');

  var G = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
  // Owner, 2026-12-23: motion is the work here, so nothing on the site is switched off by prefers-reduced-motion. The
  // pause buttons on the moving strips stay. Read the media query here again to bring the calmer version back.
  var reduce = false;
  // The stacked (phone/tablet) hero: narrow screens, and any portrait-or-square screen (Android Chrome "Desktop site"
  // at ~980px wide on a tall phone, iPad portrait). Same query as the matching block at the end of main.css.
  var STACK_MQ = window.matchMedia('(max-width: 900px), (max-aspect-ratio: 1/1)');
  var motion = !!(G && ST) && !reduce;
  if (G && ST) G.registerPlugin(ST);
  // 'drawer' = cubic-bezier(.32, .72, 0, 1), for panels and the menu (GSAP's core has no CSS beziers)
  if (G) G.registerEase('drawer', function (x) {
    if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1;
    var lo = 0, hi = 1, t = x;
    for (var i = 0; i < 24; i++) {
      t = (lo + hi) / 2;
      if (3 * (1 - t) * (1 - t) * t * .32 + t * t * t < x) lo = t; else hi = t;   // x(t), its second handle is at 0
    }
    return 3 * (1 - t) * (1 - t) * t * .72 + 3 * (1 - t) * t * t + t * t * t;
  });
  if (G && Split) G.registerPlugin(Split);

  /* Motion tokens: every tween takes its duration and easing from here (CSS mirrors them as --dur-* / --ease-*).
     fast: hovers and small state changes; short: exits and labels; base: most entrances; long: blocks and
     page moves; slow: big type and images; hero: the portrait reveal and counters only. */
  var M = {
    fast: .3, short: .5, base: .7, long: .9, slow: 1.2, hero: 1.8,
    out: 'expo.out',        // arriving
    move: 'expo.inOut',     // travelling across the screen (curtain, morphs)
    exit: 'power2.out',     // leaving (shorter than the arrival; ease-out so it answers at once)
    ui: 'power3.out',       // small UI responses
    spring: 'elastic.out(1, .4)'
  };

  // AI Studio page (owner, 2026-12-14): its nav labels live here, not in the DB ui strings, so the DB needs no change
  ['en', 'ar'].forEach(function (l) {
    var u = S.ui && S.ui[l]; if (!u) return;
    u.nav = u.nav || {}; u.navSig = u.navSig || {};
    if (!u.nav.studio) u.nav.studio = l === 'ar' ? 'الاستوديو' : 'Studio';
    if (!u.navSig.studio) u.navSig.studio = l === 'ar' ? 'الاستوديو' : 'ST{U}DIO';
  });

  // YouTube: every piece's `youtube` field becomes a bare 11-character id, whatever link was stored
  // (youtube.com/shorts/…, watch?v=…, youtu.be/…, embed/…, live/…, or the id itself). Previews and the viewer build
  // their youtube-nocookie embeds from the id; a value that is not a YouTube link is dropped (the poster stays).
  function ytId(v) {
    v = String(v || '').trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
    var m = v.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:shorts\/|embed\/|live\/|v\/|watch\?(?:.*&)?v=))([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }
  (S.projects || []).forEach(function (p) { if (p && p.youtube) { var id = ytId(p.youtube); if (id) p.youtube = id; else delete p.youtube; } });

  var lang = root.lang === 'ar' ? 'ar' : 'en';
  var current = null;          // current route { name, param }
  var busy = false;
  var cleanups = [];
  var workTriggers = [];
  var pendingMorph = null;     // { clone, rect } while a client logo flies into its company page
  var returnTo = null;         // section id to land on when returning to home
  var lenis = null;
  var booted = false;          // true after the first page has rendered (no focus jump on load)
  var fontsReady = !document.fonts || document.fonts.status === 'loaded';

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ui() { return S.ui[lang]; }
  // Typographic signature: {X} in content strings is wrapped in .sig (styled upright, same font as its word).
  function sig(s) { return esc(s).replace(/\{([^}]+)\}/g, '<em class="sig">$1</em>'); }
  var STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z"/></svg>';
  function brand(name) { return lang === 'ar' ? '<bdi dir="ltr">' + esc(name) + '</bdi>' : esc(name); }
  /* Accounts as one set of icons (owner, 2026-12-24). Brand glyphs from Simple Icons (CC0), all on the same 24px box; an account
     without a glyph here keeps its name. The word stays as the link's label and tooltip. */
  var SOCIAL_ICO = {
    behance: 'M16.969 16.927a2.561 2.561 0 0 0 1.901.677 2.501 2.501 0 0 0 1.531-.475c.362-.235.636-.584.779-.99h2.585a5.091 5.091 0 0 1-1.9 2.896 5.292 5.292 0 0 1-3.091.88 5.839 5.839 0 0 1-2.284-.433 4.871 4.871 0 0 1-1.723-1.211 5.657 5.657 0 0 1-1.08-1.874 7.057 7.057 0 0 1-.383-2.393c-.005-.8.129-1.595.396-2.349a5.313 5.313 0 0 1 5.088-3.604 4.87 4.87 0 0 1 2.376.563c.661.362 1.231.87 1.668 1.485a6.2 6.2 0 0 1 .943 2.133c.194.821.263 1.666.205 2.508h-7.699c-.063.79.184 1.574.688 2.187ZM6.947 4.084a8.065 8.065 0 0 1 1.928.198 4.29 4.29 0 0 1 1.49.638c.418.303.748.711.958 1.182.241.579.357 1.203.341 1.83a3.506 3.506 0 0 1-.506 1.961 3.726 3.726 0 0 1-1.503 1.287 3.588 3.588 0 0 1 2.027 1.437c.464.747.697 1.615.67 2.494a4.593 4.593 0 0 1-.423 2.032 3.945 3.945 0 0 1-1.163 1.413 5.114 5.114 0 0 1-1.683.807 7.135 7.135 0 0 1-1.928.259H0V4.084h6.947Zm-.235 12.9c.308.004.616-.029.916-.099a2.18 2.18 0 0 0 .766-.332c.228-.158.411-.371.534-.619.142-.317.208-.663.191-1.009a2.08 2.08 0 0 0-.642-1.715 2.618 2.618 0 0 0-1.696-.505h-3.54v4.279h3.471Zm13.635-5.967a2.13 2.13 0 0 0-1.654-.619 2.336 2.336 0 0 0-1.163.259 2.474 2.474 0 0 0-.738.62 2.359 2.359 0 0 0-.396.792c-.074.239-.12.485-.137.734h4.769a3.239 3.239 0 0 0-.679-1.785l-.002-.001Zm-13.813-.648a2.254 2.254 0 0 0 1.423-.433c.399-.355.607-.88.56-1.413a1.916 1.916 0 0 0-.178-.891 1.298 1.298 0 0 0-.495-.533 1.851 1.851 0 0 0-.711-.274 3.966 3.966 0 0 0-.835-.073H3.241v3.631h3.293v-.014ZM21.62 5.122h-5.976v1.527h5.976V5.122Z',
    linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
    instagram: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
    youtube: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
    tiktok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z'
  };
  function socialLinks(list) {
    return '<span class="soc" role="list">' + list.map(function (s) {
      var d = SOCIAL_ICO[String(s.name).toLowerCase().replace(/[^a-z]/g, '')];
      return '<a class="soc__a' + (d ? '' : ' soc__a--word') + '" role="listitem" href="' + esc(s.url) + '" target="_blank" rel="noopener me" aria-label="' + esc(s.name) + '" title="' + esc(s.name) + '">' +
        (d ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + d + '"/></svg>' : brand(s.name)) + '</a>';
    }).join('') + '</span>';
  }
  // A project's client is one of `companies` (by id); projects without one are independent work.
  function clientById(id) { return id ? companyById(id) : null; }
  function clientName(c) { if (!c) return esc(ui().independent); return lang === 'ar' ? esc(coName(c)) : esc(c.nameEn); }
  function rc(ratio) { return 'r-' + String(ratio).replace(':', 'x'); }
  function ratioHtml(r) { return '<bdi dir="ltr">' + esc(r) + '</bdi>'; }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function catById(id) { for (var i = 0; i < S.categories.length; i++) if (S.categories[i].id === id) return S.categories[i]; return null; }
  function projectsIn(id) { return S.projects.filter(function (p) { return p.category === id; }); }
  function companyById(id) { var c = S.companies || []; for (var i = 0; i < c.length; i++) if (c[i].id === id) return c[i]; return null; }
  function L(o, k) { return o[k + (lang === 'ar' ? 'Ar' : 'En')]; }   // bilingual field: L(company, 'about')
  function projectById(id) { for (var i = 0; i < S.projects.length; i++) if (S.projects[i].id === id) return S.projects[i]; return CAMP_PIECE[id] || null; }
  // campaigns (type 'campaign'): every poster is also a piece the viewer can open, "<campaign id>/<poster>"
  var CAMP_PIECE = {};
  // a poster's name: one for both languages, or { en, ar }
  function campName(p, n, l) { var x = p.campaign.names[n]; return !x ? '' : typeof x === 'string' ? x : x[l || lang] || x.en; }
  S.projects.forEach(function (p) {
    if (!p.campaign) return;
    p.campaign.sets.forEach(function (s) {
      s.items.forEach(function (n) {
        CAMP_PIECE[p.id + '/' + n] = { id: p.id + '/' + n, type: 'image', ratio: (p.campaign.ratios || {})[n] || p.ratio, client: p.client, category: p.category,
          src: p.campaign.base + n + '.webp', poster: p.campaign.base + n + '-s.webp',
          en: { title: campName(p, n, 'en'), role: p.en.role || '' }, ar: { title: campName(p, n, 'ar'), role: p.ar.role } };
      });
    });
  });
  function countLabel(n) {
    if (lang === 'ar') return n + ' ' + (n >= 3 && n <= 10 ? 'مشاريع' : 'مشروع');
    return n + (n === 1 ? ' project' : ' projects');
  }
  // Video posters are first-frame stills saved by tools/fetch-posters.js; Drive's own thumbnail is the fallback.
  function ytThumb(id) { return 'https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/hqdefault.jpg'; }
  // p.poster: a cover chosen in the admin dashboard (uploaded, or Drive's thumbnail for work added by link)
  function posterFor(p) { if (p.poster) return p.poster; if (p.youtube) return ytThumb(p.youtube); return p.drive ? 'assets/posters/' + encodeURIComponent(p.drive) + '.jpg' : p.src; }
  function driveThumb(p) { return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(p.drive) + '&sz=w540'; }

  /* ---------- collections ----------
     Work that is not client work. A project joins one with `collection: '<key>'`; it then lives only there: never in the
     client showcase, the browse grid, the clients strip or any client count. A collection shows on /work as soon as it
     holds a project, so a new kind (Big Projects) needs only its projects. */
  var COLLECTIONS = [
    { key: 'case-studies', en: ['Case Studies', 'Brands taken apart and rebuilt, page by page. Open one and the site puts on its identity.'],
      ar: ['دراسات حالة', 'براندات اتفكّت واتبنت من الأول، صفحة صفحة. افتح واحدة والموقع كله هيلبس هويتها.'] },
    { key: 'big-projects', en: ['Big Projects', 'Long jobs with many parts, told from the first brief to the last file.'],
      ar: ['مشاريع كبيرة', 'شغل طويل وفيه حاجات كتير، متحكي من أول بريف لآخر ملف.'] }
  ];
  function collOf(key) { return COLLECTIONS.filter(function (c) { return c.key === key; })[0] || null; }
  function collItems(key) { return S.projects.filter(function (p) { return p.collection === key; }); }
  function collsOn() { return COLLECTIONS.filter(function (c) { return collItems(c.key).length; }); }
  function clientWork() { return S.projects.filter(function (p) { return !p.collection; }); }

  /* ---------- router ---------- */
  function parse() {
    var h = (location.hash || '').replace(/^#\/?/, '').split('/');
    var name = h[0] || 'home';
    // the CV page has its own address, /cv (index.html is served there too, see build.js)
    // (only with no hash at all: from /cv, Home / the logo go to /cv#/ and must open Home)
    if (!location.hash && /^\/cv(\.html)?\/?$/.test(location.pathname)) name = 'cv';
    if (['home', 'work', 'studio', 'experience', 'contact', 'client', 'rig', 'identity', 'campaign', 'cv'].indexOf(name) === -1) name = 'home';
    if (name === 'client' && !(h[1] && companyById(h[1]))) name = 'home';
    if (name === 'identity' && !(h[1] && projectById(h[1]) && projectById(h[1]).identity)) name = 'home';
    if (name === 'campaign' && !(h[1] && projectById(h[1]) && projectById(h[1]).campaign)) name = 'home';
    var wtab = name === 'work' && h[1] ? (collOf(h[1]) && collItems(h[1]).length ? h[1] : WORK_TABS.indexOf(h[1]) !== -1 ? h[1] : CAT_TO_TAB[h[1]] || null) : null;
    var param = name === 'work' ? wtab : name === 'client' || name === 'identity' || name === 'campaign' ? h[1] : name === 'experience' && h[1] === 'certs' ? 'certs' : null;
    // a company page's tab is its own step in history (#/client/<id>/<tab>), so Back / the phone's swipe returns to
    // the tab before instead of leaving the company
    var tab = name === 'client' && h[2] ? decodeURIComponent(h[2]) : null;
    // the Work page can be narrowed to one company (#/work/<type>/<company>)
    var co = name === 'work' && h[2] ? decodeURIComponent(h[2]) : '';
    if (name === 'work' && h[1] === 'campaigns') returnTo = 'campaigns';   // the Work page, opened at its campaigns
    return { name: name, param: param, tab: tab, co: co };
  }

  // Position of this page in the visitor's history inside the site (0 = the first page they opened). Kept in
  // history.state so Back / Forward know it; the in-page Back links use history.back() when there is a page before.
  var navIdx = -1;
  function markHistory() {
    var st = history.state || {};
    if (typeof st.idx === 'number') { navIdx = st.idx; return; }
    navIdx = navIdx < 0 ? 0 : navIdx + 1;
    try { history.replaceState(Object.assign({}, st, { idx: navIdx }), ''); } catch (e) {}
  }
  function goBack(fallback) {
    if (navIdx > 0) history.back(); else location.hash = fallback;
  }

  function onRoute() {
    if (!viewer.hidden) closeViewer(true);
    if (menuOpen) closeMenu(true);
    markHistory();
    var r = parse();
    // while a page change is running, compare with where it is going, not with the page still on screen
    var at = busy && navTarget ? navTarget : current;
    if (at && r.name === at.name && r.param === at.param && (r.co || '') === (at.co || '')) {
      // same company, another tab: switch the tab in place (or, mid page change, open the page on that tab)
      if (r.name === 'client' && r.tab !== at.tab) {
        at.tab = r.tab;
        if (current && current.name === 'client' && current.param === r.param && current._tab) current._tab(r.tab);
      }
      if (r.name === 'work' && !busy) toCampaigns();
      return;
    }
    if (motion && current && current.name === 'rig' && rigExit && r.name !== 'rig') { rigExit = false; pendingMorph = cleanMorph(); rigMorphOut(r); return; }
    rigExit = false;
    // leaving a company page for Home (Back link or swipe): land on the clients list, where it was opened from
    if (current && current.name === 'client' && r.name === 'home') returnTo = 'clients';
    if (!busy && current && r.name === 'work' && current.name === 'work') { current = r; updateWork(true); toCampaigns(); return; }
    if (preOn) preCancel();
    if (motion && r.name === 'work' && !(current && current.name === 'work')) { pendingMorph = cleanMorph(); if (busy) stopNav(); workPreload(r); return; }
    if (!current || !motion) { pendingMorph = cleanMorph(); show(r); enter(r); return; }
    if (r.name === 'client' && pendingMorph && !busy) { morphToCompany(r); return; }
    if (r.name === 'rig' && rigFrom && !busy && buddy) { morphToRig(r); return; }
    rigFrom = null;
    pendingMorph = cleanMorph();
    transition(r);
  }

  // already on Work: glide to the campaigns
  function toCampaigns() {
    var el = returnTo === 'campaigns' && $('#campaigns', view); returnTo = null;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -header.offsetHeight - 8, duration: M.hero, force: true }); else el.scrollIntoView();
  }

  // How deep a page sits: the curtain rises going deeper and drops going back.
  function depth(r) { return r ? ({ home: 0, work: 1, studio: 1, experience: 1, contact: 1, rig: 1, cv: 1, client: 2, identity: 3, campaign: 3 })[r.name] + (r.param ? .5 : 0) : 0; }
  function navLabel(r) { return r.name === 'cv' ? CV_NAV[lang === 'ar' ? 'ar' : 'en'].bar : r.name === 'identity' || r.name === 'campaign' ? projectById(r.param)[lang].title : r.name === 'client' ? coName(companyById(r.param)) : r.name === 'home' ? ui().nav.home : ui().nav[r.name]; }

  /* One page change at a time. A second click while the curtain is still closing only changes where it is going
     (the curtain shows the newest page); a click after the new page is already shown starts a fresh change from
     wherever the curtain is. The old page can never come back over the newer one. */
  var navTl = null, navTarget = null, navShown = false, morphFly = null;
  function stopNav() {
    var resume = !!navTl && !navTl._morph;
    if (navTl) { if (navTl._morph) G.set([view, '#foot'], { autoAlpha: 1 }); navTl.kill(); navTl = null; }
    if (rigFly) { rigFly.remove(); rigFly = null; rigMorphing = false; G.killTweensOf(buddy.bot); G.set(buddy.bot, { clearProps: 'all' }); buddy.quiet(false); }
    if (morphFly) { morphFly.kill(); morphFly = null; G.set([view, '#foot'], { autoAlpha: 1 }); pendingMorph = cleanMorph(); }
    busy = false;
    return resume;
  }
  function transition(r) {
    navTarget = r;
    if (busy && navTl && !navTl._morph && !navShown) { curtainLabel.textContent = navLabel(r); return; }
    var midway = busy ? stopNav() : false;
    busy = true; navShown = false;
    curtainLabel.textContent = navLabel(r);
    // into a brand page the curtain already wears the brand; out of it, it is the portfolio's own green again
    var th = r.name === 'identity' ? projectById(r.param).identity.theme : null;
    if (!midway) { curtain.style.background = th ? th.curtain || th.soft : root.classList.contains('is-brand') ? '#00AA83' : ''; curtain.style.color = th ? th.ink : root.classList.contains('is-brand') ? '#0B1311' : ''; }
    var dir = depth(r) >= depth(current) ? 1 : -1;
    var tl = G.timeline({ onComplete: function () { busy = false; navTl = null; curtain.style.background = curtain.style.color = ''; } });
    if (!midway) tl.set(curtain, { y: 0, yPercent: 100 * dir });
    // Quick curtain (about 0.7 s in all, was about 1.5 s): the owner found the slide too long (2026-12-10).
    tl.fromTo(curtainLabel, { yPercent: 40 * dir, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .25, ease: M.out }, .08)
      .to(curtain, { yPercent: 0, duration: .32, ease: 'power3.inOut' }, 0)
      .add(function () { navShown = true; show(navTarget); })
      .to(curtainLabel, { yPercent: -30 * dir, autoAlpha: 0, duration: .18, ease: M.exit })
      .to(curtain, { yPercent: -100 * dir, duration: .38, ease: 'power3.inOut' }, '<')
      .add(function () { enter(navTarget); }, '<.1');
    navTl = tl;
  }

  function show(r) {
    runCleanups();
    current = r;
    document.documentElement.classList.toggle('route-cv', r.name === 'cv');
    setBrand(r.name === 'identity' ? projectById(r.param) : null);
    // the CV keeps its own address (/cv); every other page lives on / with a hash
    try {
      var onCvPath = /^\/cv(\.html)?\/?$/.test(location.pathname);
      if (r.name === 'cv' && !onCvPath) history.replaceState(history.state, '', '/cv');
      else if (r.name !== 'cv' && onCvPath) history.replaceState(history.state, '', '/' + (location.hash || '#/'));
    } catch (e) {}
    var html = r.name === 'cv' ? cvView() : r.name === 'work' ? workView() : r.name === 'studio' ? studioView() : r.name === 'experience' ? experienceView() : r.name === 'contact' ? contactView() : r.name === 'rig' ? rigView()
      : r.name === 'client' ? companyView(companyById(r.param)) : r.name === 'identity' ? identityView(projectById(r.param)) : r.name === 'campaign' ? campaignView(projectById(r.param)) : homeView();
    view.innerHTML = html;
    window.scrollTo(0, 0);
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    // #/experience/certs opens the Experience page at the certifications.
    if (r.name === 'experience' && r.param === 'certs') returnTo = 'certs';
    // Coming back from a company page: land on the clients list, not the top.
    if ((r.name === 'home' || r.name === 'experience' || r.name === 'work') && returnTo) {
      var anchor = $('#' + returnTo);
      returnTo = null;
      if (anchor) {
        var jump = function () {
          var y = anchor.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 24;
          window.scrollTo(0, y);
          if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); }
        };
        jump();
        // layout settles once fonts and the entrance splits are in: land on the anchor again
        if (document.fonts) document.fonts.ready.then(function () { setTimeout(jump, 60); });
        setTimeout(jump, 700);
      }
    }
    setBars(false);
    setNav();
    setHeaderTone(0);
    bindView();
    placeBuddy(r);
    var t = ui();
    var page = r.name === 'cv' ? CV_NAV[lang === 'ar' ? 'ar' : 'en'].bar : r.name === 'identity' || r.name === 'campaign' ? projectById(r.param)[lang].title : r.name === 'client' ? coName(companyById(r.param)) : r.name === 'home' ? '' : t.nav[r.name];
    document.title = page ? page + ' | ' + t.title : t.title;
    if (booted) view.focus({ preventScroll: true });
  }

  /* ---------- views ---------- */
  var PORTRAIT = 'assets/portrait/portrait.webp';
  function portraitSrc() { return (S.person && S.person.portrait) || PORTRAIT; }
  // a separate About photo only when one is set and differs from the portrait
  function aboutSrc() { var a = S.person && S.person.aboutImage; return a && a !== portraitSrc() ? a : null; }
  // the closing word of the tagline ("impact." / «أثر.») carries the gold accent
  function taglineHtml(s) { return esc(s).replace(/(impact|أثر)([.!]?)\s*$/i, '<span class="hero__accent">$1$2</span>'); }
  function homeView() {
    var p = S.person[lang], t = ui(), c = S.contact;
    var info = S.info.map(function (row) {
      var d = row[lang], v;
      if (row.type === 'count') {
        // counts that follow the content: every company, or the ones the owner works with now
        var n = row.from === 'clients' ? (S.companies || []).length
          : row.from === 'current' ? (S.currentClients || []).filter(companyById).length
          : row.from === 'projects' ? S.projects.length
          : row.since ? Math.max(1, new Date().getFullYear() - row.since) : row.value;   // years since a start year grow by themselves
        v = '<span class="info__num"><bdi dir="ltr" data-count="' + n + '" data-suffix="' + esc(row.suffix) + '">' + n + esc(row.suffix) + '</bdi></span>' + (d.v ? ' ' + esc(d.v) : '');
      } else if (row.type === 'clock') {
        v = esc(d.v) + ' <bdi dir="ltr" class="info__clock js-clock">--:--</bdi>';
      } else if (row.type === 'certs') {
        // owner copy (may contain <bdi>) + a link to the full list on the Experience page
        v = d.v + ' <a class="u info__link" href="#/experience/certs">' + esc(t.viewAll) + '</a>';
      } else v = esc(d.v);
      return '<div class="info__row" data-reveal><dt>' + esc(d.k) + '</dt><dd>' + v + '</dd></div>';
    }).join('');
    var nameWords = p.heroNameSig.split(' ').map(function (w) { return '<span class="hero__word"><span data-split>' + sig(w) + '</span></span>'; }).join(' ');
    // The portrait and the About photo can be replaced from the admin dashboard (S.person.portrait / aboutImage);
    // the built-in portrait keeps its smaller phone version.
    var pic = portraitSrc(), own = aboutSrc();
    var portrait = '<img src="' + esc(pic) + '"' + (pic === PORTRAIT ? ' srcset="assets/portrait/portrait-640.webp 640w, assets/portrait/portrait.webp 925w" sizes="(max-width: 900px) 90vw, 46vw" width="925" height="1351"' : '') + ' alt="' + esc(p.portraitAlt) + '" decoding="async">';
    var aboutPic = own ? '<img src="' + esc(own) + '" alt="" loading="lazy" decoding="async">' : portrait.replace('alt="' + esc(p.portraitAlt) + '"', 'alt="" loading="lazy"');
    return '' +
      '<div class="home" id="home">' +
        '<section class="hero" id="hero">' +
          '<div class="hero__labels" data-rise><span>' + esc(t.hello) + '</span>' + STAR + '<span>' + esc(t.edition) + '</span></div>' +
          '<h1 class="hero__name" id="heroName" aria-label="' + esc(p.heroName) + '">' + nameWords + '</h1>' +
          '<div class="hero__copy">' +
            '<p class="hero__tagline" data-lines>' + taglineHtml(p.tagline) + '</p>' +
            '<p class="hero__title" data-rise>' + esc(p.title) + '</p>' +
            '<div class="hero__actions" data-rise>' +
              '<a class="btn btn--ink" href="#/work" data-magnetic><span class="btn__glyph" aria-hidden="true"></span>' + esc(t.seeWork) + '</a>' +
              '<div class="hero__more"><a class="u link-quiet hero__avail" href="#/contact">' + esc(t.available) + '</a>' + cvLink('u link-quiet') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="hero__figure" id="heroSlot">' +
            '<div id="afterEffectsHeroVideoSlot" hidden></div>' +
            '<div class="hero__img" id="heroImg">' + portrait + '</div>' +
          '</div>' +
        '</section>' +
        '<section class="about" id="about" aria-labelledby="aboutTitle">' +
          '<div class="about__grid">' +
            '<div class="about__media">' +
              '<div class="about__plate" id="aboutPlate"><div class="about__img' + (own ? ' about__img--own' : '') + '" id="aboutSlot">' + aboutPic + '</div></div>' +
            '</div>' +
            '<div class="about__body">' +
              '<h2 class="about__title" id="aboutTitle" data-reveal>' + esc(t.aboutTitle) + '</h2>' +
              '<div class="about__copy">' + p.about.map(function (x, i) { return i === 0 ? '<p class="about__lead" data-fill>' + x + '</p>' : '<p data-reveal>' + x + '</p>'; }).join('') + '</div>' +
              '<dl class="info">' + info + '</dl>' +
            '</div>' +
          '</div>' +
        '</section>' +
        kitSection() +
        freshSection() +
        clientsShowcase() +
        circleStrip() +
      '</div>';
  }

  /* Toolkit: two compact buttons (software, AI tools). Pressing one opens an orbit: the tools' icon tiles spin out
     around a hub and settle in a circle with their names; the hub shows what the pointed-at tool is for. Pressing
     again spins them back in. Tiles are flat two-letter marks in the site colours, not brand logos. */
  function kitSection() {
    var t = ui(), T = S.tools;
    if (!T) return '';
    var sets = [['apps', t.toolsApps, T.apps], ['ai', t.toolsAi, T.ai]];
    var btn = function (x) {
      return '<button class="kit__btn" type="button" data-kit="' + x[0] + '" aria-expanded="false" aria-controls="kitStage">' +
          '<span class="kit__stack" aria-hidden="true">' + x[2].slice(0, 3).map(function (it) { return '<span class="kit__mini">' + esc(it.mark) + '</span>'; }).join('') + '</span>' +
          '<span class="kit__btn-label">' + esc(x[1]) + '</span><span class="kit__btn-count">' + x[2].length + '</span>' +
          '<span class="kit__btn-plus" aria-hidden="true"></span>' +
        '</button>';
    };
    var orbit = function (x) {
      return '<div class="kit__orbit" data-orbit="' + x[0] + '" hidden>' +
          '<div class="kit__hub"><span class="kit__hub-k">' + esc(x[1]) + '</span><span class="kit__hub-v" aria-live="polite">' + esc(t.kitHint) + '</span></div>' +
          '<ul class="kit__nodes" aria-label="' + esc(x[1]) + '">' + x[2].map(function (it) {
            return '<li class="kit__node" tabindex="0" data-use="' + esc(it.use[lang]) + '" aria-label="' + esc(it.name + ': ' + it.use[lang]) + '"><span class="kit__tile kit__tile--' + x[0] + '" aria-hidden="true">' + esc(it.mark) + '</span><span class="kit__nm" dir="ltr">' + esc(it.name) + '</span></li>';
          }).join('') + '</ul>' +
        '</div>';
    };
    return '' +
      '<section class="kit" id="kit" aria-labelledby="kitTitle">' +
        '<div class="kit__head">' +
          '<h2 class="kit__title" id="kitTitle" data-reveal>' + esc(t.kitTitle) + '</h2>' +
          '<p class="kit__lead" data-reveal>' + t.kitLead + '</p>' +
        '</div>' +
        '<div class="kit__dock" data-reveal>' + sets.map(btn).join('') + '</div>' +
        '<div class="kit__stage" id="kitStage">' + sets.map(orbit).join('') + '</div>' +
      '</section>';
  }

  function bindKit() {
    var stage = $('#kitStage', view);
    if (!stage) return;
    // want: the set the last click asked for (null = closed); cur: the set on stage; st: how far it is open (0..1) and
    // which way it turns. Every click retargets from where things are now, so no click is ever dropped.
    var btns = $$('.kit__btn', view), orbits = $$('.kit__orbit', stage), want = null, cur = null, tl = null, st = { f: 0, spin: -150 }, SWAP = .24;
    var R = function () { var w = stage.clientWidth; return Math.max(112, Math.min(250, w * .36)); };
    var place = function (orb, f, spin) {
      // f: 0 (gathered in the hub) .. 1 (on the circle); spin turns the whole ring as it opens
      var nodes = $$('.kit__node', orb), n = nodes.length, r = R() * f;
      nodes.forEach(function (el, i) {
        var a = (-90 + i * 360 / n + spin * (1 - f)) * Math.PI / 180;
        el.style.transform = 'translate(-50%, -50%) translate(' + (Math.cos(a) * r).toFixed(1) + 'px,' + (Math.sin(a) * r).toFixed(1) + 'px) scale(' + (.35 + .65 * f).toFixed(3) + ')';
        el.style.opacity = Math.min(1, f * 1.6).toFixed(3);
      });
    };
    var size = function (orb) { stage.style.height = (R() * 2 + 150) + 'px'; place(orb, 1, 0); };
    var orbOf = function (key) { return $('[data-orbit="' + key + '"]', stage); };
    var settled = function () { tl = null; if (ST) ST.refresh(); };
    var draw = function () { if (cur) place(orbOf(cur), st.f, st.spin); };
    var expand = function () {
      var orb = orbOf(want), hub = $('.kit__hub', orb), h = R() * 2 + 150, fresh = cur !== want;
      cur = want; orb.hidden = false;
      if (!motion) { stage.style.height = h + 'px'; st.f = 1; draw(); settled(); return; }
      if (fresh) { st.f = 0; st.spin = -150; draw(); G.set(hub, { scale: .6, autoAlpha: 0 }); }
      tl = G.timeline({ onComplete: settled })
        .add(clearOthers(orb), 0)
        .to(orb, { opacity: 1, duration: SWAP, ease: M.ui }, 0)
        .to(stage, { height: h, duration: M.base, ease: M.out }, 0)
        .to(hub, { scale: 1, autoAlpha: 1, duration: M.short, ease: M.out }, .05)
        .to(st, { f: 1, duration: M.long, ease: 'back.out(1.25)', onUpdate: draw }, .1);
      // bring the whole circle into view while it opens
      var r = stage.getBoundingClientRect(), vh = window.innerHeight;
      if (r.top + h > vh - 16) {
        var y = window.scrollY + r.top + h / 2 - vh / 2 + 30;
        if (lenis) lenis.scrollTo(y, { duration: M.long }); else window.scrollTo({ top: y, behavior: 'smooth' });
      }
    };
    // Software <-> AI: a crossfade in place, not a close and an open. Each ring fades from the opacity it has now, so
    // quick clicks back and forth turn it round without a jump or a gap.
    var swap = function () {
      var next = orbOf(want), h = R() * 2 + 150;
      if (next.hidden) { next.hidden = false; if (motion) G.set(next, { opacity: 0 }); }
      cur = want; st.f = 1; st.spin = 0; draw();
      if (!motion) { orbits.forEach(function (o) { o.hidden = o !== next; }); stage.style.height = h + 'px'; settled(); return; }
      G.set($('.kit__hub', next), { scale: 1, autoAlpha: 1 });
      tl = G.timeline({ onComplete: settled })
        .add(clearOthers(next), 0)
        .to(next, { opacity: 1, duration: SWAP, ease: M.ui }, 0)
        .to(stage, { height: h, duration: SWAP, ease: M.ui }, 0);
    };
    // a ring still fading out when a new click arrives finishes leaving alongside whatever comes next
    var clearOthers = function (keep) {
      var t = G.timeline();
      orbits.forEach(function (o) {
        if (o !== keep && !o.hidden) t.to(o, { opacity: 0, duration: SWAP, ease: M.ui, onComplete: function () { o.hidden = true; G.set(o, { clearProps: 'opacity' }); } }, 0);
      });
      return t;
    };
    var collapse = function () {
      var orb = orbOf(cur);
      var gone = function () { orb.hidden = true; if (motion) G.set(orb, { clearProps: 'opacity' }); cur = null; settled(); };
      if (!motion) { stage.style.height = '0px'; gone(); return; }
      if (Math.abs(1 - st.f) < .002) st.spin = 150;   // fully open: it closes onwards; midway it turns back the way it came
      tl = G.timeline({ onComplete: gone })
        .add(clearOthers(orb), 0)
        .to(st, { f: 0, duration: M.base, ease: M.exit, onUpdate: draw }, 0)
        .to($('.kit__hub', orb), { scale: .6, autoAlpha: 0, duration: M.fast, ease: M.exit }, .1)
        .to(stage, { height: 0, duration: M.base, ease: M.exit }, .2);
    };
    var ask = function (key) {
      want = key;
      btns.forEach(function (b) { var on = b.getAttribute('data-kit') === key; b.setAttribute('aria-expanded', String(on)); b.classList.toggle('is-on', on); });
      if (tl) { tl.kill(); tl = null; }
      if (cur && want && cur !== want) swap(); else if (want) expand(); else if (cur) collapse();
    };
    btns.forEach(function (b) {
      b.addEventListener('click', function () { var key = b.getAttribute('data-kit'); ask(want === key ? null : key); });
    });
    // the hub says what the tool under the pointer (or keyboard focus) is for
    $$('.kit__orbit', stage).forEach(function (orb) {
      var v = $('.kit__hub-v', orb), hint = v.textContent;
      $$('.kit__node', orb).forEach(function (el) {
        var on = function () { v.textContent = el.getAttribute('data-use'); el.classList.add('is-hot'); };
        var off = function () { v.textContent = hint; el.classList.remove('is-hot'); };
        el.addEventListener('pointerenter', on); el.addEventListener('focus', on);
        el.addEventListener('pointerleave', off); el.addEventListener('blur', off);
        el.addEventListener('click', on);
      });
    });
    var onResize = function () { if (cur && !tl) size(orbOf(cur)); };
    var onKey = function (e) {
      if (e.key === 'Escape' && want && viewer.hidden && !menuOpen) ask(null);
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('keydown', onKey);
    cleanups.push(function () {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('keydown', onKey);
      if (tl) tl.kill();
    });
  }


  // Fresh off the timeline: the newest pieces in a horizontal, draggable strip.
  /* Fresh tabs: the strip mixes kinds of work, so a small row of tabs above it says what is in it and filters it.
     A tab shows only when the strip holds that kind. */
  var FRESH_KINDS = { reels: 'video', cinematics: 'video', motion: 'video', ai: 'video', identity: 'identity', social: 'design', gif: 'design', cover: 'design', print: 'design' };
  function freshKind(p) { return FRESH_KINDS[p.category] || 'design'; }
  /* Owner, 2026-12-28: a piece stays in Fresh for exactly 30 days from the day it was added (fresh[].added), then leaves
     by itself, with nothing to publish. Nothing new for 30 days = no Fresh section at all. It stays in Work and on its
     client's page. An entry without a date stays (the dashboard always writes one). */
  var FRESH_DAYS = 30;
  function isFresh(f) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f.added || ''); if (!m) return true;
    return Date.now() < Date.UTC(+m[1], +m[2] - 1, +m[3] + FRESH_DAYS) - 2 * 36e5;   // midnight in Cairo
  }
  function freshSection() {
    var t = ui();
    var list = (S.fresh || []).filter(isFresh).map(function (f) { var p = projectById(f.id); return p ? { p: p, f: f } : null; }).filter(Boolean);
    if (!list.length) return '';
    var count = {};
    list.forEach(function (o) { var k = freshKind(o.p); count[k] = (count[k] || 0) + 1; });
    var kinds = ['identity', 'video', 'design'].filter(function (k) { return count[k]; });
    var tabs = kinds.length > 1 ? '<div class="fresh__tabs" role="group" aria-label="' + esc(t.freshTitle.replace(/[{}]/g, '')) + '" data-reveal>' +
      [['all', list.length]].concat(kinds.map(function (k) { return [k, count[k]]; })).map(function (k, i) {
        return '<button type="button" data-fresh-kind="' + k[0] + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + esc(t.freshKinds[k[0]]) + '<sup>' + k[1] + '</sup></button>';
      }).join('') + '</div>' : '';
    var cards = list.map(function (o, i) {
      var p = o.p, isVideo = p.type === 'video' || p.type === 'carousel';
      return '<button type="button" class="fresh__card" data-project="' + esc(p.id) + '" data-kind="' + freshKind(p) + '" data-cursor="' + esc(isVideo ? t.play : t.view) + '">' +
          '<span class="fresh__media ' + rc(p.ratio) + '"><img src="' + esc(posterFor(p)) + '" alt="" loading="lazy" decoding="async" draggable="false">' +
          (isVideo ? '<span class="item__play" aria-hidden="true"></span>' : '') + '</span>' +
          '<span class="fresh__meta">' + (i < 3 ? '<span class="fresh__tag">' + esc(t.freshNew) + '</span>' : '') + '<span class="fresh__date">' + esc(o.f.date[lang]) + '</span></span>' +
          '<span class="fresh__name">' + esc(p[lang].title) + '</span>' +
          '<span class="fresh__client">' + clientName(clientById(p.client)) + (p.campaign ? ', ' + campCount(p) : '') + '</span>' +
        '</button>';
    }).join('');
    return '' +
      '<section class="fresh" id="fresh" aria-labelledby="freshTitle">' +
        '<div class="fresh__head">' +
          '<h2 class="fresh__title" id="freshTitle" data-reveal>' + sig(t.freshTitle) + '</h2>' +
          '<p class="fresh__intro" data-reveal>' + esc(t.freshIntro) + '</p>' +
          '<div class="fresh__nav" data-reveal>' +
            '<button type="button" class="fresh__step fresh__step--prev" data-step="-1" aria-label="' + esc(t.prev) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>' +
            '<button type="button" class="fresh__step" data-step="1" aria-label="' + esc(t.next) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>' +
          '</div>' +
        '</div>' + tabs +
        '<div class="fresh__track" id="freshTrack" data-lenis-prevent-touch>' + cards + '</div>' +
        '<div class="fresh__bar" aria-hidden="true"><i id="freshBar"></i></div>' +
      '</section>';
  }

  /* ---------- the rig ---------- */
  function rigView() {
    var t = ui();
    var rows = (S.rig || []).map(function (r, i) {
      var d = r[lang];
      return '<li><button type="button" class="rig__part" data-part="' + esc(r.part) + '" aria-pressed="false">' +
          '<span class="rig__no"><bdi dir="ltr">' + String(i + 1).padStart(2, '0') + '</bdi></span>' +
          '<span class="rig__k">' + esc(d.k) + '</span>' +
          '<span class="rig__v" dir="ltr">' + esc(d.v) + '</span>' +
          '<span class="rig__d">' + esc(d.d) + '</span>' +
        '</button></li>';
    }).join('');
    return '' +
      '<section class="rig">' +
        '<div class="rig-top">' +
          '<h1 class="rig-giant" aria-label="' + esc(t.nav.rig) + '"><span class="hero__word"><span data-split>' + sig(t.rigGiant) + '</span></span></h1>' +
          '<p class="page-intro" data-rise>' + esc(t.rigIntro) + '</p>' +
        '</div>' +
        '<div class="rig__stage">' +
          '<div class="rig__view" id="rigView" data-rise>' +
            '<p class="rig__hint" id="rigHint">' + esc(t.rigHint) + '</p>' +
            '<p class="rig__tip" id="rigTip" hidden></p>' +
            '<button type="button" class="rig__whole" id="rigWhole" hidden>' + esc(t.rigWhole) + '</button>' +
          '</div>' +
          '<div class="rig__host" id="rigHost"></div>' +
          '<ol class="rig__list" id="rigList">' + rows + '</ol>' +
        '</div>' +
        '<div class="rig__uses">' +
          '<h2 class="rig__uses-title" data-reveal>' + esc(t.rigUse) + '</h2>' +
          '<ul>' + t.rigUses.map(function (u) { return '<li data-reveal>' + u + '</li>'; }).join('') + '</ul>' +
        '</div>' +
      '</section>';
  }

  // rig-3d.js is fetched only when the rig page opens (with the same cache-busting version as this file).
  var VER = (document.currentScript && (document.currentScript.src.split('?v=')[1] || '')) || '';
  var rigReady = null;
  function loadRig() {
    if (window.RigScene) return Promise.resolve(window.RigScene);
    if (rigReady) return rigReady;
    rigReady = new Promise(function (res, rej) {
      var sc = document.createElement('script');
      sc.src = 'assets/js/rig-3d.js' + (VER ? '?v=' + VER : '');
      sc.onload = function () { if (window.RigScene) res(window.RigScene); else { rigReady = null; rej(); } };
      sc.onerror = function () { rigReady = null; rej(); };
      document.head.appendChild(sc);
    });
    return rigReady;
  }

  function bindRig() {
    var stage = $('#rigView'), list = $('#rigList'), tip = $('#rigTip'), whole = $('#rigWhole'), hint = $('#rigHint');
    if (!stage) return;
    var btns = $$('.rig__part', list), scene = null, dead = false, open = null;
    var byPart = function (id) { for (var i = 0; i < S.rig.length; i++) if (S.rig[i].part === id) return S.rig[i][lang]; return null; };
    var mark = function (id) {
      open = id;
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-part') === id)); });
      whole.hidden = !id;
      stage.classList.toggle('is-open', !!id);
    };
    var select = function (id) {
      if (id === open) id = null;
      mark(id);
      if (scene) scene.focus(id);
      if (id) {
        var b = $('.rig__part[data-part="' + id + '"]', list);
        // on phones the list sits under the 3D view: bring the chosen row into sight
        if (b && window.innerWidth <= 900) b.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      }
    };
    btns.forEach(function (b) {
      var id = b.getAttribute('data-part');
      b.addEventListener('click', function () { select(id); });
      b.addEventListener('pointerenter', function () { if (scene) scene.hover(id); });
      b.addEventListener('pointerleave', function () { if (scene) scene.hover(open); });
      b.addEventListener('focus', function () { if (scene) scene.hover(id); });
    });
    whole.addEventListener('click', function () { select(null); });

    var cs = getComputedStyle(root), v = function (n) { return cs.getPropertyValue(n).trim(); };
    var dark = root.getAttribute('data-theme') === 'dark';
    var colors = dark
      ? { shell: '#1A2420', inner: '#26322D', board: '#0F1714', part: '#3A4742', metal: '#566660', accent: v('--teal-ink') || '#3FD9B0', dark: true }
      : { shell: '#DAD7CD', inner: '#CBC7BA', board: '#1C2320', part: '#565C57', metal: '#8E928A', accent: v('--teal') || '#00AA83', dark: false };
    var flat = function () { stage.classList.add('is-flat'); hint.textContent = ui().rigFallback; };
    loadRig().then(function (RigScene) {
      if (dead) throw 0;
      return RigScene.mount(stage, {
      reduce: reduce, colors: colors,
      onHover: function (id, x, y) {
        if (!id) { tip.hidden = true; return; }
        var d = byPart(id), r = stage.getBoundingClientRect();
        tip.innerHTML = '<b>' + esc(d.k) + '</b><span dir="ltr">' + esc(d.v) + '</span>';
        tip.hidden = false;
        tip.style.transform = 'translate(' + Math.round(x - r.left + 16) + 'px,' + Math.round(y - r.top + 16) + 'px)';
      },
      onSelect: function (id) { tip.hidden = true; select(id); }
      });
    }).then(function (s) {
      if (dead || current.name !== 'rig') { s.destroy(); return; }
      scene = s;
      stage.classList.add('is-ready');
    }).catch(function () { if (!dead) flat(); });
    cleanups.push(function () { dead = true; if (scene) scene.destroy(); scene = null; });
  }

  // Fresh strip: drag with the mouse, step with the arrows, a thin bar shows how far along it is.
  function bindFresh() {
    var track = $('#freshTrack'), bar = $('#freshBar');
    if (!track) return;
    var sign = root.dir === 'rtl' ? -1 : 1;
    var update = function () {
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 0 ? Math.abs(track.scrollLeft) / max : 1;
      if (bar) bar.style.transform = 'scaleX(' + Math.max(.08, p).toFixed(3) + ')';
    };
    track.addEventListener('scroll', update, { passive: true });
    update();
    var step = function () { var c = $('.fresh__card', track); return c ? c.offsetWidth + 24 : 320; };
    $$('[data-step]', $('#fresh')).forEach(function (b) {
      b.addEventListener('click', function () { track.scrollBy({ left: sign * +b.getAttribute('data-step') * step(), behavior: reduce ? 'auto' : 'smooth' }); });
    });
    // mouse drag (touch scrolls natively)
    var down = null, moved = false;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = { x: e.clientX, s: track.scrollLeft }; moved = false;
    });
    var onMove = function (e) {
      if (!down) return;
      var dx = e.clientX - down.x;
      if (Math.abs(dx) > 5) { moved = true; track.classList.add('is-drag'); }
      if (moved) track.scrollLeft = down.s - dx;
    };
    var onUp = function () { down = null; track.classList.remove('is-drag'); };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    $$('[data-fresh-kind]', $('#fresh')).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-fresh-kind');
        $$('[data-fresh-kind]', $('#fresh')).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        var shown = $$('.fresh__card', track).filter(function (c) { var on = k === 'all' || c.getAttribute('data-kind') === k; c.hidden = !on; return on; });
        track.scrollLeft = 0; update();
        if (motion && shown.length) G.fromTo(shown, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: M.base, ease: M.out, stagger: .05, clearProps: 'transform,opacity,visibility' });
        bindPreviews(track);
      });
    });
    $$('.fresh__card', track).forEach(function (el) {
      el.addEventListener('click', function () { openViewer(el.getAttribute('data-project'), el); });
      // a missing local poster falls back to Drive's own thumbnail
      var img = $('img', el), p = projectById(el.getAttribute('data-project'));
      img.addEventListener('error', function onErr() {
        if (p && p.drive && img.src.indexOf('drive.google.com') === -1) { img.src = driveThumb(p); return; }
        img.removeEventListener('error', onErr);
      });
    });
    $$('[data-jump]', view).forEach(function (b) {
      b.addEventListener('click', function () {
        var target = $('#' + b.getAttribute('data-jump'));
        if (!target) return;
        if (lenis) lenis.scrollTo(target, { offset: -header.offsetHeight - 32, duration: M.hero, force: true });
        else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    cleanups.push(function () { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); });
  }

  // Fresh cards: each card's frame opens upward as the strip arrives, the image settles from a slight zoom.
  function freshMotion() {
    var cards = $$('.fresh__card', view);
    if (!cards.length) return;
    var medias = cards.map(function (c) { return $('.fresh__media', c); });
    var texts = cards.map(function (c) { return [$('.fresh__meta', c), $('.fresh__name', c), $('.fresh__client', c)]; }).flat().filter(Boolean);
    G.set(medias, wwFrom('media')); G.set(texts, wwFrom('parent'));
    var st = ST.create({ trigger: '#freshTrack', start: 'top 85%', once: true, onEnter: function () {
      G.to(medias, wwTo('media'));
      G.to(texts, wwTo('parent', { stagger: .028, delay: .2 }));
    } });
    cleanups.push(function () { st.kill(); });
  }

  // Company names: plain text for labels, and the wordmark shown when there is no logo yet.
  function coName(c) {
    if (lang === 'ar') return c.nameAr.replace(/<[^>]+>/g, '').replace(/\s*\(.*\)\s*$/, '');
    return c.nameEn;
  }
  // The company mark: in the strip, the one-colour logo with its full-colour version stacked for hover;
  // on the company page, the full-colour logo. Without a logo, the name set as a wordmark.
  function companyMark(c, cls, strip) {
    var inner;
    // In the strip the logos wait in data-src until the strip comes near the screen (bindLogoLoad), so they do not
    // weigh on the first load of Home.
    if (c.logo && strip) inner = '<img class="logo-mono" data-src="' + esc(c.logoMono || c.logo) + '" alt="' + esc(coName(c)) + '" decoding="async"><img class="logo-color" data-src="' + esc(c.logo) + '" alt="" aria-hidden="true" decoding="async">';
    // company page: the colour artwork on light; on dark the one-colour logo turned light (inverting the colour
    // artwork would give false brand colours)
    else if (c.logo && c.logoMono) inner = '<img class="mark-color" src="' + esc(c.logo) + '" alt="' + esc(coName(c)) + '"><img class="mark-mono" src="' + esc(c.logoMono) + '" alt="' + esc(coName(c)) + '">';
    else if (c.logo) inner = '<img src="' + esc(c.logo) + '" alt="' + esc(coName(c)) + '">';
    else if (strip && c.short) inner = brand(c.short);   // long names use their short form in the strip only
    else inner = lang === 'ar' ? esc(coName(c)) : esc(c.nameEn);
    return '<span class="' + cls + (c.logo ? ' has-logo' : '') + (c.tall ? ' is-tall' : '') + '" data-mark="' + esc(c.id) + '">' + inner + '</span>';
  }
  // Clients: an auto-scrolling strip of logos (wordmarks until the logos arrive), each one opens its company page.
  /* Pause buttons for the strips and the Work showcase (WCAG 2.2.2), same icon and words as the Contact rows and the
     footer. The choice is kept while the visitor moves around the site. */
  var motionOff = { ring: false, clients: false, circle: false, work: false };
  function pauseBtn(key) {
    var off = motionOff[key], T = FOOT_T[lang];
    return '<button type="button" class="mpause" data-mpause="' + key + '" aria-pressed="' + off + '" aria-label="' + esc(off ? T.play : T.pause) + '"><i aria-hidden="true"></i></button>';
  }
  function bindPause(key, onChange) {
    var b = $('[data-mpause="' + key + '"]', view); if (!b) return;
    b.addEventListener('click', function () {
      var off = motionOff[key] = !motionOff[key];
      b.setAttribute('aria-pressed', String(off));
      b.setAttribute('aria-label', FOOT_T[lang][off ? 'play' : 'pause']);
      onChange(off);
    });
  }
  // keyboard focus inside el (a mouse click leaves focus behind too, and that must not stop anything)
  function keyFocusIn(el) {
    var a = document.activeElement;
    try { return !!(a && el && el.contains(a) && a.matches(':focus-visible')); } catch (e) { return false; }
  }
  function groupOf(id) { var g = S.groups || []; for (var i = 0; i < g.length; i++) if (g[i].members.indexOf(id) !== -1) return g[i]; return null; }
  var CLIENTS_T = { en: 'Brands I have worked with. Open one to see what I made for it.', ar: 'براندات اشتغلت معاها. افتح أي واحد وشوف عملت له إيه.' };
  function clientsShowcase() {
    var t = ui();
    var chip = function (c, copy, extra) {
      var ind = L(c, 'industry');
      return '<button type="button" class="co-chip" data-company="' + esc(c.id) + '" data-cursor="' + esc(t.open) + '" aria-label="' + esc(coName(c)) + '"' + (copy ? ' tabindex="-1"' : '') + (extra || '') + '>' +
          companyMark(c, 'co-chip__mark', true) +
          '<span class="co-chip__ind' + (ind ? '' : ' is-pending') + '">' + esc(ind || t.pending) + '</span>' +
        '</button>';
    };
    // the strip: one entry per company, except group members, which stand behind their parent
    var items = function (copy) {
      return (S.companies || []).map(function (c) {
        var g = groupOf(c.id);
        if (g && g.parent !== c.id) return '';
        if (g) {
          return '<li><button type="button" class="co-chip co-chip--group" data-group="' + esc(g.id) + '" data-cursor="' + esc(t.groupOpen) + '" aria-expanded="false" aria-controls="coGroup"' + (copy ? ' tabindex="-1"' : '') + '>' +
              companyMark(c, 'co-chip__mark', true) +
              '<span class="co-chip__ind"><b class="co-chip__count"><bdi dir="ltr">' + g.members.length + '</bdi> ' + esc(t.groupCount) + '</b><i class="co-chip__plus" aria-hidden="true"></i></span>' +
            '</button></li>';
        }
        return '<li>' + chip(c, copy) + '</li>';
      }).join('');
    };
    var panels = (S.groups || []).map(function (g) {
      var parent = companyById(g.parent);
      return '<div class="co-group" id="coGroup" data-panel="' + esc(g.id) + '" hidden>' +
          '<div class="co-group__head">' +
            '<p class="co-group__title">' + clientName(parent) + ' <span><bdi dir="ltr">' + g.members.length + '</bdi> ' + esc(t.groupCount) + '</span></p>' +
            '<button type="button" class="co-group__close" data-group-close>' + esc(t.groupClose) + '</button>' +
          '</div>' +
          '<ul class="co-group__grid">' + g.members.map(companyById).filter(Boolean).map(function (c) { return '<li>' + chip(c, false) + '</li>'; }).join('') + '</ul>' +
        '</div>';
    }).join('');
    return '' +
      '<section class="clients-show" id="clients" aria-labelledby="clientsTitle">' +
        '<div class="clients-row">' +
          '<div class="clients-show__head">' +
            '<h2 class="clients-show__title" id="clientsTitle" data-reveal>' + esc(t.clientsTitle) + '</h2>' +
            '<p class="clients-show__intro" data-reveal>' + esc(CLIENTS_T[lang]) + '</p>' +
            pauseBtn('clients') +
          '</div>' +
          '<div class="co-strip" id="coStrip"><ul class="co-track">' + items(false) + '</ul><ul class="co-track" aria-hidden="true">' + items(true) + '</ul></div>' +
        '</div>' +
        panels +
      '</section>';
  }

  // Strip logos load together once the clients section is within a screen or so of the viewport.
  function bindLogoLoad() {
    var sec = $('#clients', view);
    if (!sec) return;
    var load = function () { $$('img[data-src]', sec).forEach(function (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); }); };
    if (!('IntersectionObserver' in window)) { load(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '1200px 0px' });
    io.observe(sec);
    cleanups.push(function () { io.disconnect(); });
  }

  // A group in the clients strip unfolds its companies in a panel under the strip.
  function bindGroups() {
    var panel = $('#coGroup');
    if (!panel) return;
    var chips = $$('.co-chip--group', view), grid = $('.co-group__grid', panel);
    var open = false, lis = $$('li', grid), OPEN = .38, CLOSE = .3;
    var set = function (on) {
      if (on === open) return;
      open = on;
      if (motion) G.killTweensOf([panel].concat(lis));   // a click midway turns the panel round from where it is
      chips.forEach(function (c) { c.setAttribute('aria-expanded', String(on)); });
      if (on) {
        var fresh = panel.hidden;
        panel.hidden = false;
        if (motion) {
          if (fresh) { G.set(panel, { height: 0 }); G.set(lis, { y: 16, autoAlpha: 0 }); }
          G.to(panel, { height: 'auto', duration: OPEN, ease: 'drawer', clearProps: 'height' });
          G.to(lis, { y: 0, autoAlpha: 1, duration: .25, ease: M.ui, stagger: .02, delay: .03, clearProps: 'all' });
        }
        // bring the panel into view if it opened below the fold
        var r = panel.getBoundingClientRect();
        if (r.top > window.innerHeight * .7) {
          var y = window.scrollY + r.top - window.innerHeight * .35;
          if (lenis) lenis.scrollTo(y, { duration: M.base }); else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
        }
      } else if (motion) {
        G.to(panel, { height: 0, duration: CLOSE, ease: 'drawer', onComplete: function () { panel.hidden = true; G.set(panel, { clearProps: 'height' }); if (ST) ST.refresh(); } });
      } else panel.hidden = true;
      if (ST) setTimeout(function () { ST.refresh(); if (lenis) lenis.resize(); }, (OPEN + .1) * 1000);
    };
    chips.forEach(function (c) { c.addEventListener('click', function () { set(!open); }); });
    $('[data-group-close]', panel).addEventListener('click', function () { set(false); chips[0].focus({ preventScroll: true }); });
    var onKey = function (e) { if (e.key === 'Escape' && open && viewer.hidden && !menuOpen) set(false); };
    document.addEventListener('keydown', onKey);
    cleanups.push(function () { document.removeEventListener('keydown', onKey); });
  }

  // Creative Circle: an auto-scrolling strip of collaborators (display only).
  function circleStrip() {
    var t = ui();
    var people = (S.circle || []).map(function (p, i) {
      var name = lang === 'ar' ? p.nameAr : p.nameEn, role = lang === 'ar' ? p.roleAr : p.roleEn;
      return '<li class="peer" data-peer="' + i + '">' +
          '<span class="peer__av"><span class="peer__photo" data-peer-photo="' + i + '"></span></span>' +
          '<span class="peer__name">' + esc(name) + '</span><span class="peer__role">' + (lang === 'ar' ? role : esc(role)) + '</span>' +
        '</li>';
    }).join('');
    return '' +
      '<section class="circle" id="circle" aria-labelledby="circleTitle">' +
        '<div class="circle__head"><h2 class="circle__title" id="circleTitle" data-reveal>' + sig(t.circleTitle) + '</h2>' + pauseBtn('circle') + '</div>' +
        '<div class="circle__strip" id="circleStrip"><ul class="circle__track">' + people + '</ul><ul class="circle__track" aria-hidden="true">' + people + '</ul></div>' +
      '</section>';
  }

  /* ---------- company page ---------- */
  /* ---------- identity case study (#/identity/<project id>) ----------
     One template for every visual identity: the page takes the brand's own colours and fonts from
     p.identity.theme and draws p.identity.chapters in order (story, statement, traits, logo, versions, colours,
     type, photos, divider, instagram, grid, gallery, close). Logos are inlined SVG (fill becomes currentColor), so
     the logo chapter can draw them and the versions chapter can recolour them with the brand's exact codes. */
  function idT(o) { return !o ? '' : lang === 'ar' ? (o.ar || '') : esc(o.en || ''); }       // owner copy, AR may hold <bdi>
  function idBrand(s) { return '<span lang="en" dir="ltr">' + esc(s) + '</span>'; }        // brand copy stays in its language
  // What a brand's page needs beyond its chapters. DÉA (2026-12-24): its two studio product photos (white ground, laid on the
  // brand's own grounds with multiply, as its guide says) and which product each product colour belongs to.
  var IDN_LOOK = {
    'dea-identity': { card: 'assets/identity/dea/card.webp', hero: 'assets/identity/dea/pack-creme.webp', divider: 'assets/identity/dea/pack-serum.webp',
      products: { '#FAACCD': ['assets/identity/dea/pack-creme.webp', 'soft'], '#6EA99E': ['assets/identity/dea/pack-serum.webp', 'calm'] } }
  };
  // the accent of the É as a flat shape (the polygon of mark_charcoal.svg)
  function idAccent(cls) { return '<i class="idn-accent ' + cls + '" aria-hidden="true"></i>'; }
  function idImg(src, cls, alt) { return '<img class="' + (cls || '') + '" src="' + esc(src) + '" alt="' + esc(alt || '') + '" loading="lazy" decoding="async">'; }
  function identityView(p) {
    var I = p.identity, th = I.theme, t = ui(), look = IDN_LOOK[p.id] || {};
    // the brand: a client, or (a collection's project) the name written in the project itself
    var c = companyById(p.client) || { id: '', nameEn: I.brand.en, nameAr: I.brand.ar }, home = brandHome(p);
    var homeName = p.client ? coName(c) : collOf(p.collection)[lang][0];
    var tone = function (k) { return th[k] || k; };
    var vars = '--i-bg:' + th.bg + ';--i-ink:' + th.ink + ';--i-soft:' + th.soft + ';--i-calm:' + th.calm +
      ';--i-head:\'' + th.head + '\', Georgia, serif;--i-text:\'' + th.text + '\', \'Schibsted Grotesk\', sans-serif;' +
      (th.headAr ? '--i-head-ar:\'' + th.headAr + '\', \'Alexandria\', sans-serif;--i-text-ar:\'' + th.textAr + '\', \'Alexandria\', sans-serif;' : '') +
      Object.keys(th.extra || {}).map(function (k) { return '--i-' + k + ':' + th.extra[k] + ';'; }).join('');
    // an identity with its own page code (assets/js/<engine>.js, e.g. Al-Qiyada) builds the whole article itself
    if (I.engine && window[I.engine]) return window[I.engine].html(p, lang, vars, '<a class="q-back" href="' + esc(home) + '">' + esc(brandBack(p)) + '</a>');
    var html = '<article class="idn' + (I.cover ? ' idn--x' : ' idn--s') + '" style="' + esc(vars) + '" data-idn>' + (I.cover ? IDN_X.cover(I.cover, p, I) :
      '<header class="idn-hero' + (look.hero ? ' has-pack' : '') + '">' +
        '<h1 class="sr-only">' + esc(p[lang].title) + '</h1>' +
        (look.hero ? '<div class="idn-hero__stage" aria-hidden="true">' + idAccent('idn-accent--hero') + '<img class="idn-pack" src="' + esc(look.hero) + '" alt="" decoding="async"></div>' : '') +
        '<div class="idn-hero__top" data-ir><span>' + esc(p[lang].title) + '</span>' +
          '<span>' + esc(t.idnKind) + ' · ' + esc(I.year) + '</span></div>' +
        '<div class="idn-hero__logo" data-svg="' + esc(I.logo) + '" role="img" aria-label="' + esc(c.nameEn) + '"></div>' +
        '<div class="idn-hero__foot">' +
          '<p class="idn-hero__intro" data-ir>' + idT(I.intro) + '</p>' +
          '<ul class="idn-scope" data-ir>' + (I.scope[lang] || I.scope.en).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
      '</header>');
    I.chapters.forEach(function (ch) {
      if (IDN_X[ch.type]) { html += IDN_X[ch.type](ch, p, I); return; }
      // chapter labels (01 The name) stay in the content but are not drawn: the title says it
      var head = function () { return (ch.title ? '<h2 class="idn-title" data-ir>' + idT(ch.title) + '</h2>' : ''); };
      var text = ch.text ? '<p class="idn-text" data-ir>' + idT(ch.text) + '</p>' : '';
      if (ch.type === 'story') {
        var side = ch.images
          ? '<div class="idn-photos idn-photos--' + ch.images.length + '">' + ch.images.map(function (s) { return '<figure class="idn-fig" data-iclip>' + idImg(s) + '</figure>'; }).join('') +
            (ch.note ? '<p class="idn-note">' + idT(ch.note) + '</p>' : '') + '</div>'
          : '<div class="idn-field" style="background:' + tone(ch.accent) + '" data-iclip><span class="idn-mark" data-svg="' + esc(I.mark) + '" data-mark></span></div>';
        html += '<section class="idn-sec idn-story idn-story--' + (ch.images ? ch.images.length : 'mark') + '"><div class="idn-story__copy">' + head() + text +
          (ch.quote ? '<p class="idn-quote" data-ir>' + idBrand(ch.quote) + '</p>' : '') + '</div>' + side + '</section>';
      } else if (ch.type === 'statement') {
        html += '<section class="idn-sec idn-statement">' +
          '<blockquote class="idn-statement__q" data-ir>' + idBrand(ch.quote) + '</blockquote>' +
          '<span class="idn-mark idn-mark--soft" data-svg="' + esc(I.mark) + '" data-mark></span>' + text + '</section>';
      } else if (ch.type === 'traits') {
        html += '<section class="idn-sec idn-traits"><div class="idn-traits__head">' + head() + text + '</div>' +
          '<div class="idn-table" role="table"><div class="idn-row idn-row--head" role="row"><span role="columnheader">' + idT(ch.is) + '</span><span role="columnheader">' + idT(ch.isnt) + '</span></div>' +
          ch.rows.map(function (r) { return '<div class="idn-row" role="row" data-ir><span role="cell">' + idBrand(r[0]) + '</span><span role="cell"><s>' + idBrand(r[1]) + '</s></span></div>'; }).join('') + '</div></section>';
      } else if (ch.type === 'logo') {
        html += '<section class="idn-sec idn-logo"><div class="idn-logo__copy">' + head() + text + '</div>' +
          '<div class="idn-logo__stage"><div class="idn-build" data-svg="' + esc(I.wordmark) + '" data-build role="img" aria-label="' + esc(c.nameEn) + '"></div></div>' +
          '<ul class="idn-rules">' + ch.rules.map(function (r) { var v = r[lang] || r.en; return '<li data-ir><b>' + esc(v[0]) + '</b><span>' + esc(v[1]).replace(/[X½] ÷ [\d.]+/g, '<bdi dir="ltr">$&</bdi>') + '</span></li>'; }).join('') + '</ul></section>';
      } else if (ch.type === 'versions') {
        html += '<section class="idn-sec idn-versions">' + head() + '<div class="idn-tiles">' + ch.items.map(function (v) {
          return '<figure class="idn-tile" data-iclip><div style="background:' + tone(v.bg) + ';color:' + tone(v.ink) + '"><span class="idn-tile__logo" data-svg="' + esc(I.logo) + '"></span></div>' +
            '<figcaption>' + esc(lang === 'ar' ? v.ar : v.en) + '</figcaption></figure>';
        }).join('') + '</div>' + text + '</section>';
      } else if (ch.type === 'colours') {
        html += '<section class="idn-sec idn-colours">' + head() + '<p class="idn-hint" data-ir>' + idT(ch.copy) + '</p>' +
          '<div class="idn-chips">' + ch.items.map(function (k) {
            var rgb = k.hex.match(/\w\w/g).map(function (h) { return parseInt(h, 16); }).join(' ');
            var dark = k.hex.match(/\w\w/g).reduce(function (a, h, i) { return a + parseInt(h, 16) * [.299, .587, .114][i]; }, 0) < 90;
            return '<button type="button" class="idn-chip' + (dark ? ' is-dark' : '') + '" style="background:' + k.hex + ';flex-grow:' + k.share + '" data-hex="' + k.hex + '" data-chip>' +
              '<span class="idn-chip__share">' + k.share + '%</span><span class="idn-chip__name">' + esc(k.name) + '</span>' +
              '<span class="idn-chip__hex" dir="ltr" data-hexout>' + k.hex + '</span><span class="idn-chip__rgb" dir="ltr">RGB ' + rgb + '</span>' +
              '<span class="idn-chip__role">' + esc(lang === 'ar' ? k.ar : k.en) + '</span></button>';
          }).join('') + '</div>' +
          (!ch.product ? '' : '<p class="idn-sub" data-ir>' + idT(ch.productLabel) + '</p><div class="idn-prod">' + ch.product.map(function (k) {
            var pk = (look.products || {})[k.hex];
            return '<button type="button" class="idn-swatch' + (pk ? ' has-pack' : '') + '" data-hex="' + k.hex + '" data-chip>' + (pk ? '<span class="idn-swatch__pic" style="background:' + tone(pk[1]) + '">' + idImg(pk[0], 'idn-pack', k.en) + '</span>' : '') + '<i style="background:' + k.hex + '"></i><span class="idn-swatch__t">' + esc(k.name) +
              '<small dir="ltr" data-hexout>' + k.hex + '</small><small>' + idBrand(k.en) + '</small></span></button>';
          }).join('') + '</div>') + '</section>';
      } else if (ch.type === 'type') {
        html += '<section class="idn-sec idn-type">' + head() + '<div class="idn-faces">' + ch.fonts.map(function (f) {
          return '<div class="idn-face" data-ir><span class="idn-face__aa idn-f-' + f.font + '" lang="en">Aa</span><b class="idn-face__name">' + esc(f.name) + '</b>' +
            '<span class="idn-face__role">' + idT(f.role) + '</span><p>' + idT(f.text) + '</p></div>';
        }).join('') + '</div><ul class="idn-scale">' + ch.scale.map(function (s) {
          return '<li data-ir><span class="idn-scale__k">' + esc(s[0]) + '</span><span class="idn-scale__v idn-f-' + s[1] + '" lang="en" dir="ltr">' + esc(s[2]) + '</span></li>';
        }).join('') + '</ul>' + (function (A) {
          if (!A) return '';
          // Arabic block: the same cards and size rows as the English above, laid out right to left
          return '<div class="idn-ar" dir="rtl"><p class="idn-sub" data-ir>' + idT(A.label) + '</p><div class="idn-faces">' + A.faces.map(function (f) {
            return '<div class="idn-face" data-ir><span class="idn-face__glyph">' + idImg(f.img, '', 'أبجد · ' + f.name) + '</span><b class="idn-face__name" dir="ltr">' + esc(f.name) + '</b>' +
              '<span class="idn-face__role">' + idT(f.role) + '</span><p>' + idT(f.text) + '</p></div>';
          }).join('') + '</div><ul class="idn-scale idn-scale--ar">' + A.scale.map(function (s) {
            return '<li data-ir><span class="idn-scale__k" dir="ltr">' + esc(s[0]) + '</span><span class="idn-scale__v">' + idImg(s[1], 'idn-arline idn-arline--' + s[2], s[0]) + '</span></li>';
          }).join('') + '</ul><p class="idn-text idn-ar__note" data-ir>' + idT(A.note) + '</p></div>';
        })(ch.arabic) + '</section>';
      } else if (ch.type === 'photos') {
        html += '<section class="idn-sec idn-photosec">' + head() +
          '<div class="idn-do"><p class="idn-tag"><b>' + idT(ch.doLabel) + '</b>' + idT(ch.doText) + '</p><div class="idn-do__grid">' +
            ch.do.map(function (s) { return '<figure class="idn-fig" data-iclip>' + idImg(s) + '</figure>'; }).join('') + '</div></div>' +
          '<div class="idn-avoid"><p class="idn-tag idn-tag--x"><b>' + idT(ch.avoidLabel) + '</b>' + idT(ch.avoidText) + '</p><div class="idn-avoid__grid">' +
            ch.avoid.map(function (s) { return '<figure class="idn-fig" data-iclip>' + idImg(s) + '</figure>'; }).join('') + '</div></div></section>';
      } else if (ch.type === 'divider') {
        html += '<section class="idn-sec idn-divider"><h2 class="idn-divider__t" data-ir>' + idT(ch.title) + '</h2>' +
          (look.divider ? '<img class="idn-pack idn-divider__pack" src="' + esc(look.divider) + '" alt="" loading="lazy" decoding="async" data-iclip>' : '<span class="idn-mark" data-svg="' + esc(I.mark) + '" data-mark></span>') + '</section>';
      } else if (ch.type === 'instagram') {
        html += '<section class="idn-sec idn-insta"><div>' + head() + text + '</div>' +
          '<div class="idn-profile" data-iclip lang="en" dir="ltr"><div class="idn-profile__top">' + idImg(ch.avatar, 'idn-profile__avatar') +
            '<div><b>' + esc(ch.handle) + '</b>' + ch.bio.map(function (l, i) { return '<span' + (i ? '' : ' class="is-name"') + '>' + esc(l) + '</span>'; }).join('') + '</div></div>' +
            '<ul class="idn-profile__hl">' + ch.highlights.map(function (h) { return '<li>' + idImg(h[1]) + '<span>' + esc(h[0]) + '</span></li>'; }).join('') + '</ul></div></section>';
      } else if (ch.type === 'grid') {
        html += '<section class="idn-sec idn-gridsec"><div class="idn-gridsec__copy">' + head() + text + '</div><div class="idn-pairs">' + ch.pairs.map(function (pr) {
          return '<div class="idn-compare" style="--x:50%" data-compare data-iclip>' + idImg(pr[1]) + '<div class="idn-compare__top">' + idImg(pr[0]) + '</div>' +
            '<span class="idn-compare__line" aria-hidden="true"></span><input type="range" min="0" max="100" value="50" aria-label="' + esc(t.idnCompare) + '"></div>';
        }).join('') + '</div></section>';
      } else if (ch.type === 'gallery') {
        html += '<section class="idn-sec idn-gallery">' + head() + text + '<div class="idn-gallery__row">' +
          ch.images.map(function (s) { return '<figure class="idn-fig' + (/1080x1920/.test(s) ? ' is-tall' : '') + '" data-iclip>' + idImg(s) + '</figure>'; }).join('') + '</div></section>';
      } else if (ch.type === 'close') {
        html += '<footer class="idn-sec idn-close"><div class="idn-close__logo" data-svg="' + esc(I.logo) + '" data-ir></div>' +
          '<p class="idn-quote" data-ir>' + idBrand(ch.quote) + '</p><p class="idn-credit" data-ir>' + idT(ch.credit) + '</p>' +
          '<a class="idn-back idn-back--end" href="' + esc(home) + '" data-link>' + (lang === 'ar' ? '→ ' : '← ') + esc(homeName) + '</a></footer>';
      }
    });
    return html + '</article>';
  }

  /* ---------- boards on phones (owner's permanent rule B, 2026-12-23) ----------
     Up to 900px a brand guideline is not reflowed: it is laid out once at BOARD px, like a presentation, and the whole
     thing is scaled to the screen, so every phone shows the same boards in the same proportions. Pinch-zoom is the
     browser's own (the viewport tag never limits it). The scale is one number, --bz, used by .idn in main.css. */
  // A guideline built from the base chapters (.idn--s, DÉA) is composed as upright boards 720px wide, so its running text
  // reads at 14 to 16px on a phone; the fuller set (.idn--x, Farha) keeps its 960px landscape boards.
  var BOARD = 960, BOARD_S = 720, BOARD_MQ = window.matchMedia('(max-width: 900px)');
  function fitBoards(art) {
    var base = art.classList.contains('idn--s') ? BOARD_S : BOARD;
    var fit = function () {
      if (BOARD_MQ.matches) art.style.setProperty('--bz', (document.documentElement.clientWidth / base).toFixed(5)); else art.style.removeProperty('--bz');
      if (ST) ST.refresh();
    };
    fit();
    window.addEventListener('resize', fit);
    cleanups.push(function () { window.removeEventListener('resize', fit); });
  }

  /* ---------- more chapters for a full identity (first used by Farha) ----------
     cover, split, voice, steps, lockup, faces, cast, wink, patterns, wide, trio, menu, posts, film, deck, thanks.
     Same rules as the chapters above: copy comes from the project, colours from its theme (--i-*), no labels above titles. */
  function xHead(ch) { return '<h2 class="idn-title" data-ir>' + idT(ch.title) + '</h2>' + (ch.text ? '<p class="idn-text" data-ir>' + idT(ch.text) + '</p>' : ''); }
  function xBg(ch) { return ch.bg ? ' style="background:var(--i-' + ch.bg + ')"' : ''; }
  var X_T = {
    en: { replay: 'Play again', wink: 'Tap her for a wink', prev: 'Previous board', next: 'Next board', board: 'Board', zoom: 'Pinch to zoom in on any board' },
    ar: { replay: 'شغّله تاني', wink: 'دوس عليها تغمزلك', prev: 'اللوحة اللي قبلها', next: 'اللوحة اللي بعدها', board: 'لوحة', zoom: 'قرّب بصوابعك على أي لوحة' }
  };
  var IDN_X = {
    cover: function (ch, p, I) {
      return '<header class="fx-cover"><div class="fx-cover__seven" data-svg="' + esc(ch.seven) + '" aria-hidden="true"></div>' +
        '<div class="fx-cover__copy"><h1 class="fx-cover__t"><span class="sr-only">' + esc(p[lang].title) + '. </span>' + idT(ch.title) + '</h1>' +
          '<p class="fx-cover__k">' + idT(ch.kind) + '</p><p class="fx-cover__s">' + idT(ch.scope) + '</p>' +
          '<p class="fx-cover__z">' + esc(X_T[lang].zoom) + '</p></div>' +
        '<div class="fx-cover__logo" data-svg="' + esc(I.logo) + '" data-lockup role="img" aria-label="' + esc(I.brand[lang]) + '"></div>' +
        '<div class="fx-wave" aria-hidden="true"><i style="background-image:url(' + esc(ch.wave) + ')"></i></div></header>';
    },
    split: function (ch) {
      return '<section class="idn-sec fx-split"><div class="fx-split__copy">' + xHead(ch) + (ch.big ? '<p class="fx-big" lang="ar" dir="rtl" data-ir>' + esc(ch.big) + '</p>' : '') +
        (ch.more ? '<p class="idn-text" data-ir>' + idT(ch.more) + '</p>' : '') + '</div><div class="fx-split__pic"' + xBg(ch) + ' data-iclip>' + idImg(ch.image, '', '') + '</div></section>';
    },
    voice: function (ch) {
      return '<section class="fx-voice">' + ch.items.map(function (v) {
        return '<div class="fx-voice__c" style="background:var(--i-' + v.bg + ')"><h2 data-ir>' + idT(v.name) + '</h2><p data-ir>' + idT(v.text) + '</p><p class="fx-voice__say" lang="ar" dir="rtl" data-ir>' + esc(v.say) + '</p></div>';
      }).join('') + '</section>';
    },
    steps: function (ch, p, I) {
      return '<section class="idn-sec fx-steps">' + xHead(ch) + '<ol class="fx-steps__row">' + ch.items.map(function (s, i) {
        return '<li data-ir><div class="fx-steps__pic' + (s.logo ? ' is-logo' : '') + '">' + (s.logo ? '<div data-svg="' + esc(I.logo) + '"></div>' : idImg(s.image, '', '')) + '</div><b>' + idT(s.name) + '</b><span>' + idT(s.text) + '</span></li>';
      }).join('') + '</ol></section>';
    },
    lockup: function (ch, p, I) {
      return '<section class="idn-sec fx-lock" data-lock data-on="' + esc(ch.grounds[0].key) + '"><div class="fx-lock__copy">' + xHead(ch) +
          '<ul class="fx-lock__facts">' + ch.facts.map(function (f) { return '<li data-ir><b dir="ltr">' + esc(f[0]) + '</b><span>' + idT(f[1]) + '</span></li>'; }).join('') + '</ul></div>' +
        '<div class="fx-lock__stage"><div class="fx-lock__logo" data-svg="' + esc(I.logo) + '"></div><svg class="fx-lock__lines" viewBox="1000 364 1251 1333" aria-hidden="true">' +
          '<circle cx="1634.8" cy="1017.2" r="493.8"/><circle cx="1634.8" cy="1017.2" r="544.8" stroke-dasharray="14 12"/><path d="M1634.8 364V1697M1000 1017.2H2251" stroke-dasharray="14 12"/><path d="M1130 1360V1598M1112 1360H1148M1112 1598H1148"/><text x="1090" y="1500" text-anchor="end">X</text></svg></div>' +
        '<div class="fx-lock__bar" role="group" aria-label="' + esc(idT(ch.pick)) + '">' + ch.grounds.map(function (g, i) {
          return '<button type="button" data-ground="' + esc(g.key) + '" aria-pressed="' + (i === 0) + '"><i style="background:var(--i-' + g.key + ')"></i>' + idT(g.name) + '</button>';
        }).join('') + '<button type="button" data-lines aria-pressed="false">' + idT(ch.lines) + '</button></div></section>';
    },
    faces: function (ch) {
      return '<section class="fx-faces">' + ch.items.map(function (f) {
        var ar = f.lang === 'ar';
        return '<div class="fx-face" style="background:var(--i-' + f.bg + ')" lang="' + f.lang + '" dir="' + (ar ? 'rtl' : 'ltr') + '"><h2 style="font-family:\'' + esc(f.font) + '\'" data-ir>' + esc(f.name) + '</h2>' +
          '<p class="fx-face__role" lang="' + lang + '" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '" data-ir>' + idT(f.role) + '</p>' +
          '<p class="fx-face__abc" style="font-family:\'' + esc(f.font) + '\'" data-ir>' + esc(f.abc) + '</p>' +
          '<p class="fx-face__try" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="' + esc(f.name) + '" style="font-family:\'' + esc(f.font) + '\'">' + esc(f.sample) + '</p></div>';
      }).join('') + '</section>';
    },
    cast: function (ch) {
      return '<section class="idn-sec fx-cast"' + xBg(ch) + '><div>' + xHead(ch) + '</div><ul>' + ch.items.map(function (c) {
        return '<li data-ir>' + idImg(c.image, '', '') + '<b>' + idT(c.name) + '</b></li>';
      }).join('') + '</ul></section>';
    },
    wink: function (ch) {
      return '<section class="idn-sec fx-wink"' + xBg(ch) + '><div>' + xHead(ch) + '</div><button type="button" class="fx-wink__b" data-wink aria-label="' + esc(X_T[lang].wink) + '">' +
        ch.frames.map(function (f, i) { return '<img src="' + esc(f) + '" alt="" decoding="async"' + (i ? '' : ' class="is-on"') + '>'; }).join('') + '<span>' + esc(X_T[lang].wink) + '</span></button></section>';
    },
    patterns: function (ch) {
      var row = function (i) { return ch.icons.map(function (u, k) { return '<i data-svg="' + esc(u) + '" style="--k:' + ((k + i) % 4) + '"></i>'; }).join(''); };
      return '<section class="idn-sec fx-pat"><div class="fx-pat__copy">' + xHead(ch) + '</div><div class="fx-pat__tiles">' + ['paper', 'teal', 'yellow'].map(function (k) {
        return '<div class="fx-pat__t fx-pat__t--' + k + '" aria-hidden="true" data-iclip><div>' + [0, 1, 2, 3, 4].map(function (i) { return '<span>' + row(i) + row(i) + '</span>'; }).join('') + '</div></div>';
      }).join('') + '</div></section>';
    },
    wide: function (ch) {
      return '<section class="fx-wide"><figure data-iclip>' + idImg(ch.image, '', lang === 'ar' ? ch.alt.ar : ch.alt.en) + '</figure>' + (ch.title ? '<div class="fx-wide__c">' + xHead(ch) + '</div>' : '') + '</section>';
    },
    trio: function (ch) {
      return '<section class="idn-sec fx-trio">' + xHead(ch) + '<div>' + ch.images.map(function (m) { return '<figure class="idn-fig" data-iclip>' + idImg(m[0], '', m[lang === 'ar' ? 2 : 1]) + '</figure>'; }).join('') + '</div></section>';
    },
    menu: function (ch) {
      return '<section class="idn-sec fx-menu"' + xBg(ch) + '><div>' + xHead(ch) + '</div><div class="fx-menu__p" dir="ltr" data-menu>' + ch.panels.map(function (m, i) {
        return '<figure style="--i:' + i + '">' + idImg(m, '', '') + '</figure>'; }).join('') + '</div></section>';
    },
    posts: function (ch) {
      return '<section class="idn-sec fx-posts">' + xHead(ch) + '<div>' + ch.images.map(function (m) { return '<figure class="idn-fig" data-iclip>' + idImg(m, '', '') + '</figure>'; }).join('') + '</div></section>';
    },
    film: function (ch) {
      var v = function (f, cls) { return '<figure class="fx-film ' + cls + '"><video muted playsinline preload="none" poster="' + esc(f.poster) + '" data-film="' + esc(f.src) + '" aria-label="' + esc(lang === 'ar' ? f.ar : f.en) + '"></video>' +
        '<button type="button" class="fx-film__b" data-replay aria-label="' + esc(X_T[lang].replay) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.2-5.1M19 4v4h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></figure>'; };
      return '<section class="idn-sec fx-films"' + xBg(ch) + '>' + xHead(ch) + '<div class="fx-films__g">' + ch.films.map(function (f) { return v(f, 'fx-film--' + f.shape); }).join('') + '</div></section>';
    },
    deck: function (ch) {
      var first = ch.boards[0], n = ch.boards.length;
      return '<section class="idn-sec fx-deck" data-deck tabindex="0" role="group" aria-label="' + esc(idT(ch.title)) + '"' + xBg(ch) + '>' + xHead(ch) +
        '<div class="fx-deck__stage"><img src="' + esc(ch.dir + first[0] + '.webp') + '" alt="' + esc(first[1]) + '" loading="lazy" decoding="async"></div>' +
        '<div class="fx-deck__bar"><button type="button" data-step="-1" aria-label="' + esc(X_T[lang].prev) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>' +
          '<p aria-live="polite"><b dir="ltr"><span data-n>1</span> / ' + n + '</b> <span data-name lang="en" dir="ltr">' + esc(first[1]) + '</span></p>' +
          '<button type="button" data-step="1" aria-label="' + esc(X_T[lang].next) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>' +
        '<div class="fx-deck__strip" data-lenis-prevent-touch>' + ch.boards.map(function (b, i) { return '<button type="button" data-board="' + i + '" aria-label="' + esc(X_T[lang].board + ' ' + (i + 1) + ': ' + b[1]) + '" aria-pressed="' + (i === 0) + '"><img src="' + esc(ch.dir + b[0] + '-s.webp') + '" alt="" loading="lazy" decoding="async"></button>'; }).join('') + '</div></section>';
    },
    thanks: function (ch, p, I) {
      return '<footer class="fx-thanks"><div class="fx-thanks__a"><h2 data-ir>' + idT(ch.title) + '</h2><dl>' + I.credits.map(function (c) { return '<div data-ir><dt>' + idT(c.role) + '</dt><dd>' + idT(c.name) + '</dd></div>'; }).join('') + '</dl>' +
          '<a class="fx-btn" href="' + esc(brandHome(p)) + '">' + esc(BRAND_T[lang]) + '</a></div>' +
        '<div class="fx-thanks__b"><div data-svg="' + esc(I.logo) + '" class="fx-thanks__logo"></div><p data-ir>' + idT(ch.text) + '</p></div></footer>';
    }
  };
  // the lockup puts itself together: disc, chef, letters one by one, then the ring of words
  function lockupIn(el) {
    if (!motion) return;
    var letters = $$('.fw-l', el), tl = G.timeline({ delay: .25 });
    tl.from($('.fw-disc', el), { scale: .72, autoAlpha: 0, transformOrigin: '50% 50%', duration: .7, ease: 'back.out(1.5)' }, 0)
      .from($('.fw-chef', el), { yPercent: 9, autoAlpha: 0, duration: .7, ease: 'power3.out' }, .22)
      .from(letters, { y: -190, rotation: function (i) { return [-14, 10, -18, 12, 9][i] || 0; }, autoAlpha: 0, transformOrigin: '50% 100%', duration: .62, ease: 'back.out(1.7)', stagger: .06 }, .5)
      .from($$('.fw-arc', el), { scale: .6, autoAlpha: 0, transformOrigin: '50% 50%', duration: .4, ease: 'power3.out', stagger: .025 }, .95);
    cleanups.push(function () { tl.kill(); });
  }
  function bindIdnX(art) {
    var lock = $('[data-lock]', art);
    if (lock) {
      $$('[data-ground]', lock).forEach(function (b) { b.addEventListener('click', function () {
        lock.setAttribute('data-on', b.getAttribute('data-ground'));
        $$('[data-ground]', lock).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      }); });
      $('[data-lines]', lock).addEventListener('click', function () { this.setAttribute('aria-pressed', String(lock.classList.toggle('is-lined'))); });
    }
    // the wink plays once per tap (the guideline's own rule: never in a loop beside text), and once when she comes on screen
    var wk = $('[data-wink]', art);
    if (wk) {
      var fr = $$('img', wk), run = 0, seq = [[1, 120], [2, 90], [3, 260], [4, 260], [0, 0]];
      var show = function (i) { fr.forEach(function (m, k) { m.classList.toggle('is-on', k === i); }); };
      var wink = function () { var id = ++run, k = 0; (function next() { if (id !== run) return; var s = seq[k++]; show(s[0]); if (k < seq.length) setTimeout(next, s[1]); })(); };
      wk.addEventListener('click', wink);
      wk.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') wink(); });
      var wio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { wio.disconnect(); setTimeout(wink, 700); } }, { threshold: .6 });
      wio.observe(wk);
      cleanups.push(function () { run++; wio.disconnect(); });
    }
    var mn = $('[data-menu]', art);
    if (mn) {
      var mio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { mio.disconnect(); mn.classList.add('is-open'); } }, { threshold: .35 });
      mio.observe(mn); cleanups.push(function () { mio.disconnect(); });
    }
    var dk = $('[data-deck]', art);
    if (dk) {
      var ch = projectById(current.param).identity.chapters.filter(function (c) { return c.type === 'deck'; })[0];
      var at = 0, st = $('.fx-deck__stage', dk), strip = $('.fx-deck__strip', dk), thumbs = $$('[data-board]', dk);
      var go = function (i, d) {
        i = (i + ch.boards.length) % ch.boards.length; if (i === at) return;
        d = d || (i > at ? 1 : -1); at = i;
        var b = ch.boards[i], old = $$('img', st), im = new Image();
        im.alt = b[1]; im.src = ch.dir + b[0] + '.webp';
        $('[data-n]', dk).textContent = i + 1; $('[data-name]', dk).textContent = b[1];
        thumbs.forEach(function (t, k) { t.setAttribute('aria-pressed', String(k === i)); });
        var t = thumbs[i]; strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
        var put = function () {
          if (at !== i) return;
          st.appendChild(im);
          if (lang === 'ar') d = -d;
          if (motion) G.fromTo(im, { xPercent: 6 * d, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: .32, ease: 'power3.out', onComplete: function () { old.forEach(function (o) { o.remove(); }); } });
          else old.forEach(function (o) { o.remove(); });
        };
        if (im.decode) im.decode().then(put, put); else im.onload = put;
        [1, -1].forEach(function (k) { new Image().src = ch.dir + ch.boards[(i + k + ch.boards.length) % ch.boards.length][0] + '.webp'; });
      };
      $$('[data-step]', dk).forEach(function (b) { b.addEventListener('click', function () { var d = +b.getAttribute('data-step'); go(at + d, d); }); });
      thumbs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); }); });
      dk.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); if (lang === 'ar') d = -d; go(at + d, d); } });
      var sx = null;
      st.addEventListener('touchstart', function (e) { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
      st.addEventListener('touchend', function (e) {
        if (sx === null || (window.visualViewport && window.visualViewport.scale > 1.05)) return;   // zoomed in: a finger pans the board
        var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) { d = d < 0 ? 1 : -1; if (lang === 'ar') d = -d; go(at + d, d); }
      }, { passive: true });
    }
  }


  var idnSvgCache = {};
  function idnSvg(url) {
    if (!idnSvgCache[url]) idnSvgCache[url] = fetch(url).then(function (r) { return r.text(); }).then(function (s) {
      return s.replace(/<\?xml[^>]*>/, '').replace(/<!--[\s\S]*?-->/g, '').replace(/fill:\s*#[0-9a-fA-F]{3,6};?/g, 'fill:currentColor;')
        .replace(/\s(id|x|y|style)="(?!fill)[^"]*"/g, function (m, k) { return k === 'style' ? m : ''; });
    });
    return idnSvgCache[url];
  }
  function idnFonts(th) {
    var id = 'idn-fonts-' + th.head.replace(/\W/g, '');
    if (!th.fonts || document.getElementById(id)) return;
    var l = document.createElement('link');
    l.id = id; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?' + th.fonts + '&display=swap';
    document.head.appendChild(l);
  }
  // The logo chapter: the wordmark draws its outline, fills in, then its construction appears (cap line, baseline,
  // the unit X and the ½X clear space), all measured from the SVG itself.
  function idnBuild(box) {
    var svg = $('svg', box); if (!svg) return;
    var paths = $$('path', svg), NS = 'http://www.w3.org/2000/svg';
    var bb = svg.getBBox(), last = paths[paths.length - 1].getBBox();
    var X = last.height, cap = last.y, base = last.y + last.height, h = X / 2;
    var vb = svg.viewBox.baseVal, pad = h + X * .25;
    svg.setAttribute('viewBox', [bb.x - pad, bb.y - pad, bb.width + pad * 2, bb.height + pad * 2].join(' '));
    var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'idn-guides');
    var mk = function (tag, a) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); g.appendChild(e); return e; };
    var L0 = bb.x - pad, R0 = bb.x + bb.width + pad;
    mk('line', { x1: L0, x2: R0, y1: cap, y2: cap });
    mk('line', { x1: L0, x2: R0, y1: base, y2: base });
    mk('rect', { x: bb.x - h, y: bb.y - h, width: bb.width + X, height: bb.height + X, class: 'idn-guides__clear' });
    mk('line', { x1: bb.x - X * .12, x2: bb.x - X * .12, y1: cap, y2: base, class: 'idn-guides__x' });
    var tx = mk('text', { x: bb.x - X * .2, y: cap + X / 2, 'text-anchor': 'end', 'dominant-baseline': 'middle' }); tx.textContent = 'X';
    var th2 = mk('text', { x: bb.x - h / 2, y: bb.y - h / 2, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }); th2.textContent = '½X';
    svg.insertBefore(g, svg.firstChild);
    if (!motion) { box.classList.add('is-built'); return; }
    paths.forEach(function (pth) { var len = pth.getTotalLength(); pth.style.strokeDasharray = len; pth.style.strokeDashoffset = len; });
    var tl = G.timeline({ paused: true });
    tl.to(paths, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: .15 })
      .add(function () { box.classList.add('is-filled'); }, '-=.3')
      .fromTo($$('line, rect', g), { autoAlpha: 0 }, { autoAlpha: 1, duration: M.short, stagger: .12, ease: M.ui }, '+=.25')
      .fromTo($$('text', g), { autoAlpha: 0 }, { autoAlpha: 1, duration: M.short, ease: M.ui }, '<.2');
    ST.create({ trigger: box, start: 'top 75%', once: true, onEnter: function () { tl.play(); } });
    cleanups.push(function () { tl.kill(); });
  }
  function bindIdentity() {
    var art = $('[data-idn]', view); if (!art) return;
    var p = projectById(current.param), th = p.identity.theme;
    idnFonts(th);
    fitBoards(art);
    if (p.identity.engine && window[p.identity.engine]) cleanups.push(window[p.identity.engine].bind(art, p, lang));
    bindFilms(art);
    bindIdnX(art);
    $$('[data-svg]', art).forEach(function (el) {
      idnSvg(el.getAttribute('data-svg')).then(function (svg) {
        if (!document.contains(el)) return;
        el.innerHTML = svg;
        if (el.hasAttribute('data-build')) idnBuild(el);
        if (el.hasAttribute('data-lockup')) lockupIn(el);
        if (motion && el.hasAttribute('data-mark')) G.from(el, { xPercent: lang === 'ar' ? 40 : -40, autoAlpha: 0, duration: M.slow, ease: M.out, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
        if (motion && el.classList.contains('idn-hero__logo')) G.from($$('path', el), { yPercent: 30, autoAlpha: 0, duration: M.slow, ease: M.out, stagger: .004, delay: .15 });
      });
    });
    // colour chips copy their code
    $$('[data-chip]', art).forEach(function (b) {
      b.addEventListener('click', function () {
        var hex = b.getAttribute('data-hex'), out = $('[data-hexout]', b);
        var done = function () { out.textContent = ui().idnCopied; clearTimeout(b._t); b._t = setTimeout(function () { out.textContent = hex; }, 1400); };
        if (navigator.clipboard) navigator.clipboard.writeText(hex).then(done, done); else done();
      });
    });
    // before / after: annotated grid over the final post
    $$('[data-compare]', art).forEach(function (cmp) {
      var r = $('input', cmp);
      r.addEventListener('input', function () { cmp.style.setProperty('--x', r.value + '%'); });
    });
    if (!motion) return;
    var first = $$('.idn-hero [data-ir]', art);   // the cover is on screen from the start: it never waits for a scroll
    if (first.length) { var ftl = G.timeline({ delay: .25 }); wwIn(first, 'parent', 0, ftl); cleanups.push(function () { ftl.kill(); }); }
    $$('[data-ir]', art).forEach(function (el) {
      if (first.indexOf(el) === -1) wwIn(el, 'parent', el);
    });
    $$('[data-iclip]', art).forEach(function (el) {
      wwIn(el, 'media', el);
    });
    var chips = $('.idn-chips', art);
    if (chips) G.from($$('.idn-chip', chips), { flexGrow: 0.001, duration: 1.4, ease: M.move, stagger: .08, scrollTrigger: { trigger: chips, start: 'top 80%', once: true } });
    $$('.idn-row s', art).forEach(function (s) {
      ST.create({ trigger: s, start: 'top 85%', once: true, onEnter: function () { s.classList.add('is-struck'); } });
    });
    // DÉA's hero: the accent slides in along its own slant and the product settles on it; both drift apart a little on scroll
    var stg = $('.idn-hero__stage', art);
    if (stg) {
      var acc = $('.idn-accent', stg), pk = $('.idn-pack', stg);
      var htl = G.timeline({ delay: .1 }).from(acc, { xPercent: -26, yPercent: 26, autoAlpha: 0, duration: 1.1, ease: 'expo.out' }, 0).from(pk, { y: 46, autoAlpha: 0, duration: 1.1, ease: 'expo.out' }, .18);
      G.to(stg, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.idn-hero', start: 'top top', end: 'bottom top', scrub: true } });
      cleanups.push(function () { htl.kill(); });
    }
    // the hero logo drifts up a little as the page scrolls
    if ($('.idn-hero', art)) G.to('.idn-hero__logo', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.idn-hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  function companyView(c) {
    var t = ui();
    var about = L(c, 'about'), role = L(c, 'role'), ind = L(c, 'industry');
    var cats = c.categories || [];
    var tabs = cats.map(function (k, i) {
      var n = (k.items || []).length;
      return '<button type="button" data-tab="' + i + '">' + esc(L(k, 'label')) + (n ? '<sup>' + n + '</sup>' : '') + '</button>';
    }).join('');
    return '' +
      '<section class="company" data-company-page="' + esc(c.id) + '">' +
        '<div class="company__bar">' +
          '<a class="u company__back" href="#/" id="companyBack">' + esc(t.back) + '</a>' +
          (c.country ? '<span class="company__tag company__from">' + (c.country.flag ? '<img src="' + esc(c.country.flag) + '" alt="" width="48" height="32">' : '') + esc(c.country[lang]) + '</span>' : '') +
          (ind ? '<span class="company__tag">' + STAR + esc(ind) + '</span>' : '') +
        '</div>' +
        '<h1 class="company__head">' + companyMark(c, 'company__mark') + '</h1>' +
        '<div class="company__profile">' +
          '<h2 class="company__h" data-rise>' + esc(t.aboutCompany) + '</h2>' +
          '<div class="company__about" data-rise>' +
            // about / role are owner copy from content.js and may contain <bdi> for brand names
            (about ? '<p>' + about + '</p>' : '') +
            (ind || role ? '<dl class="info">' +
              (ind ? '<div class="info__row"><dt>' + esc(t.industry) + '</dt><dd>' + esc(ind) + '</dd></div>' : '') +
              (role ? '<div class="info__row"><dt>' + esc(t.myRole) + '</dt><dd>' + role + '</dd></div>' : '') +
            '</dl>' : '') +
          '</div>' +
        '</div>' +
        companyStoryHtml(c) +
        (cats.length ? '<div class="company__work">' +
          '<div class="filters company__tabs" role="tablist" aria-label="' + esc(t.nav.work) + '" data-rise>' + tabs + '<span class="filters__bar" aria-hidden="true"></span></div>' +
          '<div id="companyCat"></div>' +
        '</div>' : '<p class="company__empty" data-rise>' + esc(t.itemsPending) + '</p>') +
      '</section>';
  }

  // What changed for this client: a lead line, a few labelled rows (before / what we did / ...) and the numbers it moved.
  // Owner copy from content.js; text may contain <bdi> for brand names.
  function companyStoryHtml(c) {
    var s = c.story;
    if (!s) return '';
    var rows = (s.rows || []).map(function (r) {
      var txt = L(r, 'text');
      return txt ? '<div class="info__row"><dt>' + esc(L(r, 'label')) + '</dt><dd>' + txt + '</dd></div>' : '';
    }).join('');
    var stats = (s.stats || []).map(function (n) {
      return '<div class="story__stat"><span class="story__num">' + esc(L(n, 'value')) + '</span><span class="story__label">' + esc(L(n, 'label')) + '</span></div>';
    }).join('');
    return '' +
      '<div class="company__profile company__story">' +
        '<h2 class="company__h" data-rise>' + esc(L(s, 'head')) + '</h2>' +
        '<div class="story" data-rise>' +
          (L(s, 'lead') ? '<p class="story__lead">' + L(s, 'lead') + '</p>' : '') +
          (stats ? '<div class="story__stats">' + stats + '</div>' : '') +
          (rows ? '<dl class="info story__rows">' + rows + '</dl>' : '') +
        '</div>' +
      '</div>';
  }

  function companyCategoryHtml(c, k) {
    var t = ui(), items = (k.items || []).map(projectById).filter(Boolean), intro = L(k, 'intro');
    if (k.key === 'screens' && items.length) return '<div class="company__cat company__cat--camp">' + screensHtml(items) + '</div>';
    if (items.length && items.every(function (p) { return p.campaign; })) return '<div class="company__cat company__cat--camp">' + items.map(campRow).join('') + '</div>';
    var ratio = items.length ? cardOf(items[0]).ratio : (k.key === 'videos' ? '9:16' : k.key === 'social' ? '4:5' : '16:9');
    var body = items.length ? items.map(function (p, i) { return i < SHOW ? itemHtml(p) : itemHtml(p).replace('<button type="button" class="item', '<button type="button" hidden class="item'); }).join('') +
      (items.length > SHOW ? '<button type="button" class="more" data-more>' + esc(t.showAll) + ' <sup>' + items.length + '</sup></button>' : '') : (function () {
      var g = '', n = ratio === '16:9' ? 2 : 3;
      for (var i = 0; i < n; i++) g += '<div class="item item--ghost" aria-hidden="true"><div class="item__media ' + rc(ratio) + '"></div></div>';
      return g + '<p class="empty-note">' + esc(t.itemsPending) + '</p>';
    })();
    return '' +
      '<div class="company__cat">' +
        '<div class="company__intro">' +
          '<h3 class="company__cat-title">' + esc(L(k, 'label')) + '</h3>' +
          (intro ? '<p>' + esc(intro) + '</p>' : '') +
        '</div>' +
        '<div class="grid grid--' + ratio.replace(':', 'x') + '">' + body + '</div>' +
      '</div>';
  }

  function bindCompany() {
    var c = companyById(current.param), box = $('#companyCat');
    var back = $('#companyBack');
    // Back returns to the page the visitor came from (Work, Home, …); opened directly, it goes Home
    if (back) back.addEventListener('click', function (e) { e.preventDefault(); goBack('#/'); });
    if (!box || !c) return;
    var tabs = $$('.company__tabs button');
    var select = function (i, animate) {
      tabs.forEach(function (b, j) { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      var paint = function () {
        workTriggers.splice(0).forEach(function (st) { st.kill(); });
        releasePreviews(box);
        box.innerHTML = companyCategoryHtml(c, c.categories[i]);
        bindItems(box);
        bindMore(box);
        revealItems(box);
        moveBar(animate);
        if (ST) ST.refresh();
      };
      if (animate && motion) G.to(box, { autoAlpha: 0, y: 14, duration: M.fast, ease: M.exit, onComplete: function () {
        paint(); G.fromTo(box, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: M.short, ease: M.ui, clearProps: 'all' });
      } });
      else paint();
    };
    var moveBar = function (animate) {
      var on = $('.company__tabs button[aria-selected="true"]'), bar = $('.company__tabs .filters__bar');
      if (!on || !bar) return;
      var v = { x: on.offsetLeft, y: on.offsetTop + on.offsetHeight - 2, width: on.offsetWidth };
      if (G && motion && animate) G.to(bar, Object.assign({ duration: M.base, ease: M.out }, v)); else if (G) G.set(bar, v);
    };
    // tabs (WAI-ARIA pattern): one tab stop, the arrow keys / Home / End move between tabs (mirrored in Arabic)
    box.setAttribute('role', 'tabpanel');
    tabs.forEach(function (b, i) {
      b.setAttribute('role', 'tab'); b.id = 'ctab-' + i; b.setAttribute('aria-controls', 'companyCat');
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-selected') === 'true') return;
        // the tab change goes through the URL, so it becomes a history step (onRoute calls current._tab)
        location.hash = '#/client/' + c.id + (i ? '/' + encodeURIComponent(tabKey(i)) : '');
      });
      b.addEventListener('keydown', function (e) {
        var fwd = root.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight', back = root.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
        var k = e.key === fwd ? i + 1 : e.key === back ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (k === null) return;
        e.preventDefault();
        k = (k + tabs.length) % tabs.length;
        tabs[k].focus(); tabs[k].click();
      });
    });
    var tabKey = function (i) { var k = c.categories[i] && c.categories[i].key; return k && c.categories.filter(function (x) { return x.key === k; }).length === 1 ? k : String(i); };
    var tabIndex = function (key) {
      if (!key) return 0;
      for (var j = 0; j < c.categories.length; j++) if (tabKey(j) === key) return j;
      return 0;
    };
    var showTab = function (key, animate) {
      var i = tabIndex(key);
      if (tabs[i] && tabs[i].getAttribute('aria-selected') === 'true') return;
      select(i, animate);
      box.setAttribute('aria-labelledby', 'ctab-' + i);
    };
    current._tab = function (key) { showTab(key, true); };
    showTab(current.tab, false);
    var onR = function () { moveBar(false); };
    window.addEventListener('resize', onR);
    cleanups.push(function () { window.removeEventListener('resize', onR); });
  }

  /* ---------- logo morph: home row -> company header ---------- */
  function cleanMorph() {
    if (pendingMorph && pendingMorph.clone.parentNode) pendingMorph.clone.parentNode.removeChild(pendingMorph.clone);
    return null;
  }

  function startMorph(row) {
    var mark = row.querySelector('[data-mark]');
    if (!mark || !motion) return;
    var r = mark.getBoundingClientRect(), cs = getComputedStyle(mark);
    var clone = mark.cloneNode(true);
    clone.className = 'co-fly';
    clone.style.cssText = 'position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;' +
      'font-size:' + cs.fontSize + ';line-height:' + cs.lineHeight + ';font-family:' + cs.fontFamily + ';font-weight:' + cs.fontWeight + ';letter-spacing:' + cs.letterSpacing + ';';
    document.body.appendChild(clone);
    mark.style.visibility = 'hidden';
    pendingMorph = { clone: clone, rect: r };
  }

  function morphToCompany(r) {
    var m = pendingMorph;
    busy = true; navTarget = r; navShown = false;
    navTl = G.timeline({ onComplete: function () { navTl = null; } })
      .to(view, { autoAlpha: 0, duration: M.fast, ease: M.exit })
      .to('#foot', { autoAlpha: 0, duration: M.fast, ease: M.exit }, 0)
      .add(function () {
        navShown = true;
        show(r);
        var target = $('.company__mark', view);
        target.style.visibility = 'hidden';
        G.set(view, { autoAlpha: 1 });
        G.set('#foot', { autoAlpha: 1 });
        var tr = target.getBoundingClientRect(), from = m.rect;
        // A long name shown as text wraps onto more lines on the company page (or uses a short form in the strip):
        // scaling the one-line chip onto it would not line up, so the chip fades and the name rises in place.
        var lh = parseFloat(getComputedStyle(target).lineHeight) || tr.height;
        if (!target.classList.contains('has-logo') && (tr.height > lh * 1.4 || m.clone.textContent !== target.textContent)) {
          target.style.visibility = '';
          morphFly = G.timeline({ onComplete: function () { pendingMorph = cleanMorph(); morphFly = null; busy = false; } })
            .to(m.clone, { autoAlpha: 0, duration: M.fast, ease: M.exit })
            .from(target, { y: 24, autoAlpha: 0, duration: M.base, ease: M.out, clearProps: 'transform,opacity,visibility' }, 0);
          enter(r);
          return;
        }
        var s = tr.width / from.width;
        G.set(m.clone, { transformOrigin: root.dir === 'rtl' ? '100% 0%' : '0% 0%' });
        var dx = root.dir === 'rtl' ? (tr.right - from.right) : (tr.left - from.left);
        morphFly = G.to(m.clone, { x: dx, y: tr.top - from.top, scale: s, duration: M.long, ease: M.move, onComplete: function () {
          target.style.visibility = '';
          pendingMorph = cleanMorph();
          morphFly = null;
          busy = false;
        } });
        enter(r);
      });
    navTl._morph = true;
  }

  /* ---------- work page: industry showcase on top (2026-12-12), then the work by type or by company ----------
     No "All" dump: the visitor picks a type (Social Media Design, Reels, Shorts, Videos, plus Brand Identity / Print
     while those hold work) and can narrow it to one company. Labels live here, not in the database ui strings. */
  var WORK_T = {
    en: {
      byType: 'Browse by type', byCompany: 'Or by company', allTitle: 'Every piece, by type', allLine: 'Pick a format, then narrow it to one brand.', allCo: 'All companies', openCo: 'Open the company page',
      none: 'No pieces of this type for this company yet.',
      tabs: {
        social: ['Social Media Design', 'Campaigns, case studies and still designs made for the feed.'],
        gif: ['GIFs', 'Moving posts and animated carousels made for the feed.'],
        cover: ['Reel Covers', 'Covers designed for reels, each with its own headline.'],
        reels: ['Reels', 'Vertical edits and motion graphics for Instagram and Facebook Reels.'],
        shorts: ['Shorts', 'Vertical videos published on YouTube Shorts; they play right here.'],
        videos: ['Videos', 'Horizontal brand films, commercials, logo animations and AI video.'],
        identity: ['Brand Identity', 'Logo systems, colour, type and the rules that hold a brand together.'],
        print: ['Print & Advertising', 'Catalogues, brochures, billboards and exhibition stands.']
      }
    },
    ar: {
      byType: 'اتفرّج حسب النوع', byCompany: 'أو حسب الشركة', allTitle: 'كل الشغل، حسب النوع', allLine: 'اختار الشكل، وبعدها ضيّقه على براند واحد.', allCo: 'كل الشركات', openCo: 'افتح صفحة الشركة',
      none: 'لسه مفيش شغل من النوع ده للشركة دي.',
      tabs: {
        social: ['تصميم السوشيال ميديا', 'حملات ودراسات حالة وتصميمات ثابتة معمولة للفيد.'],
        gif: ['GIF', 'بوستات متحركة وكاروسيل متحرك معمولين للفيد.'],
        cover: ['ريل كفر', 'كفرات متصممة للريلز، كل واحد بعنوانه.'],
        reels: ['ريلز', 'مونتاج طولي وموشن جرافيك لريلز إنستجرام وفيسبوك.'],
        shorts: ['شورتس', 'فيديوهات طولية منشورة على يوتيوب شورتس، وبتشتغل هنا على طول.'],
        videos: ['فيديوهات', 'أفلام للعلامات وإعلانات أفقية ولوجو أنيميشن وفيديو بالذكاء الاصطناعي.'],
        identity: ['الهوية البصرية', 'أنظمة لوجو وألوان وخطوط، والقواعد اللي بتمسك العلامة مع بعض.'],
        print: ['الطباعة والإعلان', 'كتالوجات وبروشورات ولوحات إعلانية وأجنحة معارض.']
      }
    }
  };
  // Shorts first: the Work page opens on them, so a video is already playing (owner, 2026-12-12)
  var WORK_TABS = ['shorts', 'reels', 'social', 'gif', 'cover', 'videos', 'identity', 'print'];
  // old #/work/<category> links still land on the right type
  var CAT_TO_TAB = { social: 'social', gif: 'gif', cover: 'cover', reels: 'reels', cinematics: 'videos', motion: 'videos', ai: 'videos', identity: 'identity', print: 'print' };
  function wt() { return WORK_T[lang] || WORK_T.en; }
  function tabOf(p) {
    if (p.category === 'identity' || p.type === 'identity') return 'identity';
    if (p.category === 'print') return 'print';
    if (p.category === 'social' || p.category === 'gif' || p.category === 'cover') return p.category;
    if (p.ratio === '9:16') return p.youtube ? 'shorts' : 'reels';
    return 'videos';
  }
  // a company chip filters by the company, or by every company of its group (the MB companies are one chip)
  function workCompanies() {
    var used = {};
    clientWork().forEach(function (p) { if (p.client) used[p.client] = true; });
    var seen = {}, out = [];
    (S.companies || []).forEach(function (c) {
      var g = groupOf(c.id), id = g ? g.id : c.id;
      if (seen[id]) return;
      var members = g ? g.members : [c.id];
      if (!members.some(function (m) { return used[m]; })) return;
      seen[id] = true;
      out.push({ id: id, members: members, co: g ? companyById(g.parent) || c : c });
    });
    return out;
  }
  function workCoById(id) { var l = workCompanies(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function workItems(tab, coId) {
    var co = coId ? workCoById(coId) : null;
    var mine = function (p) { return !co || co.members.indexOf(p.client) !== -1; };
    var list = clientWork().filter(function (p) { return tabOf(p) === tab && mine(p); });
    // Social Media Design (owner, 2026-12-28): campaigns first, then the case studies, then single still designs
    if (tab === 'social') list = list.filter(function (p) { return p.campaign; })
      .concat(S.projects.filter(function (p) { return p.identity && mine(p); }), list.filter(function (p) { return !p.campaign; }));
    return list;
  }
  function workTabs(coId) { return WORK_TABS.filter(function (k) { return workItems(k, null).length; }); }

  /* ---------- work header + clients by industry (owner mockup, 2026-12-12) ----------
     The owner's Photoshop mockup: WORK, one line under it, five industry pills, then one card per client
     (lead piece, client, what was done, link to the client page). Motion copies wolfwhale.com/work exactly
     (see ../reference-analysis/wolfwhale-work.md): letters/words fade up from a small offset and un-blur.
     Which client sits in which industry is our reading of each client's own industry line; the owner checks it. */
  var IND = {
    en: { hero: 'Work', heroBig: 'Every frame had a job.', heroLine: 'Move the audience, then move the numbers.', heroLine2: 'Made with care, for the brands that trusted it.',
      client: 'Client', view: 'View Client Work', pieces: function (n) { return n + (n === 1 ? ' piece' : ' pieces'); }, play: 'Play',
      names: { selected: 'Selected', auto: 'Automotive', realestate: 'Real Estate', corporate: 'Corporate & B2B', health: 'Healthcare & Medical', food: 'F&B & Hospitality', media: 'Commercials & Media' } },
    ar: { hero: 'الأعمال', heroBig: 'كل كادر كان ليه شغلانة.', heroLine: 'يحرّك الجمهور، وبعدها يحرّك الأرقام.', heroLine2: 'معمول بعناية، للبراندات اللي وثقت فيه.',
      client: 'العميل', view: 'شوف شغل العميل', pieces: function (n) { return n + ' شغلانة'; }, play: 'تشغيل',
      names: { selected: 'مختارات', auto: 'السيارات', realestate: 'العقارات', corporate: 'الشركات و B2B', health: 'الصحة والطب', food: 'المطاعم والضيافة', media: 'الإعلانات والميديا' } }
  };
  var IND_KEYS = ['realestate', 'corporate', 'health', 'food', 'auto', 'media'];
  var IND_OF = {
    'ag-developers': 'realestate', 'owl-properties': 'realestate', 'bany': 'realestate',
    'al-qiyada': 'corporate', 'mb-engineering': 'corporate', 'essec-solar': 'corporate', 'rentex': 'corporate', 'planet-of-skills': 'corporate', 'fttc': 'corporate',
    'refit-clinic': 'health', 'maher-waleed': 'health', 'dea': 'health', 'jal': 'health', 'omouma': 'health',
    'kosharista': 'food', 'lafah-w-lazah': 'food', 'sky-hub': 'food', 'whwm': 'food', 'kaaka': 'food', 'alahmady-motors': 'auto',
    'an-marketing': 'media', 'triora': 'media', 'maghawry': 'media', 'glorivia': 'media', 'yora': 'media', 'louvre-parfums': 'media', 'overthinking': 'media'
  };
  var indPick = null;
  function it() { return IND[lang] || IND.en; }
  // one card per client (the MB companies as one), with its lead piece: a dashboard pick first, then a wide video
  // owner (2026-12-12): the showcase shows only pieces that play by themselves (YouTube previews), so every
  // industry starts playing in front of the visitor; clients and industries without such a piece drop out.
  function autoPlays(p) { return !!(p && p.youtube && p.type === 'video'); }
  function leadOf(items, pick) {
    var yt = items.filter(autoPlays);
    if (autoPlays(pick)) return pick;
    return yt.filter(function (p) { return (S.featured || []).indexOf(p.id) !== -1; })[0] ||
      yt.filter(function (p) { return p.ratio === '16:9'; })[0] || yt[0] || null;
  }
  function indClients(key) {
    if (key === 'selected') return workLead().map(function (p) { return { x: { co: clientById(p.client) || {} }, items: [p], lead: p }; });
    var picks = (S.showcase && S.showcase[key]) || [], out;
    if (picks.length) {
      var seen = {};
      out = picks.map(projectById).filter(Boolean).map(function (p) {
        var x = workCompanies().filter(function (w) { return w.members.indexOf(p.client) !== -1; })[0];
        if (!x || seen[x.id]) return null;
        seen[x.id] = true;
        var items = clientWork().filter(function (q) { return x.members.indexOf(q.client) !== -1; });
        return { x: x, items: items, lead: leadOf(items, p) };
      });
    } else {
      out = workCompanies().filter(function (x) { return IND_OF[x.co.id] === key; }).map(function (x) {
        var items = clientWork().filter(function (p) { return x.members.indexOf(p.client) !== -1; });
        return { x: x, items: items, lead: leadOf(items, null) };
      });
    }
    return out.filter(function (c) { return c && c.lead; });
  }
  // tab order, visibility and names: the dashboard's site.showcaseTabs ([{ key, show, en, ar }]) when set
  function workLead() { return (S.workLead || []).map(projectById).filter(autoPlays); }
  function indTabs() {
    var conf = S.showcaseTabs || [], seen = {}, out = [];
    conf.forEach(function (t) { if (IND_KEYS.indexOf(t.key) !== -1 && !seen[t.key]) { seen[t.key] = true; out.push(t); } });
    IND_KEYS.forEach(function (k) { if (!seen[k]) out.push({ key: k, show: true }); });
    // the page opens on the owner's own picks (site.workLead), in his order; they stay until he changes them
    if (workLead().length) out.unshift({ key: 'selected', show: true });
    return out;
  }
  function indName(k) {
    var t = indTabs().filter(function (x) { return x.key === k; })[0];
    return (t && t[lang] && String(t[lang]).trim()) || it().names[k];
  }
  function indKeys() { return indTabs().filter(function (t) { return t.show !== false && indClients(t.key).length; }).map(function (t) { return t.key; }); }
  /* The reel (owner, 2026-12-23): every self-playing film of the industry's clients, not one per client. Each client's
     lead piece first, then the clients take turns, so neighbours are different brands. */
  var REEL_MAX = 16;
  function indReel(key) {
    var queues = indClients(key).map(function (c) {
      var rest = c.items.filter(function (p) { return autoPlays(p) && p !== c.lead; });
      return [c.lead].concat(rest).map(function (p) { return { co: c.x.co, p: p }; });
    }), out = [], i = 0;
    while (out.length < REEL_MAX && queues.some(function (q) { return i < q.length; })) {
      queues.forEach(function (q) { if (i < q.length && out.length < REEL_MAX) out.push(q[i]); });
      i++;
    }
    return out;
  }
  function indCardsHtml(key) {
    var w = it();
    return indReel(key).map(function (c, i) {
      var co = c.co, p = c.p;
      var ar = p.ratio === '9:16' ? '0.5625' : p.ratio === '4:5' ? '0.8' : p.ratio === '1:1' ? '1' : '1.7778';
      return '<article class="wcard' + (p.ratio === '16:9' ? ' wcard--wide' : '') + '" style="--i:' + i + ';--ar:' + ar + '">' +
          '<button type="button" class="wcard__media ' + rc(p.ratio) + '" data-project="' + esc(p.id) + '" aria-label="' + esc(w.play + ' ' + p[lang].title) + '">' +
            '<img src="' + esc(posterFor(p)) + '" alt="" loading="' + (i < 5 ? 'eager' : 'lazy') + '" decoding="async" draggable="false">' +
            '<span class="wcard__play" aria-hidden="true"><i></i></span>' +
          '</button>' +
          '<div class="wcard__body">' +
            '<h2 class="wcard__title">' + esc(p[lang].title) + '</h2>' +
            '<a class="wcard__link" href="#/client/' + esc(co.id) + '" draggable="false"><span>' + clientName(co) + '</span> <span class="wcard__arrow" aria-hidden="true">' + (lang === 'ar' ? '&larr;' : '&rarr;') + '</span></a>' +
          '</div>' +
        '</article>';
    }).join('');
  }
  // Client work and each collection side by side: two words under the headline, the open one in full ink
  var WMODE = { en: 'Client Work', ar: 'شغل العملاء' };
  function workSwitch() {
    var on = collsOn(); if (!on.length) return '';
    var link = function (href, label, n, key) { return '<a class="wmode" href="' + href + '" data-mode="' + key + '">' + esc(label) + (n ? '<sup>' + n + '</sup>' : '') + '</a>'; };
    return '<nav class="wmodes" aria-label="' + esc(it().hero) + '" data-ww="parent">' + link('#/work', WMODE[lang], 0, '') +
      on.map(function (c) { return link('#/work/' + c.key, c[lang][0], collItems(c.key).length, c.key); }).join('') + '</nav>';
  }
  function indHeroHtml() {
    var w = it(), keys = indKeys();
    if (!indPick || keys.indexOf(indPick) === -1) indPick = keys[0];
    var pills = keys.map(function (k) {
      return '<button type="button" class="wpill" data-ind="' + k + '" aria-pressed="' + (k === indPick) + '"><i aria-hidden="true"></i>' + esc(indName(k)) + '</button>';
    }).join('');
    return '<header class="whero">' +
        '<div class="whero__bg" aria-hidden="true"><span class="whero__beam"></span><span class="whero__beam whero__beam--b"></span><span class="whero__grain"></span></div>' +
        '<h1 class="whero__title" data-ww="label">' + esc(w.hero) + '</h1>' +
        '<p class="whero__line" data-ww="headline" aria-label="' + esc(w.heroBig) + '">' + esc(w.heroBig) + '</p>' +
        '<p class="whero__sub" data-ww="copy">' + esc(w.heroLine) + ' ' + esc(w.heroLine2) + '</p>' +
        workSwitch() +
      '</header>' +
      '<div data-wmode="client">' +
        '<div class="wbar"><div class="wpills" role="group" aria-label="' + esc(w.hero) + '" data-ww="parent">' + pills + '</div>' + pauseBtn('work') + '</div>' +
        '<div class="wreel" id="wreel" role="region" aria-label="' + esc(w.hero) + '" data-ww="media"><div class="wcards" id="wcards">' + indCardsHtml(indPick) + '</div></div>' +
      '</div>';
  }
  // a collection's page: its line, then one wide frame per project. The frame plays the brand's own film
  var CASE_T = { en: { open: 'Open the case study', by: 'By' }, ar: { open: 'افتح دراسة الحالة', by: 'شغل' } };
  function collHtml(key) {
    var c = collOf(key); if (!c) return '';
    return '<p class="cases__line">' + esc(c[lang][1]) + '</p><div class="cases">' + collItems(key).map(function (p) {
      var I = p.identity || {}, k = I.card || {};
      return '<article class="case"><a class="case__link" href="#/identity/' + esc(p.id) + '" style="--c-bg:' + esc(k.bg || (I.theme || {}).bg || '') + '">' +
          '<span class="case__media">' + (k.video ? '<video muted playsinline preload="none" poster="' + esc(k.poster) + '" data-film="' + esc(k.video) + '" tabindex="-1" aria-hidden="true"></video>' : '<img src="' + esc(k.poster || p.poster) + '" alt="" decoding="async">') + '</span>' +
          '<span class="case__body"><span class="case__title">' + esc(p[lang].title) + '</span><span class="case__sum">' + (p[lang].summary ? idT({ ar: p[lang].summary, en: p[lang].summary }) : '') + '</span>' +
          '<span class="case__credits">' + (I.credits || []).map(function (x) { return '<span><b>' + idT(x.role) + '</b> ' + idT(x.name) + '</span>'; }).join('') + '</span>' +
          '<span class="case__open">' + esc(CASE_T[lang].open) + ' <span aria-hidden="true">' + (lang === 'ar' ? '&larr;' : '&rarr;') + '</span></span></span></a></article>';
    }).join('') + '</div>';
  }
  // a muted film plays once each time it comes on screen and holds its last frame; .is-loop ones repeat after a rest
  function bindFilms(ctx) {
    var list = $$('video[data-film]', ctx); if (!list.length) return;
    var play = function (v) { if (!v.src) { v.src = v.getAttribute('data-film'); } v.currentTime = 0; var q = v.play(); if (q && q.catch) q.catch(function () {}); };
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { var v = e.target; if (e.isIntersecting) { if (!v._on) { v._on = true; play(v); } } else { v._on = false; clearTimeout(v._again); v.pause(); } });
    }, { threshold: list[0].hasAttribute('loop') ? .15 : .45 });
    list.forEach(function (v) {
      io.observe(v);
      v.addEventListener('ended', function () { if (v._on && v.hasAttribute('data-again')) v._again = setTimeout(function () { if (v._on) play(v); }, 2600); });
      var b = v.parentNode.querySelector('[data-replay]');
      if (b) b.addEventListener('click', function () { clearTimeout(v._again); play(v); });
    });
    cleanups.push(function () { io.disconnect(); list.forEach(function (v) { clearTimeout(v._again); v.pause(); v.removeAttribute('src'); v.load(); }); });
  }
  /* The reel moves by itself, slowly, and hands over to the next industry when it reaches its end. The wheel runs through
     it sideways with inertia, and the page takes the wheel back at both ends; a wheel that was already scrolling the page
     when it reached the reel keeps scrolling the page. Drag it with the mouse, swipe it with a finger, or use the
     arrows. It waits under the pointer, with keyboard focus inside, off screen and in a hidden tab. */
  var GLIDE = 38, END_REST = 1600, AFTER_USE = 3200;
  function bindIndustry() {
    var box = $('#wcards'), reel = $('#wreel'); if (!box || !reel) return;
    var rtl = root.dir === 'rtl', sg = rtl ? -1 : 1, dragged = false;
    var bindCards = function () {
      $$('.wcard__media[data-project]', box).forEach(function (b) {
        b.addEventListener('click', function () { if (!dragged) openViewer(b.getAttribute('data-project'), b); });
      });
      if (!motionOff.work) bindPreviews(box);
    };
    bindCards();
    var x = 0, tx = 0, set = 0, hold = Date.now() + 2600, endAt = 0, inView = false, hover = false, drag = null;
    var max = function () { return Math.max(0, reel.scrollWidth - reel.clientWidth); };
    var clamp = function (v) { return Math.max(0, Math.min(max(), v)); };
    var used = function (ms) { hold = Date.now() + (ms || AFTER_USE); endAt = 0; };

    // The last tab asked for always wins: a click while the frames are leaving changes what comes in, and a click while
    // they are arriving sends them off again from where they are. No click is dropped.
    var tw = null, phase = 'idle', dir = 1;
    var arrive = function () {
      releasePreviews(box);
      box.innerHTML = indCardsHtml(indPick);
      x = tx = set = 0; reel.scrollLeft = 0; endAt = 0;
      bindCards();
      if (motion) {
        phase = 'in';
        tw = G.fromTo($$('.wcard', box), { x: 60 * dir, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .35, ease: 'power3.out', stagger: .035, clearProps: 'transform', onComplete: function () { phase = 'idle'; tw = null; } });
      }
      if (ST) ST.refresh();
    };
    // phones: the tabs are one row that swipes; the open one glides to the middle, and a side fades while more wait there
    var pills = $('.wpills', view), pillEdges = function () {
      var room = pills.scrollWidth - pills.clientWidth, at = Math.abs(pills.scrollLeft), start = at > 4, end = room - at > 4;
      pills.classList.toggle('has-left', rtl ? end : start);
      pills.classList.toggle('has-right', rtl ? start : end);
    };
    var pillShow = function (smooth) {
      var b = $('.wpill[aria-pressed="true"]', pills); if (!b) return;
      var p = pills.getBoundingClientRect(), r = b.getBoundingClientRect();
      var to = pills.scrollLeft + r.left + r.width / 2 - p.left - p.width / 2;
      if (smooth && motion) G.to(pills, { scrollLeft: to, duration: .42, ease: 'drawer', overwrite: true }); else pills.scrollLeft = to;
    };
    pills.addEventListener('pointerdown', function () { if (G) G.killTweensOf(pills); }, { passive: true });   // a finger always wins
    pills.addEventListener('scroll', pillEdges, { passive: true });
    window.addEventListener('resize', pillEdges);
    pillShow(false); pillEdges();
    // phones: the robot steps aside while the reel is behind its corner, so it never stands on a film or its caption
    var corner = null, stepAside = function () {
      if (corner) corner.disconnect(); corner = null;
      if (buddy) buddy.el.classList.remove('is-aside');
      if (!buddy || !DOCK_MQ.matches || !('IntersectionObserver' in window)) return;
      corner = new IntersectionObserver(function (en) { buddy.el.classList.toggle('is-aside', en[en.length - 1].isIntersecting); },
        { rootMargin: '-' + Math.max(0, window.innerHeight - 156) + 'px 0px -72px 0px' });
      corner.observe(reel);
    };
    stepAside();
    window.addEventListener('resize', stepAside);
    if (document.fonts) document.fonts.ready.then(pillEdges);
    var select = function (k, auto) {
      if (k === indPick) return;
      var keys = indKeys();
      dir = auto || keys.indexOf(k) > keys.indexOf(indPick) ? 1 : -1;
      if (rtl) dir = -dir;
      indPick = k;
      box.setAttribute('aria-live', auto ? 'off' : 'polite');   // a screen reader hears a picked tab, not the timed ones
      $$('.wpill', view).forEach(function (q) { q.setAttribute('aria-pressed', String(q.getAttribute('data-ind') === k)); });
      pillShow(true);
      if (!motion) { arrive(); return; }
      if (phase === 'out') return;   // already leaving: arrive() reads the new pick
      if (tw) tw.kill();
      phase = 'out';
      tw = G.to($$('.wcard', box), { x: -60 * dir, autoAlpha: 0, duration: .18, ease: 'power2.out', onComplete: arrive });
    };
    // the pause button stops the glide and the playing previews together
    bindPause('work', function (off) {
      if (off) { releasePreviews(box); $$('[data-yt]', box).forEach(function (m) { m.removeAttribute('data-yt'); }); }
      else { hold = 0; bindPreviews(box); }
    });
    $$('.wpill', view).forEach(function (b) {
      b.addEventListener('click', function () { used(1800); select(b.getAttribute('data-ind'), false); });
    });

    var passing = 0;   // when the wheel last scrolled the page
    var pageWheel = function (e) { if (!reel.contains(e.target)) passing = performance.now(); };
    window.addEventListener('wheel', pageWheel, { passive: true, capture: true });
    reel.addEventListener('wheel', function (e) {
      if (e.ctrlKey) return;
      var side = Math.abs(e.deltaX) > Math.abs(e.deltaY), d = side ? e.deltaX * sg : e.deltaY, now = performance.now();
      if (e.deltaMode === 1) d *= 32; else if (e.deltaMode === 2) d *= reel.clientWidth;
      if (!side && now - passing < 160) { passing = now; return; }        // the page was already moving: let it pass
      if ((d > 0 && tx >= max() - 1) || (d < 0 && tx <= 1)) { if (!side) passing = now; return; }   // an end: the page goes on
      e.preventDefault(); e.stopPropagation();
      tx = clamp(tx + d * 1.25);
      used();
    }, { passive: false });
    reel.addEventListener('scroll', function () {   // a finger, the keyboard or a focused card moved it natively
      var real = reel.scrollLeft * sg;
      if (Math.abs(real - set) > 2) { x = tx = set = real; used(); }
    }, { passive: true });
    reel.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button) return;
      drag = { x: e.clientX, from: tx, last: e.clientX, t: performance.now(), v: 0 }; dragged = false;
    });
    var move = function (e) {
      if (!drag) return;
      var d = e.clientX - drag.x, now = performance.now();
      if (!dragged && Math.abs(d) < 6) return;
      dragged = true; reel.classList.add('is-drag');
      drag.v = drag.v * .6 + (e.clientX - drag.last) / Math.max(1, now - drag.t) * .4; drag.last = e.clientX; drag.t = now;
      tx = clamp(drag.from - d * sg); used();
    };
    var up = function () {
      if (!drag) return;
      if (dragged) { tx = clamp(tx - drag.v * 320 * sg); setTimeout(function () { dragged = false; }, 0); }
      drag = null; reel.classList.remove('is-drag');
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    reel.addEventListener('pointerenter', function (e) { hover = e.pointerType === 'mouse'; });
    reel.addEventListener('pointerleave', function () { hover = false; });
    var io = new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { threshold: .35 });
    io.observe(reel);
    var last = performance.now();
    var tick = function () {
      var now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
      var idle = !preOn && !motionOff.work && inView && !hover && !drag && !document.hidden && phase === 'idle' && Date.now() > hold && viewer.hidden && !keyFocusIn(reel) && !keyFocusIn($('.wbar', view));
      if (idle) {
        if (tx < max() - .5) { tx = Math.min(max(), tx + GLIDE * dt); endAt = 0; }
        else {
          var keys = indKeys();
          if (!endAt) endAt = Date.now() + (max() < 2 ? 9000 : END_REST);
          else if (Date.now() > endAt && keys.length > 1) { endAt = 0; select(keys[(keys.indexOf(indPick) + 1) % keys.length], true); }
        }
      }
      if (Math.abs(tx - x) < .05) { if (x === tx) return; x = tx; } else x += (tx - x) * (1 - Math.exp(-dt * (drag ? 28 : 8.5)));
      set = x;
      reel.scrollLeft = x * sg;
      set = reel.scrollLeft * sg;   // the browser may round it
    };
    if (G) G.ticker.add(tick);
    cleanups.push(function () {
      if (G) G.ticker.remove(tick);
      io.disconnect(); if (tw) tw.kill();
      window.removeEventListener('resize', pillEdges); window.removeEventListener('resize', stepAside);
      if (corner) corner.disconnect();
      if (buddy) buddy.el.classList.remove('is-aside');
      window.removeEventListener('wheel', pageWheel, { capture: true });
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    });
  }
  // the wolfwhale entrance, value for value (their page timeline, defaults power3.out)
  function wwEnter(tl) {
    var h = $('[data-ww="headline"]', view), copy = $('[data-ww="copy"]', view),
      pills = $$('[data-ww="parent"]', view).reduce(function (a, el) { return a.concat($$(':scope > *', el)); }, []), media = $('[data-ww="media"]', view), label = $('[data-ww="label"]', view);
    if (label) {
      G.set(label, { autoAlpha: 0, y: '0.4em', filter: 'blur(0.18em)' });
      tl.to(label, { autoAlpha: 1, y: '0em', filter: 'blur(0em)', duration: 1.35, ease: 'power3.out', clearProps: 'filter' }, 0.16);
    }
    if (h) {
      // English by letter; Arabic by word (letters would break Arabic joining)
      var hs = Split ? new Split(h, { type: lang === 'ar' ? 'words' : 'chars, words', charsClass: 'ww-char', wordsClass: 'ww-word' }) : null;
      if (hs) cleanups.push(function () { hs.revert(); });
      var chars = hs ? (lang === 'ar' ? hs.words : hs.chars) : [h];
      G.set(chars, { autoAlpha: 0, y: '0.3em', filter: 'blur(0.2em)' });
      tl.to(chars, { autoAlpha: 1, y: '0em', filter: 'blur(0em)', duration: 1.45, stagger: 0.022, ease: 'power3.out', clearProps: 'filter,willChange' }, 0.24);
    }
    if (copy) {
      var cs = Split ? new Split(copy, { type: 'words', wordsClass: 'ww-cword' }) : null;
      if (cs) cleanups.push(function () { cs.revert(); });
      var words = cs ? cs.words : [copy];
      G.set(words, { autoAlpha: 0, y: '0.7em', filter: 'blur(0.2em)' });
      tl.to(words, { autoAlpha: 1, y: '0em', filter: 'blur(0em)', duration: 1.45, stagger: 0.028, ease: 'power3.out', clearProps: 'filter' }, 0.58);
    }
    if (pills.length) {
      G.set(pills, { autoAlpha: 0, y: '0.75em', filter: 'blur(0.2em)' });
      tl.to(pills, { autoAlpha: 1, y: '0em', filter: 'blur(0em)', duration: 1.45, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,filter' }, 0.32);
    }
    if (media) {
      G.set(media, { autoAlpha: 0, y: '1.05em', scale: 0.985, transformOrigin: '50% 50%' });
      tl.to(media, { autoAlpha: 1, y: '0em', scale: 1, duration: 2.05, ease: 'power3.out', clearProps: 'transform' }, 0.34);
    }
  }

  function workView() {
    var t = ui(), w = wt();
    var tabs = workTabs().map(function (k) {
      return '<button type="button" data-filter="' + k + '">' + esc(w.tabs[k][0]) + '<sup>' + workItems(k).length + '</sup></button>';
    }).join('');
    var cos = '<button type="button" class="wco wco--all" data-co="">' + esc(w.allCo) + '</button>' + workCompanies().map(function (x) {
      var c = x.co, mark = c.logo ? '<img class="logo-mono" src="' + esc(c.logoMono || c.logo) + '" alt="" loading="lazy" decoding="async"><img class="logo-color" src="' + esc(c.logo) + '" alt="" loading="lazy" decoding="async">'
        : '<span class="wco__name">' + clientName(c) + '</span>';
      return '<button type="button" class="wco' + (c.logo ? ' has-logo' : '') + '" data-co="' + esc(x.id) + '" aria-label="' + esc(lang === 'ar' ? coName(c) : c.nameEn) + '" title="' + esc(lang === 'ar' ? coName(c) : c.nameEn) + '">' + mark + '</button>';
    }).join('');
    return '' +
      '<section class="work">' +
        indHeroHtml() +
      '<div class="page wcoll" data-wmode="coll" hidden></div>' +
      campSection() +
      '<div class="page work-body" data-wmode="client">' +
        '<div class="browse">' +
          '<h2 class="browse__title" data-rise>' + esc(w.allTitle) + '</h2>' +
          '<p class="browse__line" data-rise>' + esc(w.allLine) + '</p>' +
          '<div class="filters" role="group" aria-label="' + esc(w.byType) + '" data-rise>' + tabs + '<span class="filters__bar" aria-hidden="true"></span></div>' +

          '<div class="wcos" role="group" aria-label="' + esc(w.byCompany) + '" data-rise>' + cos + '</div>' +
        '</div>' +
        '<div id="workSections"></div>' +
        '<p class="nda">' + esc(t.ndaNote) + '</p>' +
      '</div>' +
      '</section>';
  }

  // one type, optionally one company: heading on the side, grid of pieces (grouped by company when showing all)
  function tabHtml(tab, coId) {
    var t = ui(), w = wt(), items = workItems(tab, coId), x = coId ? workCoById(coId) : null;
    var name = w.tabs[tab][0], desc = w.tabs[tab][1];
    var ratio = items.length ? cardOf(items[0]).ratio : (tab === 'videos' || tab === 'print' ? '16:9' : tab === 'social' || tab === 'gif' || tab === 'identity' ? '4:5' : '9:16');
    var parts = ratio.split(':'), rw = +parts[0], rh = +parts[1], k = 16 / Math.max(rw, rh);
    var glyph = '<i aria-hidden="true" style="width:' + Math.round(rw * k) + 'px;height:' + Math.round(rh * k) + 'px"></i>';
    var body;
    if (items.length) {
      var order = (S.companies || []).map(function (co) { return co.id; });
      var clients = items.reduce(function (a, p) { if (a.indexOf(p.client) === -1) a.push(p.client); return a; }, []);
      // All companies (owner, 2026-12-12): no company headings; the pieces take turns brand by brand, so the first
      // few already show different clients (each card names its client)
      var grouped = false;
      if (clients.length > 1 && tab !== 'social') {
        clients.sort(function (a, b) { var i = order.indexOf(a), j = order.indexOf(b); return (i === -1 ? 999 : i) - (j === -1 ? 999 : j); });
        var queues = clients.map(function (c) { return items.filter(function (p) { return p.client === c; }); }), mixed = [];
        while (mixed.length < items.length) queues.forEach(function (q) { if (q.length) mixed.push(q.shift()); });
        items = mixed;
      }
      if (!coId) { var lead = S.workLead || [], at = function (p) { var i = lead.indexOf(p.id); return i === -1 ? 999 : i; }; items = items.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return at(a[0]) - at(b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; }); }
      var last = null;
      body = items.map(function (p, i) {
        var hide = i >= WORK_SHOW, head = '';
        if (grouped && p.client !== last) {
          last = p.client;
          head = '<p class="grid__group"' + (hide ? ' hidden' : '') + '>' + clientName(clientById(p.client)) + '</p>';
        }
        return head + (hide ? itemHtml(p).replace('<button type="button" class="item', '<button type="button" hidden class="item') : itemHtml(p));
      }).join('');
      if (items.length > WORK_SHOW) body += '<button type="button" class="more" data-more>' + esc(t.showAll) + ' <sup>' + items.length + '</sup></button>';
    } else {
      body = '<p class="empty-note">' + esc(w.none) + '</p>';
    }
    var coLink = x ? '<a class="cat__co" href="#/client/' + esc(x.co.id) + '">' + esc(w.openCo) + ' <span aria-hidden="true">&rarr;</span></a>' : '';
    // mixed sizes in one type (e.g. 4:5 and 1:1 posts) share the grid of the first piece; 16:9 pieces span wider there
    var gridCls = ratio === '16:9' ? '16x9' : ratio === '9:16' ? '9x16' : '4x5';
    return '' +
      '<section class="cat" id="cat-' + tab + '" aria-labelledby="h-' + tab + '">' +
        '<header class="cat__head">' +
          (x ? '<p class="cat__for">' + clientName(x.co) + '</p>' : '') +
          '<h2 class="cat__name" id="h-' + tab + '">' + esc(name) + '</h2>' +
          '<p class="cat__desc">' + esc(desc) + '</p>' +
          '<p class="cat__meta">' + glyph + ratioHtml(ratio) + (items.length ? '<span>' + esc(countLabel(items.length)) + '</span>' : '') + '</p>' +
          coLink +
        '</header>' +
        '<div class="grid grid--' + gridCls + (tab === 'identity' && items.length % 3 === 2 && items.length > 2 ? ' grid--lead' : '') + '">' + body + '</div>' +
      '</section>';
  }

  var SHOW = 12;    // pieces a company tab shows before "Show all"
  var WORK_SHOW = 8; // the Work page grid shows fewer (owner, 2026-12-12)
  function bindMore(box) {
    $$('[data-more]', box).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var rest = $$('.item[hidden]', btn.parentNode);
        $$('[hidden]', btn.parentNode).forEach(function (el) { el.hidden = false; });
        btn.parentNode.removeChild(btn);
        if (motion) G.from(rest.slice(0, 12), { y: 24, autoAlpha: 0, duration: M.base, ease: M.out, stagger: .04, clearProps: 'all' });
        if (ST) ST.refresh();
        if (lenis) lenis.resize();
      });
    });
  }
  function sectionHtml(c) {
    var t = ui(), items = projectsIn(c.id);
    var ratio = items.length ? items[0].ratio : c.ratio;
    var parts = ratio.split(':'), rw = +parts[0], rh = +parts[1], k = 16 / Math.max(rw, rh);
    var glyph = '<i aria-hidden="true" style="width:' + Math.round(rw * k) + 'px;height:' + Math.round(rh * k) + 'px"></i>';
    var body;
    if (items.length) {
      // several clients in one section: keep each client's pieces together, in the clients' own order
      var order = (S.companies || []).map(function (co) { return co.id; });
      var clients = items.reduce(function (a, p) { if (a.indexOf(p.client) === -1) a.push(p.client); return a; }, []);
      var grouped = clients.length > 1;
      if (grouped) items = items.slice().sort(function (a, b) {
        var x = order.indexOf(a.client), y = order.indexOf(b.client);
        return (x === -1 ? 999 : x) - (y === -1 ? 999 : y);
      });
      var last = null;
      body = items.map(function (p, i) {
        var hide = i >= SHOW, head = '';
        if (grouped && p.client !== last) {
          last = p.client;
          head = '<p class="grid__group"' + (hide ? ' hidden' : '') + '>' + clientName(clientById(p.client)) + '</p>';
        }
        return head + (hide ? itemHtml(p).replace('<button type="button" class="item', '<button type="button" hidden class="item') : itemHtml(p));
      }).join('');
      if (items.length > SHOW) body += '<button type="button" class="more" data-more>' + esc(t.showAll) + ' <sup>' + items.length + '</sup></button>';
    } else {
      var ghosts = ratio === '16:9' ? 2 : 3, g = '';
      for (var i = 0; i < ghosts; i++) g += '<div class="item item--ghost" aria-hidden="true"><div class="item__media ' + rc(ratio) + '"></div></div>';
      body = g + '<p class="empty-note">' + esc(t.emptyCat) + '</p>';
    }
    return '' +
      '<section class="cat" id="cat-' + c.id + '" aria-labelledby="h-' + c.id + '">' +
        '<header class="cat__head">' +
          '<h2 class="cat__name" id="h-' + c.id + '">' + esc(c[lang].name) + '</h2>' +
          '<p class="cat__desc">' + esc(c[lang].desc) + '</p>' +
          '<p class="cat__meta">' + glyph + ratioHtml(ratio) + (items.length ? '<span>' + esc(countLabel(items.length)) + '</span>' : '') + '</p>' +
        '</header>' +
        '<div class="grid grid--' + ratio.replace(':', 'x') + '">' + body + '</div>' +
      '</section>';
  }

  // identities share one card shape (16:9) wherever they are listed, so a row never mixes tall and wide (owner, 2027-01-01)
  function cardOf(p) { return p.type === 'identity' ? Object.assign({}, p, { ratio: '16:9', poster: (IDN_LOOK[p.id] || {}).card || p.poster }) : p; }
  function itemHtml(p) {
    p = cardOf(p);
    var t = ui(), d = p[lang];
    var isVideo = p.type === 'video' || p.type === 'carousel';
    return '' +
      '<button type="button" class="item' + (p.ratio === '16:9' ? ' item--wide' : '') + '" data-project="' + esc(p.id) + '" data-cursor="' + esc(isVideo ? t.play : t.view) + '">' +
        '<span class="item__media ' + rc(p.ratio) + '">' +
          '<img src="' + esc(posterFor(p)) + '" alt="" loading="lazy" decoding="async">' +
          (isVideo && !p.loop ? '<span class="item__play" aria-hidden="true"></span>' : '') +
          // a GIF moves on its own card: a light muted loop, loaded and played only while it is on screen (bindFilms)
          (p.loop ? '<video class="item__loop" muted loop playsinline preload="none" data-film="' + esc(p.loop) + '" tabindex="-1" aria-hidden="true"></video>' : '') +
          (p.slides ? '<span class="item__slides" aria-label="' + esc(p.slides.length + ' ' + t.slides) + '"><i aria-hidden="true"></i><bdi dir="ltr">1/' + p.slides.length + '</bdi></span>' : '') +
        '</span>' +
        '<span>' +
          '<span class="item__title" style="display:block">' + esc(d.title) + '</span>' +
          '<span class="item__sub" style="display:block">' + clientName(clientById(p.client)) + '</span>' +
          '<span class="item__sub" style="display:block">' + (p.campaign ? campCount(p) : esc(d.role)) + '</span>' +
        '</span>' +
      '</button>';
  }

  /* ---------- campaigns (owner, 2026-12-28; layout idea from davidlineton.com) ----------
     A campaign is one project (type 'campaign') that holds all its posters. Outside it is a row: words and one button on
     one side, three posters on the other, the sides swapping row by row. Its page (#/campaign/<id>) opens on three
     posters, tells why it was made that way, then shows every poster grouped by design direction. To add one: export
     <n>.webp (1080px) and <n>-s.webp (640px) to its folder and copy the shape of 'gurlie-softness' in the content. */
  var CAMP_T = {
    en: { h: 'Campaigns', line: 'Whole campaigns, seen the way they were designed: together.', open: 'Open the campaign', posters: 'posters', client: 'See the client', all: 'More work', back: 'Back' },
    ar: { h: 'الحملات', line: 'حملات كاملة، معروضة زي ما اتصممت: مع بعض.', open: 'افتح الحملة', posters: 'بوستر', client: 'شوف صفحة العميل', all: 'باقي الشغل', back: 'رجوع' }
  };
  /* Ads made for a street screen, playing on the charger they ran on. The charger is the owner's own design ("Turn
     Screens Into Showrooms", poster 10 of the Sha7en campaign) turned to face the visitor; its screen is exactly 9:16. */
  var SCREEN_T = {
    en: { h: 'On the charger’s own screen', p: 'Sha7en’s public chargers carry an ad screen on the street. These motion ads were made for it, and ran on it.' },
    ar: { h: 'على شاشة الشاحن نفسه', p: 'شواحن شاحن اللي في الشارع عليها شاشة إعلانات. الموشن ده اتعمل ليها واتعرض عليها.' }
  };
  function screensHtml(items) {
    var T = SCREEN_T[lang];
    return '<section class="screens"><div class="screens__body"><h2 class="camp__h">' + esc(T.h) + '</h2><p>' + esc(T.p) + '</p></div>' +
      '<div class="screens__set">' + items.map(function (p) {
        return '<button type="button" class="charger" data-screen="' + esc(p.id) + '" data-cursor="' + esc(ui().play) + '" aria-label="' + esc(ui().play + ' ' + p[lang].title) + '">' +
          '<img class="charger__unit" src="assets/screens/charger.webp" alt="" width="888" height="2328" loading="lazy" decoding="async" draggable="false">' +
          '<span class="charger__screen"><img src="' + esc(p.poster) + '" alt="" loading="lazy" decoding="async"><video muted loop playsinline preload="none" data-film="' + esc(p.loop) + '" tabindex="-1" aria-hidden="true"></video></span></button>';
      }).join('') + '</div></section>';
  }
  function bindScreens(ctx) { $$('[data-screen]', ctx).forEach(function (b) { b.addEventListener('click', function () { openViewer(b.getAttribute('data-screen'), b); }); }); }
  function campTotal(p) { return p.campaign.sets.reduce(function (n, s) { return n + s.items.length; }, 0); }
  function campCount(p) { return p.campaign ? '<span><bdi dir="ltr">' + campTotal(p) + '</bdi> ' + esc(CAMP_T[lang].posters) + '</span>' : ''; }
  function campaigns() { return S.projects.filter(function (p) { return p.campaign; }); }
  function campArrow() { return '<span aria-hidden="true">' + (lang === 'ar' ? '&larr;' : '&rarr;') + '</span>'; }
  function campImg(p, n, big) {
    var c = p.campaign;
    return '<img src="' + esc(c.base + n + '-s.webp') + '" srcset="' + esc(c.base + n + '-s.webp') + ' 640w, ' + esc(c.base + n + '.webp') + ' 1080w" sizes="' + (big ? '(max-width: 760px) 92vw, 46vw' : '(max-width: 760px) 46vw, 30vw') + '" alt="' + esc(campName(p, n)) + '" loading="' + (big ? 'eager' : 'lazy') + '" decoding="async" draggable="false">';
  }
  function campAr(p, n) { return ' style="aspect-ratio:' + campRatio(p, n).replace(':', ' / ') + '"'; }
  function campRatio(p, n) { return (p.campaign.ratios || {})[n] || p.ratio; }
  function campPoster(p, n, cls, big) {
    return '<button type="button" class="camp__poster ' + (cls || '') + '"' + campAr(p, n) + ' data-project="' + esc(p.id + '/' + n) + '" data-cursor="' + esc(ui().view) + '" aria-label="' + esc(campName(p, n) || n) + '">' + campImg(p, n, big) + '</button>';
  }
  function campRow(p) {
    var T = CAMP_T[lang], href = '#/campaign/' + esc(p.id);
    return '<article class="crow">' +
        '<div class="crow__body">' +
          '<h3 class="crow__title">' + esc(p[lang].title) + '</h3>' +
          '<p class="crow__client">' + clientName(clientById(p.client)) + '</p>' +
          (p.campaign.sum ? '<p class="crow__sum">' + p.campaign.sum[lang] + '</p>' : '<p class="crow__sum"><bdi dir="ltr">' + campTotal(p) + '</bdi> ' + esc(T.posters) + '</p>') +
          '<a class="btn crow__btn" href="' + href + '">' + esc(T.open) + ' ' + campArrow() + '</a>' +
        '</div>' +
        '<a class="crow__set" href="' + href + '" tabindex="-1" aria-hidden="true">' + p.campaign.lead.map(function (n) { return '<span class="crow__pic"' + campAr(p, n) + '>' + campImg(p, n) + '</span>'; }).join('') + '</a>' +
      '</article>';
  }
  var CAMP_ROWS = 3;   // rows on Work before "Show all"
  function campSection() {
    var list = campaigns(), T = CAMP_T[lang]; if (!list.length) return '';
    return '<section class="page camps" id="campaigns" data-wmode="client" aria-labelledby="campsTitle">' +
        '<div class="camps__head"><h2 class="browse__title" id="campsTitle" data-rise>' + esc(T.h) + '</h2><p class="browse__line" data-rise>' + esc(T.line) + '</p></div>' +
        ringHtml(campMix(list), true) +
        '<div class="camps__rows">' + list.map(function (p, i) { var h = campRow(p); return i < CAMP_ROWS ? h : h.replace('<article class="crow"', '<article hidden class="crow"'); }).join('') +
          (list.length > CAMP_ROWS ? '<button type="button" class="more" data-camp-more>' + esc(ui().showAll) + ' <sup>' + list.length + '</sup></button>' : '') + '</div></section>';
  }
  function campaignView(p) {
    var T = CAMP_T[lang], c = p.campaign, s = c.story, co = clientById(p.client), t = ui();
    return '<article class="page camp" data-camp="' + esc(p.id) + '">' +
        '<a class="u company__back" href="#/client/' + esc(p.client) + '" id="campBack">' + esc(T.back) + '</a>' +
        '<header class="camp__top">' +
            '<h1 class="camp__title" data-rise>' + esc(p[lang].title) + '</h1>' +
            '<p class="camp__client" data-rise>' + clientName(co) + '</p>' +
            (c.sum ? '<p class="camp__sum" data-rise>' + c.sum[lang] + '</p>' : '') +
        '</header>' +
        ringHtml(campMix([p]), false) +
        (!s ? '' : '<section class="camp__story">' +
          '<h2 class="camp__h" data-cr>' + esc(s.head[lang]) + '</h2>' +
          '<div class="camp__tell"><p class="camp__lead" data-cr>' + s.lead[lang] + '</p>' +
            '<dl class="info">' + s.rows.map(function (r) { return '<div class="info__row" data-cr><dt>' + esc(r.k[lang]) + '</dt><dd>' + r.v[lang] + '</dd></div>'; }).join('') +
              '<div class="info__row" data-cr><dt>' + esc(t.client) + '</dt><dd>' + clientName(co) + '</dd></div>' +
              '<div class="info__row" data-cr><dt>' + esc(t.role) + '</dt><dd>' + esc(p[lang].role) + '</dd></div>' +
            '</dl></div>' +
        '</section>') +
        (c.screens ? screensHtml(c.screens.map(projectById).filter(Boolean)) : '') +
        '<div class="camp__sets">' + c.sets.map(function (set, i) {
          return '<section class="camp__set' + (i % 2 ? ' is-flip' : '') + (set.items.length % 3 === 1 ? ' is-wide' : '') + (set.items.length % 2 ? ' is-odd' : '') + (set[lang] ? set[lang].text ? '' : ' is-line' : ' is-bare') + '">' +
              (!set[lang] ? '' : '<div class="camp__head" data-cr><h2 class="camp__h">' + esc(set[lang].name) + '</h2>' + (set[lang].text ? '<p>' + set[lang].text + '</p>' : '') + '</div>') +
              set.items.map(function (n) { return campPoster(p, n); }).join('') +
            '</section>';
        }).join('') + '</div>' +
        '<nav class="camp__end"><a class="btn" href="#/client/' + esc(p.client) + '">' + esc(T.client) + ' ' + campArrow() + '</a><a class="u link-quiet" href="#/work/social">' + esc(T.all) + '</a></nav>' +
      '</article>';
  }
  function bindCampaign() {
    var art = $('.camp', view); if (!art) return;
    $('#campBack').addEventListener('click', function (e) { e.preventDefault(); goBack(this.getAttribute('href')); });
    bindFilms(art); bindScreens(art);
    $$('.camp__poster', art).forEach(function (b) { b.addEventListener('click', function () { openViewer(b.getAttribute('data-project'), b); }); });
    if (!motion) return;
    $$('[data-cr]', art).forEach(function (el) { var a = wwIn(el, 'parent', el); cleanups.push(function () { if (a.scrollTrigger) a.scrollTrigger.kill(); a.kill(); }); });
    var pics = $$('.camp__set .camp__poster', art);
    G.set(pics, wwFrom('media'));
    var made = ST.batch(pics, { start: 'top 94%', once: true, onEnter: function (b) { G.to(b, wwTo('media', { stagger: .07 })); } });
    cleanups.push(function () { made.forEach(function (x) { x.kill(); }); });
  }

  /* ---------- the ring (owner, 2026-12-28: the opening move of davidlineton.com) ----------
     The visitor stands inside a slowly turning cylinder of posters: the middle one is furthest, the sides come closer and
     fade out. Every poster keeps its own shape (nothing is cropped); a short campaign repeats until the circle is full.
     Drag or swipe to spin, the pointer slows it, a click opens the poster (or the campaign, on the Work page). */
  var RING_MAX = 16;
  // posters of several sets / campaigns, taking turns, so neighbours never look alike
  function campMix(list) {
    var queues = [], out = [], i = 0;
    list.forEach(function (p) { p.campaign.sets.forEach(function (s) { queues.push(s.items.map(function (n) { return { p: p, n: n }; })); }); });
    while (out.length < RING_MAX && queues.some(function (q) { return i < q.length; })) {
      queues.forEach(function (q) { if (i < q.length && out.length < RING_MAX) out.push(q[i]); });
      i++;
    }
    return out;
  }
  function ringHtml(items, toCampaign) {
    var base = items.length, all = items.slice();
    while (all.length < 13) all = all.concat(items);
    return '<div class="ring" data-ring><div class="ring__stage"><div class="ring__scene">' + all.map(function (x, i) {
      var c = x.p.campaign, r = campRatio(x.p, x.n).split(':'), copy = i >= base ? ' tabindex="-1" aria-hidden="true"' : '', name = campName(x.p, x.n) || x.p[lang].title;
      var img = '<img src="' + esc(c.base + x.n + '-s.webp') + '" alt="" decoding="async" draggable="false">';
      var at = ' class="ring__card" data-ar="' + (r[0] / r[1]) + '"' + copy;
      return toCampaign ? '<a' + at + ' href="#/campaign/' + esc(x.p.id) + '" aria-label="' + esc(x.p[lang].title + ', ' + name) + '" draggable="false">' + img + '</a>'
        : '<button type="button"' + at + ' data-ring-open="' + esc(x.p.id + '/' + x.n) + '" aria-label="' + esc(name) + '">' + img + '</button>';
    }).join('') + '</div></div>' + pauseBtn('ring') + '</div>';
  }
  function bindRing() {
    var box = $('[data-ring]', view); if (!box) return;
    var stage = $('.ring__stage', box), scene = $('.ring__scene', box), cards = $$('.ring__card', box);
    var way = root.dir === 'rtl' ? -1 : 1, BASE = 8 * way, a = 0, v = motion ? 70 * way : 0, R = 1, inView = true, hover = false, drag = null, dragged = false, held = null, angs = [];
    var layout = function () {
      var W = stage.clientWidth, H = W > 820 ? Math.max(260, Math.min(420, W * .27, window.innerHeight * .46)) : Math.max(200, Math.min(330, W * .6)), gap = H * .045, sum = 0;
      var ws = cards.map(function (c) { return H * parseFloat(c.getAttribute('data-ar')); });
      ws.forEach(function (w) { sum += w + gap; });
      R = sum / (2 * Math.PI);
      var at = 0;
      angs = ws.map(function (w, i) {
        var mid = (at + (w + gap) / 2) / sum * 360; at += w + gap;
        cards[i].style.cssText = 'width:' + w.toFixed(1) + 'px;height:' + H.toFixed(1) + 'px;margin:' + (-H / 2).toFixed(1) + 'px 0 0 ' + (-w / 2).toFixed(1) + 'px;transform:rotateY(' + (-mid).toFixed(3) + 'deg) translateZ(' + (-R).toFixed(1) + 'px)';
        cards[i]._on = null;
        return -mid;
      });
      stage.style.height = Math.round(H * 1.16) + 'px';
      stage.style.perspective = (1.88 * R).toFixed(1) + 'px';
      draw();
    };
    var norm = function (d) { return ((d + 180) % 360 + 360) % 360 - 180; };
    var draw = function () {
      scene.style.transform = 'translateZ(' + (.64 * R).toFixed(1) + 'px) rotateY(' + a.toFixed(3) + 'deg)';
      // what is behind the visitor is not drawn
      cards.forEach(function (c, i) { var on = Math.abs(norm(angs[i] + a)) < 74; if (on !== c._on) { c._on = on; c.style.visibility = on ? 'visible' : 'hidden'; } });
    };
    var step = function (time, ms) {
      if (!inView || document.hidden) return;
      var dt = Math.min(ms, 50) / 1000;
      if (drag && drag.on) return;
      if (held !== null) { var d = norm(held - a); a += d * Math.min(1, dt * 7); if (Math.abs(d) > .02) draw(); return; }
      var goal = motionOff.ring ? 0 : hover ? BASE * .2 : BASE;
      v += (goal - v) * Math.min(1, dt * 1.9);
      if (Math.abs(v) < .02) return;
      a = norm(a + v * dt); draw();
    };
    layout();
    window.addEventListener('resize', layout);
    if (G) G.ticker.add(step);
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (e) { inView = e[e.length - 1].isIntersecting; }) : null;
    if (io) io.observe(stage);
    bindPause('ring', function () { held = null; });
    stage.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    stage.addEventListener('pointerleave', function () { hover = false; });
    // one screen pixel at the middle of the ring, in degrees
    var deg = function (px) { return px / (R * 1.88 / (1.88 + .36)) * 57.3; };
    stage.addEventListener('pointerdown', function (e) { if (e.button) return; drag = { x: e.clientX, y: e.clientY, last: e.clientX, t: e.timeStamp, id: e.pointerId, on: false }; dragged = false; });
    var move = function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.on) {
        if (Math.abs(e.clientY - drag.y) > 10 && Math.abs(e.clientY - drag.y) > Math.abs(e.clientX - drag.x)) { drag = null; return; }   // the page scrolls
        if (Math.abs(e.clientX - drag.x) < 6) return;
        drag.on = dragged = true; held = null; stage.classList.add('is-drag');
      }
      var d = -deg(e.clientX - drag.last), dt = Math.max(8, e.timeStamp - drag.t) / 1000;
      a = norm(a + d); v = v * .6 + Math.max(-220, Math.min(220, d / dt)) * .4;
      drag.last = e.clientX; drag.t = e.timeStamp; draw();
    };
    var up = function (e) { if (!drag || drag.id !== e.pointerId) return; if (drag.on && e.timeStamp - drag.t > 90) v = 0; drag = null; stage.classList.remove('is-drag'); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    stage.addEventListener('click', function (e) {
      if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; return; }
      var b = e.target.closest('[data-ring-open]'); if (b) openViewer(b.getAttribute('data-ring-open'), b);
    }, true);
    // keyboard: the focused poster comes to the middle and the ring waits
    stage.addEventListener('focusin', function (e) { var i = cards.indexOf(e.target); stage.scrollLeft = 0; if (i !== -1 && keyFocusIn(stage)) held = norm(-angs[i]); });
    stage.addEventListener('focusout', function () { held = null; });
    if (motion) G.fromTo(stage, { autoAlpha: 0 }, { autoAlpha: 1, duration: .9, ease: 'power2.out', delay: .1, clearProps: 'opacity,visibility' });
    cleanups.push(function () {
      if (G) G.ticker.remove(step); if (io) io.disconnect(); window.removeEventListener('resize', layout);
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    });
  }

  // Experience header (owner, 2026-12-12): only the first phrase is big
  var EXP_T = { en: { big: 'Where I’ve worked', sub: 'and what I was responsible for in each place.' }, ar: { big: 'الأماكن اللي اشتغلت فيها', sub: 'وكنت مسؤول عن إيه في كل مكان.' } };
  function experienceView() {
    var t = ui(), p = S.person[lang];
    var jobs = S.experience.map(function (j) {
      var company = j.company ? brand(j.company) : esc(j.companyName[lang]);
      // j.client: the job's client page (its logos and work)
      if (j.client && companyById(j.client)) company = '<a class="u" href="#/client/' + esc(j.client) + '">' + company + '</a>';
      var d = j[lang], pts = d.points || [];
      return '' +
        '<article class="job">' +
          '<p class="job__period">' + esc(j.period[lang]) + (j.type ? '<span class="job__type">' + esc(j.type[lang]) + '</span>' : '') + '</p>' +
          '<div>' +
            '<h2 class="job__role">' + esc(d.role) + '</h2>' +
            '<p class="job__company">' + company + '</p>' +
            (d.summary ? '<p class="job__summary">' + d.summary + '</p>' : '') +
            (pts.length ? '<ul class="job__points' + (pts.every(function (x) { return x.length < 60; }) ? ' job__points--tags' : '') + '">' +
              pts.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
              '<button type="button" class="job__more" aria-expanded="false">' + esc(t.moreDetails) + '</button>' : '') +
          '</div>' +
          '<p class="job__place">' + (j.place ? esc(j.place[lang]) : '') + '</p>' +
        '</article>';
    }).join('');
    return '' +
      '<section class="work experience-top"><header class="whero">' +
        '<div class="whero__bg" aria-hidden="true"><span class="whero__beam"></span><span class="whero__beam whero__beam--b"></span><span class="whero__grain"></span></div>' +
        '<h1 class="whero__title" data-ww="label">' + esc(t.experienceTitle) + '</h1>' +
        '<p class="whero__line" data-ww="headline" aria-label="' + esc(EXP_T[lang].big) + '">' + esc(EXP_T[lang].big) + '</p>' +
        '<p class="whero__sub" data-ww="copy">' + esc(EXP_T[lang].sub) + '</p>' +
      '</header></section>' +
      '<section class="page experience">' +
        '<div class="timeline"><span class="timeline__rail" aria-hidden="true"><span class="timeline__fill"></span></span>' + jobs + '</div>' +
        '<div class="edu"><h2>' + esc(t.education) + '</h2><div class="edu__list">' +
          (p.education || []).map(function (e) {
            return '<article class="edu__item">' +
              '<p class="edu__school">' + esc(e.school) + '</p>' +
              '<p class="edu__degree">' + esc(e.degree) + '</p>' +
              '<p class="edu__period">' + esc(e.period) + '</p>' +
              (e.note ? '<p class="edu__note">' + esc(e.note) + '</p>' : '') +
            '</article>';
          }).join('') +
        '</div></div>' +
        certsHtml() +
      '</section>';
  }

  /* Licenses & certifications: a horizontal strip of cards (drag, arrows or swipe). Each card has the issuer's
     logo, issuer, title, date and a link to the original certificate; a grouped certificate (Google AI) gets a
     wider card that lists its courses, each linking to its own credential. */
  function certsHtml() {
    var t = ui(), list = S.certifications || [];
    if (!list.length) return '';
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
    var cards = list.map(function (c, i) {
      var issuer = lang === 'ar' && c.issuerAr ? esc(c.issuerAr) : brand(c.issuer);
      var courses = c.courses || [];
      var meta = [];
      if (c.date) meta.push('<span>' + esc(c.date[lang]) + '</span>');
      if (c.credentialId) meta.push('<span>' + esc(t.credentialId) + ' <bdi dir="ltr">' + esc(c.credentialId) + '</bdi></span>');
      return '<article class="cert' + (courses.length ? ' cert--wide' : '') + '">' +
          '<div class="cert__top">' +
            '<span class="cert__logo" aria-hidden="true"><b>' + esc(c.issuer.charAt(0)) + '</b>' +
              '<img src="https://www.google.com/s2/favicons?domain=' + encodeURIComponent(c.domain) + '&sz=128" alt="" loading="lazy" referrerpolicy="no-referrer" draggable="false"></span>' +
            '<span class="cert__no">' + pad(i + 1) + '<i>/' + pad(list.length) + '</i></span>' +
          '</div>' +
          '<p class="cert__issuer">' + issuer + (c.via ? ' <span>' + esc(t.via) + ' ' + brand(c.via) + '</span>' : '') + '</p>' +
          '<h3 class="cert__title"><bdi dir="ltr">' + esc(c.title) + '</bdi></h3>' +
          (courses.length ? '<p class="cert__count">' + courses.length + ' ' + esc(t.courses) + '</p><ul class="cert__courses">' + courses.map(function (k) {
            var name = '<bdi dir="ltr">' + esc(k.title) + '</bdi>';
            return '<li>' + (k.url ? '<a href="' + esc(k.url) + '" target="_blank" rel="noopener" draggable="false">' + name + '</a>' : name) + '</li>';
          }).join('') + '</ul>' : '') +
          '<div class="cert__foot">' +
            '<p class="cert__meta">' + meta.join('') + '</p>' +
            (c.url ? '<a class="cert__link" href="' + esc(c.url) + '" target="_blank" rel="noopener" draggable="false">' + esc(t.viewCredential) + ' <span aria-hidden="true">↗</span></a>' : '') +
          '</div>' +
        '</article>';
    }).join('');
    return '<section class="certs" id="certs" aria-labelledby="certsTitle">' +
        '<div class="certs__head">' +
          '<div><h2 id="certsTitle">' + esc(t.certsTitle) + ' <sup>' + pad(list.length) + '</sup></h2><p>' + esc(t.certsIntro) + '</p></div>' +
          '<div class="certs__nav">' +
            '<button class="certs__btn certs__btn--prev" type="button" aria-label="' + esc(t.prev) + '">' + arrow + '</button>' +
            '<button class="certs__btn" type="button" aria-label="' + esc(t.next) + '">' + arrow + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="certs__track" data-cursor="' + esc(t.drag) + '" tabindex="0" role="region" aria-label="' + esc(t.certsTitle) + '">' + cards + '</div>' +
        '<div class="certs__bar" aria-hidden="true"><i></i></div>' +
      '</section>';
  }

  /* Strip behaviour: mouse drag, arrow buttons, progress bar. Works in RTL (scrollLeft runs negative there). */
  function bindCertsStrip() {
    var track = $('.certs__track', view);
    if (!track) return;
    var bar = $('.certs__bar i', view), prev = $('.certs__btn--prev', view), next = $$('.certs__btn', view)[1];
    var rtl = root.dir === 'rtl', sign = rtl ? -1 : 1;
    var update = function () {
      var max = track.scrollWidth - track.clientWidth, x = Math.abs(track.scrollLeft);
      var k = max > 0 ? x / max : 1;
      if (bar) bar.style.transform = 'scaleX(' + Math.max(.08, Math.min(1, track.clientWidth / track.scrollWidth + k * (1 - track.clientWidth / track.scrollWidth))) + ')';
      prev.disabled = x < 4; next.disabled = x > max - 4;
    };
    var step = function () { var c = $('.cert', track); return c ? c.offsetWidth + parseFloat(getComputedStyle(track).columnGap || 0) : 300; };
    prev.addEventListener('click', function () { track.scrollBy({ left: -sign * step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: sign * step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    // Mouse drag (touch already swipes natively); a drag does not open the link under the pointer.
    var down = false, moved = false, sx = 0, sl = 0;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
    });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    function onMove(e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add('is-dragging'); }
      if (moved) track.scrollLeft = sl - dx;
    }
    function onUp() {
      if (!down) return;
      down = false;
      track.classList.remove('is-dragging');
    }
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    update();
    cleanups.push(function () {
      window.removeEventListener('resize', update);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    });
  }

  /* ---------- contact: «Let's chat» (owner, 2026-12-12; idea from janeshaus.com/contact) ----------
     A clear "good fit / not a good fit" pair, a short form in three steps, then the direct ways to reach me and two
     moving rows (client logos one way, their industries the other). Copy here, not in the DB ui strings; the fit
     lines were written by Claude from the owner's positioning and wait for his check. */
  var CHAT_T = {
    en: {
      title: 'Let’s chat',
      lead: 'Not every project is a fit, by design. I take on work where the video and design have a job to do, and I would rather you know that before we start.',
      good: ['Good fit', ' if…'], bad: ['Not a good fit', ' if…'],
      goodList: [
        'You have a goal the work should move: sales, bookings, or followers that turn into clients.',
        'You want an idea behind every video, not only clean editing.',
        'You are open to AI blended with real footage when it serves the idea.',
        'You see design and video as an investment in the brand.',
        'You can share your brand files, footage and one person who decides.',
        'You want someone who plans the content with you, not only after you.'
      ],
      badList: [
        'You are shopping for the lowest price.',
        'You want another brand’s video copied frame by frame.',
        'You want volume with no idea or goal behind it.',
        'You expect endless revisions instead of a clear brief.',
        'You want it executed without anyone asking why.'
      ],
      soundLike: 'Sound like you?', soundLine: 'Tell me a little about you and what you are building.',
      step: 'Step', of: 'of', next: 'Next', back: 'Back',
      need: 'What do you need?',
      direct: 'Rather talk now?', directLine: 'WhatsApp is the fastest. I reply from the email too.',
      built: ['Brands I’ve built ', 'with'], fields: ['The fields they ', 'work in'],
      pause: 'Pause the moving rows', play: 'Play the moving rows'
    },
    ar: {
      title: 'يلا نتكلم',
      lead: 'مش كل مشروع مناسب، وده مقصود. أنا بشتغل على الشغل اللي الفيديو والتصميم فيه ليهم هدف، والأحسن تعرف ده قبل ما نبدأ.',
      good: ['مناسبين لبعض', ' لو…'], bad: ['مش مناسبين لبعض', ' لو…'],
      goodList: [
        'عندك هدف الشغل لازم يحرّكه: مبيعات، حجوزات، أو متابعين يتحوّلوا لعملاء.',
        'عايز فكرة ورا كل فيديو، مش مونتاج نضيف وبس.',
        'عندك استعداد إن الذكاء الاصطناعي يتدمج مع تصوير حقيقي لما يخدم الفكرة.',
        'شايف التصميم والفيديو استثمار في البراند.',
        'تقدر تبعت ملفات البراند والتصوير، وفيه شخص واحد بياخد القرار.',
        'عايز حد يخطط المحتوى معاك، مش ينفّذ وراك وبس.'
      ],
      badList: [
        'بتدوّر على أرخص سعر.',
        'عايز فيديو براند تاني يتنسخ كادر بكادر.',
        'عايز كمية من غير فكرة ولا هدف وراها.',
        'متوقع تعديلات مالهاش آخر بدل بريف واضح.',
        'عايز الشغل يتنفّذ من غير ما حد يسأل ليه.'
      ],
      soundLike: 'ده أنت؟', soundLine: 'احكيلي شوية عنك وعن اللي بتبنيه.',
      step: 'خطوة', of: 'من', next: 'التالي', back: 'رجوع',
      need: 'محتاج إيه؟',
      direct: 'تحب نتكلم دلوقتي؟', directLine: 'الواتساب أسرع حاجة، وبرد على الإيميل كمان.',
      built: ['براندات اشتغلت ', 'معاها'], fields: ['المجالات اللي ', 'شغالين فيها'],
      pause: 'وقّف الصفوف المتحركة', play: 'شغّل الصفوف المتحركة'
    }
  };
  function contactView() {
    var t = ui(), c = S.contact, k = CHAT_T[lang] || CHAT_T.en;
    var fit = function (id, head, list, good) {
      return '<div class="fit' + (good ? ' fit--good' : '') + '">' +
        '<button type="button" class="fit__q" aria-expanded="false" aria-controls="fit-' + id + '" id="fitq-' + id + '">' +
          '<i class="fit__dot" aria-hidden="true"></i><span class="fit__h"><b>' + esc(head[0]) + '</b>' + esc(head[1]) + '</span><i class="fit__pm" aria-hidden="true"></i></button>' +
        '<div class="fit__a" id="fit-' + id + '" role="region" aria-labelledby="fitq-' + id + '"><div class="fit__in"><ul>' +
          list.map(function (x, i) { return '<li style="--i:' + i + '"><i aria-hidden="true"></i>' + esc(x) + '</li>'; }).join('') + '</ul>' +
          (good ? '<p class="fit__sound" style="--i:' + list.length + '"><b>' + esc(k.soundLike) + '</b> ' + esc(k.soundLine) + '</p>' : '') +
        '</div></div></div>';
    };
    var socials = socialLinks(c.socials) + cvLink('u');
    // moving rows: client logos (one colour) one way, their industries the other
    var seenCo = {}, logos = (S.companies || []).filter(function (co) {
      var g = groupOf(co.id), id = g ? g.id : co.id;
      if (!co.logo || seenCo[id]) return false; seenCo[id] = true; return true;
    }).map(function (co) { return '<img class="logo-mono" src="' + esc(co.logoMono || co.logo) + '" alt="' + esc(lang === 'ar' ? coName(co) : co.nameEn) + '" loading="lazy" decoding="async">'; }).join('');
    // the same industries (and names) as the Work page tabs, repeated so one track is wider than any screen
    var indOne = indKeys().filter(function (k) { return k !== 'selected'; }).map(function (key) { return '<span>' + esc(indName(key)) + '</span><i aria-hidden="true"></i>'; }).join('');
    var inds = indOne + indOne + indOne;
    var row = function (cls, inner, label) {
      return '<div class="lrow ' + cls + '" role="group" aria-label="' + esc(label) + '"><div class="lrow__track">' + inner + '</div><div class="lrow__track" aria-hidden="true">' + inner + '</div></div>';
    };
    return '' +
      '<section class="page contact chat">' +
        '<header class="chat__head">' +
          '<h1 class="chat__title" data-ww="headline" aria-label="' + esc(k.title) + '">' + esc(k.title) + '</h1>' +
          '<p class="chat__lead" data-rise>' + esc(k.lead) + '</p>' +
        '</header>' +
        '<div class="chat__grid">' +
          '<div class="chat__fit" data-rise>' + fit('good', k.good, k.goodList, true) + fit('bad', k.bad, k.badList, false) + '</div>' +
          contactFormHtml(c) +
        '</div>' +
        '<div class="chat__direct" data-rise>' +
          '<div class="chat__directHead"><h2>' + esc(k.direct) + '</h2><p>' + esc(k.directLine) + '</p></div>' +
          '<div class="chat__ways">' +
            '<a class="chat__way" href="' + esc(c.whatsapp) + '" target="_blank" rel="noopener"><span>' + esc(t.whatsappLabel) + '</span><bdi dir="ltr" data-fit>' + esc(c.whatsappNumber) + '</bdi></a>' +
            '<a class="chat__way" href="' + esc(c.tel) + '"><span>' + esc(t.phone) + '</span><bdi dir="ltr" data-fit>' + esc(c.phone) + '</bdi></a>' +
            '<a class="chat__way" href="mailto:' + esc(c.email) + '"><span>' + esc(t.email) + '</span><bdi dir="ltr" data-fit>' + esc(c.email) + '</bdi></a>' +
          '</div>' +
          '<div class="chat__socials">' + socials + '</div>' +
        '</div>' +
      '</section>' +
      '<section class="lrows" aria-label="' + esc(k.built.join('')) + '">' +
        '<button type="button" class="lrows__pause" aria-pressed="false" aria-label="' + esc(k.pause) + '" data-on="' + esc(k.pause) + '" data-off="' + esc(k.play) + '"><i aria-hidden="true"></i></button>' +
        '<h2 class="lrows__h" data-rise>' + esc(k.built[0]) + '<span>' + esc(k.built[1]) + '</span></h2>' +
        row('lrow--logos', logos, k.built.join('')) +
        '<h2 class="lrows__h lrows__h--end" data-rise>' + esc(k.fields[0]) + '<span>' + esc(k.fields[1]) + '</span></h2>' +
        row('lrow--words lrow--rev', inds, k.fields.join('')) +
        '<div class="page chat__end"><div class="contact-foot"><span>' + esc(t.based) + '</span><span>' + esc(S.person[lang].lab) + '</span></div></div>' +
      '</section>';
  }

  /* ---------- contact form (posts to /api/contact, sent by Resend) ---------- */
  // Its copy lives here, not in the dashboard's ui strings, so the form works whatever the database holds.
  // The printable CV page (/cv, cv.html). Label kept here like FORM_T, not in the dashboard's ui strings.
  var CV_T = { en: 'View my CV', ar: 'السيرة الذاتية <bdi dir="ltr">(CV)</bdi>' };
  // CV in the full-screen menu (same {signature} letters as the other items) and in the page title
  var CV_NAV = { en: { bar: 'CV', menu: 'C{V}' }, ar: { bar: 'السيرة الذاتية', menu: 'السيرة الذاتية' } };
  /* The CV page (owner, 2026-12-24): a page of the site, not a sheet of paper on it. Same type, same rail, real text at
     reading size on every phone; the words come from assets/js/cv.js. The timeline draws itself as you read down it. The
     exact A4 sheet is still here for Ctrl + P only (.cv-print), and as the PDF. */
  // stressed words, and in Arabic every Latin or number run kept in its own direction
  function cvTxt(str) {
    var iso = function (x) {
      if (lang !== 'ar') return esc(x);
      return x.split(/([A-Za-z0-9](?:[A-Za-z0-9 .,&+\/'’%–-]*[A-Za-z0-9%+])?)/).map(function (q, i) { return i % 2 ? '<bdi dir="ltr">' + esc(q) + '</bdi>' : esc(q); }).join('');
    };
    return String(str).split('**').map(function (q, i) { return i % 2 ? '<strong>' + iso(q) + '</strong>' : iso(q); }).join('');
  }
  function cvButton(c, D) {
    return '<a class="btn cv-dl" href="' + D.file + '" download="' + D.save + '" type="application/pdf"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="cv-dl__a" d="M12 4v11M7 10.5l5 5 5-5"/><path d="M5 20h14"/></svg>' + cvTxt(c.download) + '</a>';
  }
  function cvView() {
    var D = window.CV_DATA, c = D[lang] || D.en, k = S.contact, out = function (u, x, cls) { return '<a class="u ' + (cls || '') + '" href="' + esc(u) + '"' + (/^http/.test(u) ? ' target="_blank" rel="noopener"' : '') + '>' + x + '</a>'; };
    var ltr = function (x) { return '<bdi dir="ltr">' + esc(x) + '</bdi>'; };
    var sec = function (id, title, body) { return '<section class="cv-sec cv-' + id + '" aria-labelledby="cv-' + id + '"><h2 class="cv-h" id="cv-' + id + '" data-cvr>' + cvTxt(title) + '</h2><div class="cv-body">' + body + '</div></section>'; };
    var place = function (j) { return '<p class="cv-job__when"><b>' + cvTxt(j.when) + '</b><span>' + cvTxt(j.place) + '</span></p>'; };
    var title = function (j) { return '<h3 class="cv-job__role">' + cvTxt(j.role) + '</h3><p class="cv-job__org">' + cvTxt(j.org) + '</p>'; };
    return '' +
      '<article class="cv" id="cvPage">' +
        '<header class="cv-top">' +
          '<h1 class="cv-name" aria-label="' + esc(c.name) + '"><span data-split>' + esc(c.name) + '</span></h1>' +
          '<p class="cv-role" data-rise>' + cvTxt(c.role) + '</p>' +
          '<ul class="cv-fields" data-rise>' + c.fields.map(function (f) { return '<li>' + cvTxt(f) + '</li>'; }).join('') + '</ul>' +
          '<div class="cv-act" data-rise>' + cvButton(c, D) + '<span class="cv-act__n">' + cvTxt(c.note) + '</span></div>' +
          '<dl class="cv-facts" data-rise>' +
            '<div><dt>' + esc(c.facts.phone[0]) + '</dt><dd>' + out(k.tel, ltr(k.phone)) + '</dd></div>' +
            '<div><dt>' + esc(c.facts.email[0]) + '</dt><dd>' + out('mailto:' + k.email, ltr(k.email)) + '</dd></div>' +
            '<div><dt>LinkedIn</dt><dd>' + out(D.linkedin, ltr('/in/abdelmoneimdiab')) + '</dd></div>' +
            '<div><dt>' + esc(c.facts.address[0]) + '</dt><dd>' + cvTxt(c.facts.address[1]) + '</dd></div>' +
            '<div><dt>' + esc(c.facts.born[0]) + '</dt><dd>' + ltr(c.facts.born[1]) + '</dd></div>' +
          '</dl>' +
        '</header>' +
        sec('profile', c.h.profile, '<p class="cv-lead" data-cvw>' + cvTxt(c.profile) + '</p>' + c.more.map(function (m) { return '<p class="cv-more" data-cvr>' + cvTxt(m) + '</p>'; }).join('') +
          '<ul class="cv-nums">' + c.nums.map(function (n) { return '<li data-cvr><b dir="ltr"><span data-cvn="' + n[0] + '">' + n[0] + '</span>' + n[1] + '</b><span>' + esc(n[2]) + '</span></li>'; }).join('') + '</ul>') +
        sec('work', c.h.work, '<ol class="cv-jobs"><li class="cv-rail" aria-hidden="true"><i></i></li>' + c.jobs.map(function (j) {
          return '<li class="cv-job' + (j.now ? ' is-now' : '') + '"><i class="cv-job__dot" aria-hidden="true"></i><div data-cvr>' + place(j) + title(j) + (j.also ? '<div class="cv-job__also">' + place(j.also) + title(j.also) + '</div>' : '') + '</div>' +
            '<ul class="cv-job__pts">' + j.points.map(function (x) { return '<li data-cvr>' + cvTxt(x) + '</li>'; }).join('') + '</ul></li>';
        }).join('') + '</ol>') +
        sec('skills', c.h.skills, c.skills.map(function (g) {
          return '<div class="cv-skill"><h3 data-cvr>' + cvTxt(g[0]) + '</h3><ul>' + g[1].map(function (x) { return '<li data-cvr>' + cvTxt(x) + '</li>'; }).join('') + '</ul></div>';
        }).join('')) +
        sec('edu', c.h.edu, '<div class="cv-line" data-cvr><b>' + esc(c.edu[0]) + '</b><span>' + esc(c.edu[1]) + '</span><time>' + ltr(c.edu[2]) + '</time></div>') +
        sec('langs', c.h.langs, c.langs.map(function (l) { return '<div class="cv-line" data-cvr><b>' + esc(l[0]) + '</b><span>' + cvTxt(l[1]) + '</span></div>'; }).join('')) +
        sec('certs', c.h.certs, D.certs.map(function (t) {
          var inner = '<b lang="en" dir="ltr">' + esc(t[0]) + '</b><span><bdi dir="ltr" lang="en">' + esc(t[1]) + '</bdi>' + (t[4] ? ' · ' + esc(c.id) + ' <bdi dir="ltr">' + esc(t[4]) + '</bdi>' : '') + '</span>' + (t[2] ? '<time>' + cvTxt(t[2][lang] || t[2].en) + '</time>' : '');
          return t[3] ? '<a class="cv-line cv-line--a" href="' + esc(t[3]) + '" target="_blank" rel="noopener" data-cvr>' + inner + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8.5 7H17v8.5"/></svg><span class="sr-only">' + esc(c.see) + '</span></a>' : '<div class="cv-line" data-cvr>' + inner + '</div>';
        }).join('')) +
        '<footer class="cv-end"><h2 class="cv-end__t" data-cvr>' + cvTxt(c.h.end) + '</h2>' +
          '<div class="cv-end__l" data-cvr>' + out(D.site, ltr('www.abdelmoneimdiab.com')) + out(D.behance, ltr('behance.net/bodadiab')) + out('mailto:' + k.email, ltr(k.email)) + out(k.tel, ltr(k.phone)) + '</div>' +
          '<div data-cvr>' + cvButton(c, D) + '</div></footer>' +
      '</article><div class="cv-print" aria-hidden="true" hidden></div>';
  }
  function bindCv() {
    var page = $('#cvPage', view), dead = false;
    if (!page) return;
    cleanups.push(function () { dead = true; });
    // printing: the A4 sheet, fetched once the page itself is up
    var idle = setTimeout(function () {
      fetch('/assets/cv/sheet.htm').then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
        var box = $('.cv-print', view); if (dead || !box || !html) return;
        box.innerHTML = html; box.hidden = false;
        if (document.fonts && document.fonts.load) { document.fonts.load("9pt 'CV Sans'"); document.fonts.load("700 9pt 'CV Sans'"); }
      }, function () {});
    }, 1500);
    cleanups.push(function () { clearTimeout(idle); });
    if (!motion) return;
    // the first paragraph arrives word by word, the rest in small steps as each part comes up the screen
    var lead = $('[data-cvw]', page);
    if (lead) {
      var sp = Split && lang === 'en' ? new Split(lead, { type: 'words' }) : null;
      if (sp) cleanups.push(function () { sp.revert(); });
      wwIn(sp ? sp.words : [lead], 'copy', lead);
    }
    var items = $$('[data-cvr]', page);
    G.set(items, { autoAlpha: 0, y: 18 });
    var made = ST.batch(items, { start: 'top 90%', once: true, onEnter: function (b) { G.to(b, { autoAlpha: 1, y: 0, duration: .8, ease: M.ui, stagger: .055, clearProps: 'transform,opacity,visibility' }); } });
    cleanups.push(function () { made.forEach(function (t) { t.kill(); }); });
    // the timeline: its line follows the reading, each role lights its dot as the line gets there
    var jobs = $('.cv-jobs', page), line = $('.cv-rail i', page);
    var draw = G.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: jobs, start: 'top 62%', end: 'bottom 62%', scrub: .4 } });
    cleanups.push(function () { draw.kill(); });
    $$('.cv-job', jobs).forEach(function (j) { var t = ST.create({ trigger: j, start: 'top 62%', onToggle: function (s) { if (s.isActive || s.progress === 1) j.classList.add('is-read'); }, onLeaveBack: function () { j.classList.remove('is-read'); } }); cleanups.push(function () { t.kill(); }); });
    $$('[data-cvn]', page).forEach(function (n) {
      var end = +n.getAttribute('data-cvn'); if (end < 5) return;
      var o = { v: 0 }, t = ST.create({ trigger: n, start: 'top 90%', once: true, onEnter: function () { G.to(o, { v: end, duration: 1.4, ease: M.ui, onUpdate: function () { n.textContent = Math.round(o.v); } }); } });
      cleanups.push(function () { t.kill(); G.killTweensOf(o); });
    });
  }
  function cvLink(cls) { return '<a class="' + cls + '" href="#/cv">' + CV_T[lang === 'ar' ? 'ar' : 'en'] + '</a>'; }

  var FORM_T = {
    en: {
      title: 'Send a message', intro: 'Tell me about the project. I reply from ',
      name: 'Name', email: 'Email', phone: 'Phone', service: 'Service', serviceNone: 'Choose a service', optional: 'optional', message: 'Message',
      services: { identity: 'Brand Identity', motion: 'Motion & Video', direction: 'Art Direction', campaign: 'Creative Campaign', other: 'Other' },
      send: 'Send message', sending: 'Sending…',
      ok: 'Thank you. Your message is in, and I’ll reply to your email soon.',
      fail: 'The message didn’t go through. Please try again, or email me at ',
      rate: 'Too many messages in a short time. Please try again in a few minutes, or email me at ',
      errName: 'Please enter your name.', errEmail: 'Please enter a valid email address.', errPhone: 'Please enter a valid phone number.', errMessage: 'Please write a message.'
    },
    ar: {
      title: 'ابعتلي رسالة', intro: 'احكيلي عن المشروع، وهرد عليك من ',
      name: 'الاسم', email: 'البريد الإلكتروني', phone: 'رقم التليفون', service: 'نوع الخدمة', serviceNone: 'اختار الخدمة', optional: 'اختياري', message: 'الرسالة',
      services: { identity: 'هوية بصرية', motion: 'موشن وفيديو', direction: 'إدارة فنية', campaign: 'حملة إبداعية', other: 'حاجة تانية' },
      send: 'ابعت الرسالة', sending: 'بتتبعت…',
      ok: 'شكرًا، رسالتك وصلت. هرد عليك على إيميلك قريب.',
      fail: 'الرسالة ما اتبعتتش. جرّب تاني، أو ابعتلي على ',
      rate: 'اتبعت رسايل كتير في وقت قصير. جرّب تاني بعد شوية، أو ابعتلي على ',
      errName: 'اكتب اسمك.', errEmail: 'اكتب بريد إلكتروني صحيح.', errPhone: 'اكتب رقم تليفون صحيح.', errMessage: 'اكتب رسالتك.'
    }
  };
  var SERVICE_KEYS = ['identity', 'motion', 'direction', 'campaign', 'other'];
  function contactFormHtml(c) {
    var f = FORM_T[lang] || FORM_T.en;
    var intro = esc(f.intro) + '<bdi dir="ltr">' + esc(c.email) + '</bdi>.';
    var field = function (id, label, input, note) {
      return '<div class="cform__field cform__field--' + id + '">' +
        '<label class="cform__label" for="cf-' + id + '">' + esc(label) + (note ? ' <span class="cform__opt">(' + esc(note) + ')</span>' : '') + '</label>' +
        input + '<p class="cform__err" id="cf-' + id + '-err" aria-live="polite"></p></div>';
    };
    return '' +
      '<form class="cform" id="contactForm" novalidate data-rise>' +
        '<div class="cform__top"><h2 class="cform__title">' + esc(f.title) + '</h2>' +
          '<p class="cform__count" aria-live="polite"><bdi dir="ltr"><span class="cform__n">1</span> / 3</bdi></p></div>' +
        '<p class="cform__intro">' + intro + '</p>' +
        '<div class="cform__steps">' +
          '<fieldset class="cform__step is-on" data-step="1"><legend class="sr-only">1 / 3</legend><div class="cform__grid">' +
            field('name', f.name, '<input class="cform__input" id="cf-name" name="name" type="text" autocomplete="name" autocapitalize="words" enterkeyhint="next" maxlength="120" required aria-describedby="cf-name-err">') +
            field('email', f.email, '<input class="cform__input" id="cf-email" name="email" type="email" dir="ltr" autocomplete="email" inputmode="email" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" maxlength="200" required aria-describedby="cf-email-err">') +
          '</div></fieldset>' +
          '<fieldset class="cform__step" data-step="2" hidden><legend class="cform__label cform__need">' + esc((CHAT_T[lang] || CHAT_T.en).need) + ' <span class="cform__opt">(' + esc(f.optional) + ')</span></legend>' +
            '<div class="cform__chips" role="radiogroup">' + SERVICE_KEYS.map(function (k) {
              return '<label class="cform__chip"><input type="radio" name="service" value="' + k + '"><i aria-hidden="true"></i>' + esc(f.services[k]) + '</label>';
            }).join('') + '</div>' +
            '<div class="cform__grid">' + field('phone', f.phone, '<input class="cform__input" id="cf-phone" name="phone" type="tel" dir="ltr" autocomplete="tel" inputmode="tel" enterkeyhint="next" maxlength="30" aria-describedby="cf-phone-err">', f.optional) + '</div>' +
          '</fieldset>' +
          '<fieldset class="cform__step" data-step="3" hidden><legend class="sr-only">3 / 3</legend><div class="cform__grid">' +
            field('message', f.message, '<textarea class="cform__input cform__area" id="cf-message" name="message" rows="5" maxlength="5000" required aria-describedby="cf-message-err"></textarea>') +
          '</div></fieldset>' +
        '</div>' +
        // honeypot: hidden from people and screen readers; bots that fill it are dropped by the server
        '<div class="cform__hp" aria-hidden="true"><label for="cf-website">Website</label><input id="cf-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>' +
        '<div class="cform__actions">' +
          '<button class="cform__back" type="button" hidden>' + esc((CHAT_T[lang] || CHAT_T.en).back) + '</button>' +
          '<button class="btn cform__next" type="button"><span class="btn__glyph" aria-hidden="true"></span><span>' + esc((CHAT_T[lang] || CHAT_T.en).next) + '</span></button>' +
          '<button class="btn cform__send" type="submit" hidden><span class="btn__glyph" aria-hidden="true"></span><span class="cform__sendLabel">' + esc(f.send) + '</span></button>' +
          '<p class="cform__status" role="status" aria-live="polite"></p>' +
        '</div>' +
      '</form>';
  }
  function bindChat() {
    $$('.fit__q', view).forEach(function (q) {
      q.addEventListener('click', function () {
        var open = q.getAttribute('aria-expanded') !== 'true';
        q.setAttribute('aria-expanded', String(open));
        q.parentNode.classList.toggle('is-open', open);
      });
    });
    var p = $('.lrows__pause', view), rows = $('.lrows', view);
    if (p && rows) p.addEventListener('click', function () {
      var on = !rows.classList.contains('is-paused');
      rows.classList.toggle('is-paused', on);
      p.setAttribute('aria-pressed', String(on));
      p.setAttribute('aria-label', p.getAttribute(on ? 'data-off' : 'data-on'));
    });
  }
  function bindContactForm() {
    var form = $('#contactForm', view);
    if (!form) return;
    var f = FORM_T[lang] || FORM_T.en, opened = Date.now(), busy = false;
    var btn = $('.cform__send', form), label = $('.cform__sendLabel', form), status = $('.cform__status', form);
    var mailLink = function () { return '<a class="u" href="mailto:' + esc(S.contact.email) + '"><bdi dir="ltr">' + esc(S.contact.email) + '</bdi></a>'; };
    var setErr = function (id, msg) {
      var input = $('#cf-' + id, form), out = $('#cf-' + id + '-err', form);
      out.textContent = msg || '';
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      input.closest('.cform__field').classList.toggle('is-error', !!msg);
    };
    var check = function () {
      var name = form.name.value.trim(), email = form.email.value.trim(), msg = form.message.value.trim(), first = null;
      setErr('name', name ? '' : f.errName); if (!name) first = first || 'name';
      var okMail = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i.test(email);
      setErr('email', okMail ? '' : f.errEmail); if (!okMail) first = first || 'email';
      var phone = form.phone.value.trim(), digits = phone.replace(/\D/g, '');
      var okPhone = !phone || (/^\+?[\d\s().-]+$/.test(phone) && digits.length >= 7 && digits.length <= 15);
      setErr('phone', okPhone ? '' : f.errPhone); if (!okPhone) first = first || 'phone';
      setErr('message', msg.length >= 2 ? '' : f.errMessage); if (msg.length < 2) first = first || 'message';
      return first;
    };
    ['name', 'email', 'phone', 'message'].forEach(function (id) {
      $('#cf-' + id, form).addEventListener('input', function () { if ($('#cf-' + id, form).hasAttribute('aria-invalid')) check(); });
    });
    // three steps: who you are, what you need, the message (each step checks only its own fields)
    var step = 1, steps = $$('.cform__step', form), nextB = $('.cform__next', form), backB = $('.cform__back', form), num = $('.cform__n', form);
    var STEP_FIELDS = { 1: ['name', 'email'], 2: ['phone'], 3: ['message'] };
    var goStep = function (n) {
      step = n;
      steps.forEach(function (s) {
        var on = +s.getAttribute('data-step') === n;
        s.hidden = !on; s.classList.toggle('is-on', on);
        if (on && motion) G.fromTo(s, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .45, ease: 'power3.out', clearProps: 'all' });
      });
      num.textContent = n;
      backB.hidden = n === 1; nextB.hidden = n === 3; btn.hidden = n !== 3;
      var first = $('.cform__step.is-on input:not([type=radio]), .cform__step.is-on textarea', form);
      if (first && n !== 1) first.focus({ preventScroll: true });
    };
    nextB.addEventListener('click', function () {
      var bad = check(); // shows only this step's errors
      var mine = STEP_FIELDS[step];
      ['name', 'email', 'phone', 'message'].forEach(function (id) { if (mine.indexOf(id) === -1) setErr(id, ''); });
      if (bad && mine.indexOf(bad) !== -1) { $('#cf-' + bad, form).focus(); return; }
      if (step < 3) goStep(step + 1);
    });
    backB.addEventListener('click', function () { if (step > 1) goStep(step - 1); });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && step < 3 && e.target.tagName === 'INPUT') { e.preventDefault(); nextB.click(); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      status.className = 'cform__status';
      status.textContent = '';
      var bad = check();
      if (bad) {
        var at = bad === 'name' || bad === 'email' ? 1 : bad === 'phone' ? 2 : 3;
        if (at !== step) goStep(at);
        $('#cf-' + bad, form).focus(); return;
      }
      busy = true;
      form.classList.add('is-busy');
      btn.disabled = true;
      label.textContent = f.sending;
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.value, email: form.email.value, phone: form.phone.value, service: (form.querySelector('input[name=service]:checked') || {}).value || '',
          message: form.message.value, website: form.website.value, t: Date.now() - opened,
          locale: lang === 'ar' ? 'ar' : 'en'
        })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { status: r.status, d: d }; });
      }).then(function (x) {
        if (x.status === 200 && x.d.ok) {
          form.reset();
          goStep(1);
          status.className = 'cform__status is-ok';
          status.textContent = f.ok;
          return;
        }
        if (x.status === 422 && x.d.fields) { check(); }
        status.className = 'cform__status is-fail';
        status.innerHTML = esc(x.status === 429 ? f.rate : f.fail) + mailLink() + '.';
      }).catch(function () {
        status.className = 'cform__status is-fail';
        status.innerHTML = esc(f.fail) + mailLink() + '.';
      }).then(function () {
        busy = false;
        form.classList.remove('is-busy');
        btn.disabled = false;
        label.textContent = f.send;
      });
    });
  }

  /* ---------- work: type + company filter ---------- */
  // the type shown: the one in the address, else the first type that has work (for the chosen company)
  function workState() {
    var tabs = workTabs(), co = current.co && workCoById(current.co) ? current.co : '';
    var tab = current.param && tabs.indexOf(current.param) !== -1 ? current.param : null;
    if (!tab) tab = tabs.filter(function (k) { return workItems(k, co).length; })[0] || tabs[0];
    return { tab: tab, co: co };
  }
  function workHash(tab, co) { return '#/work/' + tab + (co ? '/' + co : ''); }
  // client work or one collection: the address says which, the two never show together
  function setWorkMode(animate) {
    var key = collOf(current.param) ? current.param : '', coll = $('[data-wmode="coll"]', view), was = coll.getAttribute('data-key') || '';
    $$('.wmode', view).forEach(function (a) { if (a.getAttribute('data-mode') === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (was === key && coll.hasAttribute('data-key')) return key;
    coll.setAttribute('data-key', key);
    $$('[data-wmode]', view).forEach(function (el) { el.hidden = (el === coll) !== !!key; });
    coll.innerHTML = key ? collHtml(key) : '';
    if (key) bindFilms(coll);
    if (animate && motion) G.fromTo($$('[data-wmode]:not([hidden])', view), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .32, ease: 'power3.out', clearProps: 'all' });
    if (ST) ST.refresh();
    return key;
  }
  function updateWork(animate) {
    var box = $('#workSections');
    if (!box) return;
    var had = !!($('[data-wmode="coll"]', view).getAttribute('data-key'));
    if (setWorkMode(animate)) return;
    if (had && animate) animate = false;   // coming back from a collection: the whole block already fades in
    var st = workState();
    var paint = function () {
      workTriggers.splice(0).forEach(function (s) { s.kill(); }); // only the grid's own triggers (keep the orbit's)
      cursor.classList.remove('is-label');
      releasePreviews(box);
      box.innerHTML = tabHtml(st.tab, st.co);
      bindItems(box);
      bindMore(box);
      setFilterState(animate);
      revealItems(box);
      if (ST) ST.refresh();
    };
    if (animate && motion) {
      G.to(box, { autoAlpha: 0, y: 16, duration: M.fast, ease: M.exit, onComplete: function () {
        paint();
        G.fromTo(box, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: M.short, ease: M.ui, clearProps: 'all' });
      } });
    } else paint();
  }

  function setFilterState(animate) {
    var st = workState();
    var btns = $$('.filters button[data-filter]', view);
    var bar = $('.work .filters__bar', view);
    btns.forEach(function (b) {
      var k = b.getAttribute('data-filter'), n = workItems(k, st.co).length;
      b.setAttribute('aria-pressed', String(k === st.tab));
      b.disabled = !n;
      var sup = b.querySelector('sup'); if (sup) sup.textContent = n;
    });
    $$('.wco', view).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-co') === st.co)); });
    var on = $('.filters button[aria-pressed="true"]', view);
    if (!on || !bar) return;
    var x = on.offsetLeft, w = on.offsetWidth, y = on.offsetTop + on.offsetHeight - 2;
    if (motion && animate) G.to(bar, { x: x, y: y, width: w, duration: M.base, ease: M.out });
    else if (G) G.set(bar, { x: x, y: y, width: w });
    else { bar.style.transform = 'translate(' + x + 'px,' + y + 'px)'; bar.style.width = w + 'px'; }
  }

  /* ---------- binding ---------- */
  function bindView() {
    fitAll(view); if (document.fonts) document.fonts.ready.then(function () { fitAll(); });
    if (current.name === 'work') { bindWork(); if (motion) workMotion(); updateWork(false); }
    if (current.name === 'experience') bindJobs();
    if (current.name === 'studio') bindStudio();
    if (current.name === 'contact') { bindContactForm(); bindChat(); }
    if (current.name === 'home') {
      bindHome();
      buildPeers();
      bindGroups();
      bindLogoLoad();
      $$('.co-chip[data-company]', view).forEach(function (row) {
        row.addEventListener('click', function () {
          startMorph(row);
          location.hash = '#/client/' + row.getAttribute('data-company');
        });
      });
    }
    if (current.name === 'client') bindCompany();
    if (current.name === 'identity') bindIdentity();
    if (current.name === 'campaign') bindCampaign();
    if (current.name === 'campaign' || current.name === 'work') bindRing();
    var campMore = $('[data-camp-more]', view);
    if (campMore) campMore.addEventListener('click', function () {
      var rest = $$('.crow[hidden]', campMore.parentNode); rest.forEach(function (r) { r.hidden = false; }); campMore.remove();
      if (rest[0]) $('.crow__btn', rest[0]).focus({ preventScroll: true });
      if (motion) wwIn(rest, 'parent', 0, G.timeline());
      if (ST) ST.refresh(); if (lenis) lenis.resize();
    });
    if (current.name === 'cv') bindCv();
    if (current.name === 'home') { bindFresh(); bindKit(); }
    bindPreviews(view);
    if (current.name === 'rig') bindRig();
    // Issuer logos come from the issuer's site icon; if it fails, the initial underneath stays visible.
    bindCertsStrip();
    $$('.cert__logo img', view).forEach(function (img) {
      img.addEventListener('error', function () { img.remove(); }, { once: true });
    });
    bindMagnetic(view);
    bindCursorTargets(view);
  }


  /* YouTube previews: a card whose piece is on YouTube plays it muted and looping while it is on screen
     (at most MAX_PREVIEWS at once, never with reduced motion or data saver); off screen the player is removed and
     the poster stays. Cards that are on screen while every slot is busy wait in `previewWant` and start as soon as
     a slot frees. Players start loading a little before the card reaches the screen, and the player API is fetched
     as soon as a page has YouTube cards. Clicking the card opens the viewer, which plays it from the start with sound. */
  var previewIO = null, previewOn = [], previewWant = [];
  // a desktop grid shows up to 8 cards at once; phones show 1–2, and 4 players is plenty there
  var MAX_PREVIEWS = window.matchMedia('(min-width: 1024px)').matches ? 8 : 4;
  var previewsAllowed = !reduce && !(navigator.connection && navigator.connection.saveData);
  // The YouTube player API is loaded only when the first preview is needed.
  var ytReady = null;
  function loadYT() {
    if (ytReady) return ytReady;
    ytReady = new Promise(function (res, rej) {
      if (window.YT && window.YT.Player) { res(window.YT); return; }
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (prev) prev(); res(window.YT); };
      var sc = document.createElement('script');
      sc.src = 'https://www.youtube.com/iframe_api';
      sc.onerror = function () { ytReady = null; rej(); };
      document.head.appendChild(sc);
    });
    return ytReady;
  }
  var TOUCH = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  function previewStop(media) {
    clearTimeout(media._ytShow);
    if (media._yt) { try { media._yt.destroy(); } catch (e) {} media._yt = null; }
    var f = media.querySelector('.yt-preview');
    if (f) f.parentNode.removeChild(f);
    media.classList.remove('is-previewing');
    var was = previewOn.length;
    previewOn = previewOn.filter(function (m) { return m !== media; });
    if (previewOn.length < was) previewNext();
  }
  // A slot freed: start the next card that is still on screen and waiting.
  function previewNext() {
    previewWant = previewWant.filter(function (m) { return document.contains(m) && !m._yt && previewOn.indexOf(m) === -1; });
    if (previewWant.length && previewOn.length < MAX_PREVIEWS) {
      var m = previewWant.shift();
      previewStart(m, m.getAttribute('data-yt'));
    }
  }
  function previewStart(media, id) {
    previewOn = previewOn.filter(function (m) { return document.contains(m); });
    if (media._yt || previewOn.indexOf(media) !== -1) return;
    if (previewOn.length >= MAX_PREVIEWS) { if (previewWant.indexOf(media) === -1) previewWant.push(media); return; }
    previewWant = previewWant.filter(function (m) { return m !== media; });
    previewOn.push(media);
    loadYT().then(function (YT) {
      if (!document.contains(media) || previewOn.indexOf(media) === -1 || media._yt) return;
      var slot = document.createElement('div');
      slot.className = 'yt-preview';
      media.appendChild(slot);
      media._yt = new YT.Player(slot, {
        videoId: id, host: 'https://www.youtube-nocookie.com',
        // no loop/playlist vars: with them YouTube refuses many videos (error 150); the loop is done in onStateChange
        playerVars: { autoplay: 1, mute: 1, controls: 0, playsinline: 1, rel: 0, modestbranding: 1, iv_load_policy: 3, disablekb: 1, fs: 0 },
        events: {
          onReady: function (e) {
            var f = e.target.getIframe();
            f.classList.add('yt-preview'); f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
            e.target.mute(); e.target.playVideo();
          },
          // reveal only once it is really playing, after YouTube's own title overlay has faded
          onStateChange: function (e) {
            if (e.data === 0) { e.target.seekTo(0, true); e.target.playVideo(); return; }
            if (e.data === 2) { clearTimeout(media._ytShow); media.classList.remove('is-previewing'); return; }
            if (e.data === 1 && !media.classList.contains('is-previewing')) {
              clearTimeout(media._ytShow);
              // touch screens: YouTube shows its own pause button for the first seconds, so the poster stays on longer
              media._ytShow = setTimeout(function () { media.classList.add('is-previewing'); }, TOUCH ? 3200 : 1600);
            }
          },
          onError: function () { media.setAttribute('data-yt-failed', ''); previewStop(media); }
        }
      });
    }).catch(function () { previewOn = previewOn.filter(function (m) { return m !== media; }); });
  }
  // Before a grid is repainted (Work filter, company tab): stop its players and stop watching its old cards.
  function releasePreviews(box) {
    if (!box) return;
    $$('[data-yt]', box).forEach(function (m) { if (previewIO) previewIO.unobserve(m); previewStop(m); });
  }
  function bindPreviews(ctx) {
    if (!previewsAllowed || !('IntersectionObserver' in window)) return;
    if (!previewIO) {
      previewIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var media = en.target, id = media.getAttribute('data-yt');
          if (en.isIntersecting && !media.hasAttribute('data-yt-failed')) previewStart(media, id);
          else { previewWant = previewWant.filter(function (m) { return m !== media; }); previewStop(media); }
        });
      }, { rootMargin: '150px 0px', threshold: 0 });
      cleanups.push(function () { previewIO.disconnect(); previewIO = null; previewOn = []; previewWant = []; });
    }
    $$('[data-project]', ctx || view).forEach(function (card) {
      var p = projectById(card.getAttribute('data-project'));
      var media = card.classList.contains('wcard__media') ? card : card.querySelector('.item__media, .fresh__media');
      if (!p || !p.youtube || !media || media.hasAttribute('data-yt')) return;
      media.setAttribute('data-yt', p.youtube);
      loadYT().catch(function () {});
      previewIO.observe(media);
    });
  }

  function bindItems(ctx) {
    bindFilms(ctx); bindScreens(ctx);
    bindPreviews(ctx);
    $$('.item[data-project]', ctx).forEach(function (el) {
      el.addEventListener('click', function () { openViewer(el.getAttribute('data-project'), el); });
    });
    $$('.item[data-project] .item__media img', ctx).forEach(function (img) {
      var p = projectById(img.closest('.item').getAttribute('data-project'));
      img.addEventListener('error', function onErr() {
        if (p && p.drive && img.src.indexOf('drive.google.com') === -1) { img.src = driveThumb(p); return; }
        img.removeEventListener('error', onErr);
        img.style.visibility = 'hidden';
      });
    });
    bindCursorTargets(ctx);
  }

  /* ---------- Work preloader (owner, 2026-12-12) ----------
     An emerald flow line: particles and a light pulse travel left to right and light up three marks (an AI spark, an
     arch, a workstation). Meanwhile /work is rendered behind it and its first assets load: fonts, the posters of the
     first client frames, the YouTube player API (the Shorts below autoplay through it). It leaves when they are
     ready, after at least 1.4 s (one full pass) and at most 3.5 s. Without motion (reduced motion / no GSAP) the
     page shows at once. */
  var preOn = false, preTl = null, preToken = 0;
  var PRE_MIN = 1400, PRE_MAX = 3500, PRE_PASS = 1.25;
  function preBuild(el) {
    var parts = $('.wpre__parts', el);
    // which mark is which (brand names, the same in both languages) and the other AI tools from the Toolkit list
    var labs = [['Claude', 'Anthropic'], ['Antigravity', 'Google'], [lang === 'ar' ? 'جهاز الذكاء الاصطناعي' : 'Local AI workstation', '']];
    $('.wpre__labels', el).innerHTML = labs.map(function (l, i) {
      return '<span class="wpre__lab" style="--x:' + [20, 50, 80][i] + '%"><b>' + esc(l[0]) + '</b>' + (l[1] ? '<i>' + esc(l[1]) + '</i>' : '') + '</span>';
    }).join('');
    var tools = ((S.tools && S.tools.ai) || []).filter(function (x) { return !/claude/i.test(x.name); });
    $('.wpre__tools', el).innerHTML = tools.map(function (x) { return '<span>' + esc(x.name) + '</span>'; }).join('<i aria-hidden="true"></i>');
    if (parts.childNodes.length) return;
    var ns = 'http://www.w3.org/2000/svg', html = '';
    for (var i = 0; i < 16; i++) html += '<circle class="wpre__p" cx="40" cy="' + (110 + (Math.random() * 14 - 7)).toFixed(1) + '" r="' + (1 + Math.random() * 1.6).toFixed(1) + '"/>';
    parts.innerHTML = html;
  }
  function preRun(el) {
    var nodes = $$('.wpre__node', el), parts = $$('.wpre__p', el), pulse = $('.wpre__pulse', el);
    G.set(el, { autoAlpha: 1 });
    G.set(['.wpre__stage', '.wpre__tools'], { autoAlpha: 1, scale: 1 });
    G.set('.wpre__base', { scaleX: 0, transformOrigin: '0% 50%' });
    G.set(nodes, { autoAlpha: 0, y: 8 });
    G.set($$('.wpre__halo', el), { autoAlpha: 0, scale: .6, transformOrigin: '50% 50%' });
    G.set(pulse, { x: 0 });
    var tl = G.timeline();
    var labs = $$('.wpre__lab', el), tools = $$('.wpre__tools span', el);
    G.set(labs, { autoAlpha: 0, y: 6 });
    G.set(tools, { autoAlpha: 0, y: 6 });
    tl.to('.wpre__base', { scaleX: 1, duration: .55, ease: 'expo.out' }, 0)
      .to(nodes, { autoAlpha: .55, y: 0, duration: .5, ease: 'power3.out', stagger: .06 }, .05)
      .to(labs, { autoAlpha: .5, y: 0, duration: .5, ease: 'power3.out', stagger: .06 }, .12)
      .to(tools, { autoAlpha: .35, y: 0, duration: .45, ease: 'power3.out', stagger: .05 }, .3);
    // one pass: constant speed (linear) so each mark lights exactly when the pulse reaches it
    var pass = G.timeline({ repeat: -1 });
    pass.fromTo(pulse, { x: 0 }, { x: 1120, duration: PRE_PASS, ease: 'none' }, 0);
    tools.forEach(function (t, i) {
      var at = .1 + i * (PRE_PASS - .4) / Math.max(1, tools.length - 1);
      pass.to(t, { autoAlpha: 1, duration: .16, ease: 'power2.out' }, at).to(t, { autoAlpha: .35, duration: .5, ease: 'power2.out' }, at + .2);
    });
    nodes.forEach(function (n, ni) {
      var at = (+n.getAttribute('data-x') + 160 - 40) / 1120 * PRE_PASS - .06;
      if (labs[ni]) pass.to(labs[ni], { autoAlpha: 1, duration: .18, ease: 'power2.out' }, at).to(labs[ni], { autoAlpha: .5, duration: .6, ease: 'power2.out' }, at + .35);
      var halo = $('.wpre__halo', n), ico = $('.wpre__ico', n);
      pass.to(n, { autoAlpha: 1, duration: .18, ease: 'power2.out' }, at)
          .to(halo, { autoAlpha: 1, scale: 1, duration: .22, ease: 'power2.out' }, at)
          .to(ico, { scale: 1.06, transformOrigin: '50% 50%', duration: .18, ease: 'power2.out' }, at)
          .to(ico, { scale: 1, duration: .5, ease: 'power3.out' }, at + .18)
          .to(halo, { autoAlpha: 0, scale: 1.15, duration: .6, ease: 'power2.out' }, at + .22)
          .to(n, { autoAlpha: .55, duration: .6, ease: 'power2.out' }, at + .3);
    });
    parts.forEach(function (p, i) {
      var d = .9 + Math.random() * .7;
      pass.fromTo(p, { attr: { cx: 40 }, autoAlpha: 0 }, { attr: { cx: 960 }, duration: d, ease: 'none' }, (i / parts.length) * PRE_PASS * .9)
          .to(p, { autoAlpha: .9, duration: .15, ease: 'none' }, (i / parts.length) * PRE_PASS * .9)
          .to(p, { autoAlpha: 0, duration: .2, ease: 'none' }, (i / parts.length) * PRE_PASS * .9 + d - .2);
    });
    tl.add(pass, .2);
    return tl;
  }
  // what /work needs before it is shown: fonts, the first client posters, the YouTube player API
  function workReady() {
    var waits = [];
    if (document.fonts) waits.push(document.fonts.ready);
    $$('.wcard__media img', view).slice(0, 4).forEach(function (img) {
      img.loading = 'eager';
      waits.push(img.decode ? img.decode().catch(function () {}) : Promise.resolve());
    });
    if ($('[data-project]', view)) waits.push(loadYT().catch(function () {}));
    return Promise.all(waits);
  }
  function workPreload(r) {
    var el = $('#wpre'), token = ++preToken, t0 = Date.now(), first = !current;
    if (!el) { show(r); enter(r); return; }
    preBuild(el);
    el.hidden = false; preOn = true; busy = true;
    if (preTl) preTl.kill();
    G.set(el, { autoAlpha: first ? 1 : 0 });
    preTl = preRun(el);
    var go = function () {
      if (token !== preToken) return;
      show(r);           // /work renders behind the overlay and starts loading
      var done = false;
      var leave = function () {
        if (done || token !== preToken) return; done = true;
        var wait = Math.max(0, PRE_MIN - (Date.now() - t0));
        setTimeout(function () {
          if (token !== preToken) return;
          enter(r);
          G.to(['.wpre__stage', '.wpre__tools'], { autoAlpha: 0, scale: .985, duration: .45, ease: 'power2.out' });
          G.to(el, { autoAlpha: 0, duration: .6, ease: 'power2.out', delay: .1, onComplete: function () {
            if (token !== preToken) return;
            if (preTl) { preTl.kill(); preTl = null; }
            el.hidden = true; preOn = false; busy = false;
          } });
        }, wait);
      };
      workReady().then(leave);
      setTimeout(leave, Math.max(0, PRE_MAX - (Date.now() - t0)));
    };
    if (first) go();
    else G.to(el, { autoAlpha: 1, duration: .35, ease: 'power2.out', onComplete: go });
  }
  // a new page asked for while the preloader is up: drop it at once
  function preCancel() {
    preToken++;
    var el = $('#wpre');
    if (preTl) { preTl.kill(); preTl = null; }
    if (el) { G.killTweensOf(el); el.hidden = true; G.set(el, { autoAlpha: 0 }); }
    preOn = false; busy = false;
  }

  /* ---------- site-wide motion (owner, 2026-12-12: "the whole site takes the Work motion") ----------
     wolfwhale.com/work values: everything fades up a fraction of an em and un-blurs, power3.out, long and soft.
     label: small names; headline: big type by letter (Arabic by word); copy: paragraphs by word;
     parent: blocks one after another; media: images and videos rise and settle. Scroll reveals start at
     'top 85%' and run once. See ../reference-analysis/wolfwhale-work.md. */
  var WW = {
    label: { y: '0.4em', blur: '0.18em', d: 1.35, st: .07 },
    headline: { y: '0.3em', blur: '0.2em', d: 1.45, st: .022 },
    copy: { y: '0.7em', blur: '0.2em', d: 1.45, st: .028 },
    parent: { y: '0.75em', blur: '0.2em', d: 1.45, st: .11 },
    media: { y: '1.05em', scale: .985, d: 2.05, st: .12 }
  };
  function wwFrom(kind) {
    var k = WW[kind], f = { autoAlpha: 0, y: k.y };
    if (k.blur) f.filter = 'blur(' + k.blur + ')';
    if (k.scale) f.scale = k.scale;
    return f;
  }
  function wwTo(kind, extra) {
    var k = WW[kind], t = { autoAlpha: 1, y: '0em', duration: k.d, ease: 'power3.out', stagger: k.st, clearProps: 'transform,filter' };
    if (k.blur) t.filter = 'blur(0em)';
    if (k.scale) t.scale = 1;
    return Object.assign(t, extra || {});
  }
  // on a timeline at a position, or on scroll (trigger element, once)
  function wwIn(targets, kind, at, tl) {
    if (!targets || (targets.length === 0)) return null;
    if (tl) return tl.fromTo(targets, wwFrom(kind), wwTo(kind), at);
    return G.fromTo(targets, wwFrom(kind), wwTo(kind, { scrollTrigger: { trigger: at, start: 'top 85%', once: true } }));
  }

  /* ---------- one line, never split (owner, 2026-12-12) ----------
     [data-fit]: emails, numbers and single long words keep one line; on a narrow screen their size steps down
     until they fit the space they have (never below 11px). Runs after each page render and on resize. */
  function fitAll(ctx) {
    $$('[data-fit]', ctx || document).forEach(function (el) {
      el.style.fontSize = '';
      var box = el.parentElement, avail = box.clientWidth - (parseFloat(getComputedStyle(box).paddingLeft) || 0) - (parseFloat(getComputedStyle(box).paddingRight) || 0);
      var need = el.scrollWidth;
      if (!avail || need <= avail) return;
      var size = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = Math.max(11, Math.floor(size * avail / need * 0.98 * 10) / 10) + 'px';
    });
  }
  var fitT = 0;
  window.addEventListener('resize', function () { clearTimeout(fitT); fitT = setTimeout(function () { fitAll(); }, 120); });

  /* ---------- entrance animations ---------- */
  function splitHeadings(ctx) {
    var targets = [];
    $$('[data-split]', ctx).forEach(function (el) {
      if (lang === 'en' && Split) {
        var s = new Split(el, { type: 'words, chars' });   // words too: letters alone could wrap in the middle of a word
        cleanups.push(function () { s.revert(); });
        targets.push(s.chars);
      } else {
        targets.push([el]); // Arabic: never split letters (it would break joining); move the whole line.
      }
    });
    return targets;
  }

  function enter(r) {
    if (!motion) { safety(); return; }
    if (!fontsReady) { document.fonts.ready.then(function () { fontsReady = true; if (current === r) enter(r); }); return; }
    var tl = G.timeline({ defaults: { ease: M.out } });
    var lines = splitHeadings(view);
    // Home is the first thing people see: its name arrives quicker than other pages' headings.
    lines.forEach(function (chars, i) { wwIn(chars, 'headline', .24 + i * .12, tl); });
    var rise = $$('[data-rise]', view);
    if (rigMorphing) rise = rise.filter(function (el) { return el.id !== 'rigView'; });   // the robot is landing on it: it stays put
    if (rise.length) wwIn(rise, 'parent', .32, tl);

    if (r.name === 'work' || r.name === 'contact' || r.name === 'experience' || r.name === 'studio') wwEnter(tl);
    if (r.name === 'home') homeMotion(tl);
    if (r.name === 'experience') experienceMotion();
    linesMotion(tl);
    cleanups.push(function () { tl.kill(); });
    safety();
  }

  /* ---------- home: clock, name fit ---------- */
  function bindHome() {
    var clocks = $$('.js-clock', view);
    var tick = function () {
      var now = '';
      try { now = new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Cairo', hour12: false }); } catch (e) {}
      clocks.forEach(function (c) { c.textContent = c.classList.contains('js-clock') ? now.slice(0, 5) : now; });
    };
    tick();
    var iv = setInterval(tick, 1000);
    var onResize = function () { fitName(); };
    window.addEventListener('resize', onResize);
    cleanups.push(function () { clearInterval(iv); window.removeEventListener('resize', onResize); });
    fitName();
    if (document.fonts) document.fonts.ready.then(fitName);
  }

  var glNow = null, heroTop = null, heroFade = [.54, .96, 0, 1];   // the hologram on screen, and where its bottom fade runs in the hero
  // Desktop: the giant name is sized to fill the hero width on one line.
  function fitName() {
    var el = $('#heroName');
    if (!el) return;
    if (STACK_MQ.matches) {
      el.style.removeProperty('--name-size');
      // the longest word fills the line at most: it is never cut, whatever the phone's width
      el.style.fontSize = '';
      var widest = Math.max.apply(null, $$('.hero__word', el).map(function (w) { return w.getBoundingClientRect().width; })), line = el.clientWidth;
      if (widest > line) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * line / widest * .985).toFixed(2) + 'px';
      $('#hero').style.removeProperty('--fig-top'); $('#hero').style.removeProperty('--fig-h');
      $('#hero').style.removeProperty('--fade-a'); $('#hero').style.removeProperty('--fade-b');
      // phones: the portrait starts below the buttons, never under them (owner, 2026-12-12)
      var hero = $('#hero'), copy = $('.hero__copy', hero);
      if (hero && copy) {
        hero.style.minHeight = '';
        var need = copy.offsetTop + copy.offsetHeight + 14 + (parseFloat(getComputedStyle(hero).getPropertyValue('--fig-lift')) || 0), room = hero.offsetHeight - need;
        // short phones: the hero grows a little past the screen so the portrait keeps a real size below the buttons
        if (room < 300) { hero.style.minHeight = (need + 300) + 'px'; room = 300; }
        // the hologram is half as tall again as that room (owner, 2026-12-24): its head stands behind the buttons and the
        // tagline, quieter there, and the full figure below them
        var lift = parseFloat(getComputedStyle(hero).getPropertyValue('--fig-lift')) || 0;
        var tall = Math.min(room * 1.52, hero.clientWidth * 1.46), at = hero.offsetHeight - lift - tall;
        hero.style.setProperty('--fig-max', Math.round(tall) + 'px');
        heroFade = [.62, .97, 0, 1];
        heroTop = [(copy.offsetTop + copy.offsetHeight - at) / tall - .02, (copy.offsetTop + copy.offsetHeight - at) / tall + .09];
        if (glNow) { glNow.fadeHero = heroFade; glNow.topHero = heroTop; }
      }
      holoInk();
      return;
    }
    el.style.fontSize = '';
    el.style.setProperty('--name-size', '100px');
    var avail = el.clientWidth;
    el.style.insetInlineEnd = 'auto';            // shrink to the text to measure it
    var natural = el.offsetWidth;
    el.style.insetInlineEnd = '';
    var size = 100 * avail / natural * .995;
    el.style.setProperty('--name-size', Math.min(size, window.innerHeight * (lang === 'ar' ? .165 : .3)) + 'px');
    // One centred axis (owner, 2026-12-23): name, portrait, copy. The portrait hangs from the lowest ink of the name, so
    // it never covers a letter, and it is as tall as it takes for its middle to meet the copy: it has faded out by then,
    // so the words under it stand on clear canvas.
    var h = $('#hero'), word = $('.hero__word', el), copy = $('.hero__copy', h);
    if (!h || !word || !copy) return;
    var cs = getComputedStyle(el), ctx = document.createElement('canvas').getContext('2d');
    ctx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var m = ctx.measureText(el.textContent), lh = parseFloat(cs.lineHeight), pt = parseFloat(getComputedStyle(word).paddingTop) || 0;
    var base = el.offsetTop + pt + (lh - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
    var ink = base + Math.max(0, m.actualBoundingBoxDescent) + Math.max(8, window.innerHeight * .008);
    // it reaches up behind the name (owner, 2026-12-23): the letters stay in front and the figure is quieter behind them
    // A third bigger than the room between name and copy (owner, 2026-12-24): the head fills the height of the letters and
    // the body goes on behind the tagline at a share of its strength, so the words sit inside the projection.
    var cap = base - m.actualBoundingBoxAscent, top = cap + (ink - cap) * .14, H = Math.min((copy.offsetTop - top) / .585 * 1.3, h.clientWidth * .98);
    var tag = $('.hero__title', copy), low = copy.offsetTop + (tag ? tag.offsetTop + tag.offsetHeight : 60);
    heroFade = [(copy.offsetTop - top) / H - .10, (copy.offsetTop - top) / H + .05, theme() === 'dark' ? .40 : .30, (low - top) / H + .06];
    heroTop = [(ink - top) / H - .035, (ink - top) / H + .03];
    if (glNow) glNow.topHero = heroTop;
    if (glNow) glNow.fadeHero = heroFade;
    h.style.setProperty('--fig-top', Math.round(top) + 'px');
    h.style.setProperty('--fig-h', Math.round(H) + 'px');
    h.style.setProperty('--fade-a', (heroFade[0] * 100).toFixed(1) + '%');
    h.style.setProperty('--fade-b', (heroFade[1] * 100).toFixed(1) + '%');
    holoInk();
  }

  /* The hero's words where the hologram passes behind them (owner, 2026-12-24): a slow emerald and gold interference in
     their own ink, strongest over the middle of the figure and gone at its sides. Every stop of it keeps the contrast of
     plain text on both canvases. The name is one gradient seen through its letters: each letter only holds its own
     offset, so the letters can move (entrance, stretch) and the light stays whole. */
  function holoInk() {
    var name = $('#heroName'), fig = $('#heroSlot'), hero = $('#hero');
    if (!name || !fig || !hero) return;
    var f = fig.getBoundingClientRect(), mid = f.left + f.width * .47, half = f.width * .56;
    var parts = $$('[data-split]', name).reduce(function (a, el) { var c = $$('div', el).filter(function (d) { return !d.firstElementChild; }); return a.concat(c.length ? c : [el]); }, []);
    // whole words before the split, single letters after it: never both at once
    $$('.holo-ink', name).forEach(function (el) { if (parts.indexOf(el) === -1) el.classList.toggle('holo-ink', false); });
    parts.forEach(function (el) {
      var b = el.offsetWidth, x = 0, n = el;
      while (n && n !== hero) { x += n.offsetLeft; n = n.offsetParent; }   // where it rests, whatever is moving it now
      el.classList.add('holo-ink');
      el.style.setProperty('--hx', (mid - hero.getBoundingClientRect().left - x).toFixed(1) + 'px');
      el.style.setProperty('--hw', half.toFixed(1) + 'px');
      el.style.setProperty('--hs', (x * -1).toFixed(1) + 'px');
      if (!b) el.classList.remove('holo-ink');
    });
  }

  /* The name under the mouse (owner, 2026-12-24): letters near the pointer grow tall and push their neighbours aside, each
     on its own soft spring, so the word gives like rubber and swings back when the mouse leaves. Arabic is joined writing:
     whole words stretch there, never letters. */
  function nameStretch() {
    var name = $('#heroName'), hero = $('#hero');
    if (!fine || !name || !hero) return;
    var L = null, on = false, mx = 0, run = false, live = false;
    var read = function () {
      var list = $$('.holo-ink', name); if (!list.length) return null;
      var r0 = name.getBoundingClientRect().left - (+G.getProperty(name, 'x') || 0);
      return list.map(function (el) { var x = 0, n = el; while (n && n !== name) { x += n.offsetLeft; n = n.offsetParent; } return { el: el, x: x + r0, w: el.offsetWidth, s: 0, v: 0 }; });
    };
    var step = function (time, ms) {
      var dt = Math.min(.032, ms / 1000), rest = true, ar = lang === 'ar', nx = +G.getProperty(name, 'x') || 0;
      var reach = ar ? L[0].w * .9 : name.clientWidth * .085;
      L.forEach(function (c) {
        var d = (mx - nx - c.x - c.w / 2) / (ar ? Math.max(c.w * .75, 1) : reach), to = on ? Math.exp(-d * d) : 0;
        for (var i = 0; i < 2; i++) { c.v += ((to - c.s) * 210 - c.v * 10.5) * dt / 2; c.s += c.v * dt / 2; }
        if (Math.abs(to - c.s) > .0015 || Math.abs(c.v) > .01) rest = false;
      });
      var wide = ar ? .07 : .17, tall = ar ? .16 : .34, grow = L.map(function (c) { return c.w * wide * c.s; });
      var all = grow.reduce(function (a, b) { return a + b; }, 0), run_ = 0;
      // the extra width opens around the pointer: what is left of it moves left, what is right of it moves right
      var before = 0; L.forEach(function (c, i) { var k = Math.max(0, Math.min(1, (mx - nx - c.x) / c.w)); before += grow[i] * k; });
      L.forEach(function (c, i) {
        var x = run_ + grow[i] / 2 - before; run_ += grow[i];
        if (ar) x = 0;
        c.el.style.transform = 'translateX(' + x.toFixed(2) + 'px) scale(' + (1 + wide * c.s).toFixed(4) + ',' + (1 + tall * c.s).toFixed(4) + ')';
      });
      if (rest && !on) { L.forEach(function (c) { c.el.style.transform = ''; }); live = false; }
      if (rest) { run = false; G.ticker.remove(step); }
    };
    var go = function () { if (!run) { run = true; G.ticker.add(step); } };
    var move = function (e) {
      if (e.pointerType !== 'mouse') return;
      var b = name.getBoundingClientRect(), was = on, pad = b.height * .06;
      on = e.clientX > b.left - 8 && e.clientX < b.right + 8 && e.clientY > b.top + pad && e.clientY < b.bottom - pad;
      if (on && !live) {
        if (G.isTweening($$('.holo-ink', name))) { on = false; return; }   // still arriving
        L = read(); if (!L) { on = false; return; } live = true;
      }
      mx = e.clientX;
      if (on || was) go();
    };
    var out = function () { if (on) { on = false; go(); } };
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', out);
    var stale = function () { if (live) { L.forEach(function (c) { c.el.style.transform = ''; }); live = on = false; run = false; G.ticker.remove(step); } };
    window.addEventListener('resize', stale);
    cleanups.push(function () { window.removeEventListener('resize', stale); G.ticker.remove(step); });
  }

  function setHeaderTone(y) {
    var h = current && current.name === 'home' ? $('#hero') : null;
    // Work, Studio and Experience open on the emerald light, which runs up behind the header: no bar at the very top,
    // and further down a bar whose lower edge fades out, so it never cuts the light with a line.
    var lit = !!current && ['work', 'studio', 'experience'].indexOf(current.name) !== -1;
    header.classList.toggle('is-soft', lit);
    header.classList.toggle('on-hero', (!!h && y < h.offsetHeight - header.offsetHeight) || (lit && y < 8));
  }

  /* ---------- home: motion ---------- */
  function homeMotion(tl) {
    var glp = setupGL();
    var hero = $('#hero');

    // Entrance: the hologram is scanned in from the bottom up (WebGL); the fallback simply rises in.
    if (glp) tl.to(glp.state, { reveal: 1, duration: 1.3, ease: 'power2.out' }, 0);
    else tl.from('#heroImg', { yPercent: 8, autoAlpha: 0, duration: .8, ease: M.out }, 0);

    // Leaving the hero: the name drifts up, the copy lifts away.
    G.to('#heroName', { yPercent: -60, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    G.to('.hero__copy', { y: -80, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: '50% top', scrub: true } });

    // About: paragraphs and numbers arrive as they enter.
    $$('[data-reveal]', view).forEach(function (el) { wwIn(el, 'parent', el); });
    // The lead sentence fills with colour as it scrolls through: grey, then teal at the leading edge, then ink.
    var lead = $('[data-fill]', view);
    // Arabic is never split (splitting breaks letter joins and the order of the English words inside <bdi>),
    // so it fills as one block.
    if (lead && (Split || lang === 'ar')) {
      var ls = lang === 'en' ? new Split(lead, { type: 'words,chars' }) : null;
      if (ls) cleanups.push(function () { ls.revert(); });
      var units = ls ? ls.chars : [lead];
      // It writes itself once About arrives (no need to keep scrolling): a light, time-based sweep, about 2.4 s for
      // the English sentence whatever its length; Arabic, one block, fades through teal to ink.
      var cv = getComputedStyle(root);
      var each = Math.max(.012, Math.min(.04, 2.2 / units.length));
      var ftl = G.timeline({ paused: true, onComplete: function () { G.set(units, { clearProps: 'color' }); } });
      ftl.fromTo(units, { color: cv.getPropertyValue('--fill-from').trim() }, { color: cv.getPropertyValue('--teal').trim(), stagger: each, duration: M.fast, ease: 'none' })
        .to(units, { color: cv.getPropertyValue('--ink').trim(), stagger: each, duration: M.short, ease: 'none' }, M.fast * 1.4);
      G.set(units, { color: cv.getPropertyValue('--fill-from').trim() });
      ST.create({ trigger: '#about', start: 'top 55%', once: true, onEnter: function () { ftl.play(); } });
    }

    var nums = $$('[data-count]', view);
    if (nums.length) {
      ST.create({ trigger: '.info', start: 'top 88%', once: true, onEnter: function () {
        nums.forEach(function (el) {
          var o = { v: 0 }, end = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '';
          G.to(o, { v: end, duration: M.hero, ease: M.ui, onUpdate: function () { el.textContent = Math.round(o.v) + suf; } });
        });
      } });
    }
    // Both strips (clients, Creative Circle) run on their own and ease to a stop on hover.
    freshMotion();
    stripMotion($('#coStrip'), '.co-track', 80, 'clients');
    circleMotion();
    sectionSnap();

    holoInk();   // the name is in letters by now
    nameStretch();
    // Cursor depth: the portrait tilts a few degrees and drifts slightly; the name drifts the other way.
    if (fine && hero) {
      var target = glp ? glp.state : $('#heroImg');
      var kx = glp ? 'offsetX' : 'x', ky = glp ? 'offsetY' : 'y';
      var fx = G.quickTo(target, kx, { duration: M.slow, ease: M.ui }), fy = G.quickTo(target, ky, { duration: M.slow, ease: M.ui });
      var tx = glp ? G.quickTo(glp.state, 'tiltX', { duration: M.slow, ease: M.ui }) : function () {};
      var ty = glp ? G.quickTo(glp.state, 'tiltY', { duration: M.slow, ease: M.ui }) : function () {};
      var nx = G.quickTo('#heroName', 'x', { duration: M.slow, ease: M.ui });
      var move = function (e) {
        var dx = e.clientX / window.innerWidth - .5, dy = e.clientY / window.innerHeight - .5;
        fx(dx * 14); fy(dy * 8); nx(dx * -24);
        ty(dx * .09); tx(-dy * .06);   // about 5° and 3.5° at the edges
      };
      var leave = function () { fx(0); fy(0); nx(0); tx(0); ty(0); };
      hero.addEventListener('pointermove', move);
      hero.addEventListener('pointerleave', leave);
    }
  }

  /* The portrait is drawn by PortraitGL on a fixed canvas without ever being warped: a living hologram in the hero, the
     real photo wherever the pointer or a finger passes, and on scroll it glides into the About frame and gathers into
     the photo on arrival. */
  function setupGL() {
    if (!window.PortraitGL) return null;
    var heroImg = $('#heroImg'), slot = $('#aboutSlot'), plate = $('#aboutPlate');
    if (!heroImg || !slot || !plate) return null;
    // bright emerald outline on the dark canvas, deep emerald on the light one; gold only as an accent
    var dark = root.getAttribute('data-theme') === 'dark';
    // With its own About photo, the portrait stays in the hero instead of gliding into the About frame.
    var p = window.PortraitGL.create({ src: portraitSrc(), from: heroImg, to: aboutSrc() ? heroImg : slot,
      dark: dark, colorA: dark ? '#00AA83' : '#0E5A44', colorB: '#FCD26C', colorC: dark ? '#0E5A44' : '#00AA83',
      watch: [$('#hero'), $('#about')],
      fade: parseFloat(getComputedStyle(root).getPropertyValue('--fade-from')) / 100 || .54 });
    if (!p) return null;
    glNow = p; p.fadeHero = heroFade; p.topHero = heroTop;
    document.body.appendChild(p.canvas);
    // It is drawn only while something changes: the renderer asks for frames (onWake) and says when to stop.
    var tick = function () { if (!p.render()) G.ticker.remove(tick); };
    var failed = false;
    p.onWake = function () { if (!failed) G.ticker.add(tick); };
    // the plain photo is hidden from the start, not once the canvas is ready: his face must never show at rest
    root.classList.add('is-gl');
    p.onError = function () { failed = true; root.classList.remove('is-gl'); };
    var st = ST.create({
      trigger: '#hero', start: 'top top', endTrigger: plate, end: 'center 58%',
      onUpdate: function (self) {
        G.to(p.state, { progress: self.progress, duration: M.long, ease: M.ui, overwrite: 'auto' });
      }
    });
    // The slot's light (or its own photo) comes up by opacity: a moving clip would draw a hard line.
    var plateTween = G.fromTo(plate, { opacity: 0 }, { opacity: 1, ease: 'none',
      scrollTrigger: { trigger: plate, start: 'top 88%', end: 'center 60%', scrub: .6 } });
    // Safety net: never leave the portrait half revealed.
    var safe = setTimeout(function () {
      if (p.state.reveal < 1) G.to(p.state, { reveal: 1, duration: M.base });
    }, 4500);
    cleanups.push(function () {
      clearTimeout(safe);
      G.ticker.remove(tick);
      st.kill();
      plateTween.kill();
      p.destroy();
      if (glNow === p) glNow = null;
      root.classList.remove('is-gl');
      G.set(plate, { clearProps: 'clipPath' });
    });
    return p;
  }

  /* ---------- Creative Circle ---------- */
  // Each avatar is drawn once: the photo, or a numbered placeholder. Nothing here is clickable, so nothing reacts to
  // the pointer (the strip itself still pauses under it, so names can be read).
  function buildPeers() {
    var SIZE = 320;
    (S.circle || []).forEach(function (p, idx) {
      var paint = function (img) {
        var c = document.createElement('canvas');
        c.width = c.height = SIZE;
        var g = c.getContext('2d');
        if (img) {
          var s = Math.max(SIZE / img.naturalWidth, SIZE / img.naturalHeight);
          var w = img.naturalWidth * s, h = img.naturalHeight * s;
          g.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
        } else {
          // Placeholder: a stone disc with the entry number, until the real photo arrives.
          var cv = getComputedStyle(root);
          g.fillStyle = cv.getPropertyValue('--stone-3').trim() || '#CBC7BA'; g.fillRect(0, 0, SIZE, SIZE);
          g.fillStyle = cv.getPropertyValue('--ink-2').trim() || '#565C57'; g.font = '700 104px "Schibsted Grotesk", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(String(idx + 1).padStart(2, '0'), SIZE / 2, SIZE / 2 + 6);
        }
        var photo = c.toDataURL('image/png');
        $$('[data-peer-photo="' + idx + '"]', view).forEach(function (el) { el.style.backgroundImage = 'url(' + photo + ')'; });
      };
      if (p.image) {
        var img = new Image();
        img.onload = function () { paint(img); };
        img.onerror = function () { paint(null); };
        img.src = p.image;
      } else if (document.fonts) document.fonts.load('700 104px "Schibsted Grotesk"').then(function () { paint(null); }, function () { paint(null); });
      else paint(null);
    });
  }

  // The strip scrolls on its own; hovering it eases the speed down to a stop, leaving eases it back up.
  function circleMotion() { stripMotion($('#circleStrip'), '.circle__track', 46, 'circle'); }

  /* Home, mouse wheel: at the edge of a section, one wheel step carries you to the next (or previous) section in a
     single smooth move, and the portrait morph plays along with it. Inside a section taller than the screen, the
     wheel scrolls normally until its end. Touch scrolling is left alone. */
  function sectionSnap() {
    if (!lenis) return;
    var secs = ['#hero', '#about', '#kit', '#fresh', '#clients', '#circle'].map(function (s) { return $(s, view); }).filter(Boolean);
    var foot = $('#foot');
    if (foot) secs.push(foot);
    var snapping = false;
    var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var topOf = function (el) { return el.getBoundingClientRect().top + window.scrollY; };
    var onWheel = function (e) {
      if (menuOpen || !viewer.hidden || e.ctrlKey || current.name !== 'home') return;
      // the wheel belongs to a clients / Creative Circle strip while the pointer rests on it
      if (e.target.closest && e.target.closest('.is-armed')) return;
      if (snapping) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      var dy = e.deltaY;
      if (Math.abs(dy) < 1) return;
      var y = window.scrollY, vh = window.innerHeight;
      var maxY = document.documentElement.scrollHeight - vh;
      var tops = secs.map(topOf), i = 0;
      for (var k = 0; k < secs.length; k++) if (tops[k] <= y + 4) i = k;
      var target = null;
      if (dy > 0) {
        var end = tops[i] + secs[i].offsetHeight;
        if ((i === 0 || end - (y + vh) <= 4) && i + 1 < secs.length) target = Math.min(tops[i + 1], maxY);
      } else if (i === 0) {
        if (y > 4) target = 0;
      } else if (y - tops[i] <= 4) {
        var p = i - 1, ph = secs[p].offsetHeight;
        target = p === 0 ? 0 : (ph > vh ? tops[p] + ph - vh : tops[p]);
      }
      if (target === null || Math.abs(target - y) < 4) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      snapping = true;
      lenis.scrollTo(target, { duration: M.slow, easing: ease, lock: true, force: true,
        onComplete: function () { setTimeout(function () { snapping = false; }, 160); } });
      setTimeout(function () { snapping = false; }, 2200);   // never stay locked
    };
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });
    cleanups.push(function () { window.removeEventListener('wheel', onWheel, { capture: true }); });
  }

  /* Auto-scrolling strips (clients, Creative Circle). They run on their own and ease to a stop on hover.
     While the pointer rests on a strip, the mouse wheel (or a trackpad swipe) runs through it, and it can be
     dragged with the mouse or a finger. The loop never ends, so the wheel never gets stuck at an edge. */
  function stripMotion(strip, trackSel, dur, key) {
    if (!strip) return;
    strip.classList.add('is-js');
    var tracks = $$(trackSel, strip);
    var tw = G.to(tracks, { xPercent: root.dir === 'rtl' ? 100 : -100, ease: 'none', duration: dur, repeat: -1 });
    if (motionOff[key]) tw.timeScale(0);
    var wrap = function (p) { return ((p % 1) + 1) % 1; };
    var width = function () { return tracks[0].offsetWidth || 1; };
    var proxy = { p: 0 }, moving = null;
    // move the strip by px pixels (positive = forward, the way it runs on its own)
    var nudge = function (px, smooth) {
      if (!moving) proxy.p = tw.progress();
      var to = proxy.p + px / width();
      if (moving) moving.kill();
      if (smooth && !reduce) {
        moving = G.to(proxy, { p: to, duration: M.base, ease: M.ui, onUpdate: function () { tw.progress(wrap(proxy.p)); },
          onComplete: function () { moving = null; } });
      } else { proxy.p = to; tw.progress(wrap(to)); moving = null; }
    };
    // back to speed, unless the visitor paused the strip or the keyboard is still in it
    var run = function () {
      if (motionOff[key] || keyFocusIn(strip)) return;
      G.to(tw, { timeScale: 1, duration: M.long, ease: M.exit, overwrite: true });
    };
    bindPause(key, function (off) {
      if (off) G.to(tw, { timeScale: 0, duration: M.fast, ease: M.ui, overwrite: true }); else run();
    });
    // keyboard: the strip stops while a logo in it has focus, and brings that logo inside the strip
    strip.addEventListener('focusin', function (e) {
      if (!keyFocusIn(strip)) return;
      G.killTweensOf(tw); tw.timeScale(0);   // at once: a slowing strip would carry the logo off
      strip.scrollLeft = 0;   // the browser may have scrolled the clipped strip to the focused logo
      var a = strip.getBoundingClientRect(), b = e.target.getBoundingClientRect(), edge = 24;
      var off = b.left < a.left + edge ? b.left - (a.left + edge) : b.right > a.right - edge ? b.right - (a.right - edge) : 0;
      if (moving) { moving.kill(); moving = null; }
      // only this copy of the row takes focus, so it stays between its two ends (wrapping would show the other copy)
      if (off) tw.progress(Math.max(0, Math.min(.999, tw.progress() + (root.dir === 'rtl' ? -off : off) / width())));
    });
    strip.addEventListener('focusout', function (e) { if (!strip.contains(e.relatedTarget)) setTimeout(run, 0); });
    var armed = false, armT = 0;
    var slow = function () {
      G.to(tw, { timeScale: 0, duration: M.base, ease: M.ui, overwrite: true });
      // a page scroll that only passes over the strip keeps scrolling the page; resting on it arms the wheel
      clearTimeout(armT);
      armT = setTimeout(function () { armed = true; strip.classList.add('is-armed'); strip.setAttribute('data-lenis-prevent-wheel', ''); }, 220);
    };
    var go = function () {
      clearTimeout(armT); armed = false; strip.classList.remove('is-armed'); strip.removeAttribute('data-lenis-prevent-wheel');
      if (!drag) run();
    };
    strip.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') slow(); });
    strip.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') go(); });
    strip.addEventListener('wheel', function (e) {
      var horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!armed && !horizontal) return;          // let the page scroll
      e.preventDefault();
      var d = horizontal ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) d *= 32;            // lines -> pixels
      if (root.dir === 'rtl' && horizontal) d = -d;
      nudge(d * 1.6, true);
    }, { passive: false });

    // drag (mouse or finger); vertical finger moves still scroll the page
    var drag = null, dragged = false;
    strip.style.touchAction = 'pan-y';
    strip.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      drag = { x: e.clientX, y: e.clientY, last: e.clientX, id: e.pointerId, on: false };
      dragged = false;
      G.to(tw, { timeScale: 0, duration: M.fast, overwrite: true });
    });
    var onMove = function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { endDrag(e); return; }
        if (Math.abs(dx) < 6) return;
        drag.on = dragged = true;
        strip.classList.add('is-drag');
      }
      var step = e.clientX - drag.last;
      drag.last = e.clientX;
      nudge(root.dir === 'rtl' ? step : -step, false);
    };
    var endDrag = function (e) {
      if (!drag || (e && drag.id !== e.pointerId)) return;
      drag = null;
      strip.classList.remove('is-drag');
      if (!strip.matches(':hover') || (e && e.pointerType !== 'mouse')) run();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    // a drag is not a click on the logo under the pointer
    strip.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    $$('img', strip).forEach(function (img) { img.draggable = false; });
    cleanups.push(function () {
      tw.kill(); if (moving) moving.kill(); clearTimeout(armT);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    });
  }

  function linesMotion(tl) {
    $$('[data-lines]', view).forEach(function (title, i) {
      if (lang === 'en' && Split) {
        var s = new Split(title, { type: 'lines' });
        cleanups.push(function () { s.revert(); });
        wwIn(s.lines, 'copy', .24 + i * .1, tl);
      } else {
        wwIn(title, 'headline', .24 + i * .1, tl);
      }
    });
  }

  function revealItems(box) {
    if (!motion) return;
    var medias = $$('.item__media', box);
    if (!medias.length) return;
    G.set(medias, wwFrom('media'));
    var made = ST.batch(medias, {
      id: 'work', start: 'top 92%', once: true,
      onEnter: function (batch) { G.to(batch, wwTo('media', { stagger: .07 })); }
    });
    Array.prototype.push.apply(workTriggers, made);
    $$('.cat__head', box).forEach(function (h) {
      var tw = wwIn(h.children, 'parent', h);
      if (tw.scrollTrigger) workTriggers.push(tw.scrollTrigger);
    });
  }

  /* ---------- work: industry showcase + type/company browse ---------- */
  function fitWide(el, maxH) {
    if (!el) return;
    el.style.setProperty('--fit', '100px');
    // the room inside the page margins (clientWidth includes the padding), so the word never runs off the screen
    var cs = getComputedStyle(el.parentNode);
    var avail = el.parentNode.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var natural = el.firstElementChild.offsetWidth;
    el.style.setProperty('--fit', Math.min(100 * avail / natural * .99, maxH) + 'px');
  }

  function bindWork() {
    var giant = $('#workGiant');
    bindIndustry();
    // the word fills the width, but never more than about a quarter of the screen's height (owner: nothing oversized)
    var fit = function () { if (giant) fitWide(giant, Math.min(window.innerHeight * .26, 240)); };
    fit();
    if (document.fonts) document.fonts.ready.then(function () { fit(); if (ST) ST.refresh(); });
    window.addEventListener('resize', fit);
    cleanups.push(function () { window.removeEventListener('resize', fit); });
    $$('.filters button[data-filter]', view).forEach(function (b) {
      b.addEventListener('click', function () {
        var h = workHash(b.getAttribute('data-filter'), workState().co);
        if (location.hash !== h) location.hash = h;
      });
    });
    $$('.wco', view).forEach(function (b) {
      b.addEventListener('click', function () {
        var co = b.getAttribute('data-co'), st = workState();
        if (co === st.co) co = '';
        // keep the type when the company has work of it, else its first type
        var tab = workItems(st.tab, co).length ? st.tab : workTabs().filter(function (k) { return workItems(k, co).length; })[0];
        var h = workHash(tab, co);
        if (location.hash !== h) location.hash = h;
      });
    });
  }

  // the giant word drifts down a little as the page scrolls
  function workMotion() {
    var giant = $('#workGiant');
    if (giant) G.to(giant, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.work-top', start: 'top top', end: 'bottom top', scrub: true } });
  }

  function bindJobs() {
    var t = ui();
    $$('.job__more', view).forEach(function (b) {
      b.addEventListener('click', function () {
        var job = b.closest('.job'), open = !job.classList.contains('is-open');
        job.classList.toggle('is-open', open);
        b.setAttribute('aria-expanded', String(open));
        b.textContent = open ? t.lessDetails : t.moreDetails;
        if (open && motion) G.from($('.job__points', job).children, { y: 10, autoAlpha: 0, duration: M.short, ease: M.out, stagger: .04, clearProps: 'all' });
        if (ST) ST.refresh();
        if (lenis) lenis.resize();
      });
    });
  }

  function experienceMotion() {
    var fill = $('.timeline__fill', view);
    if (fill) {
      G.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 75%', end: 'bottom 60%', scrub: .6 } });
    }
    $$('.job', view).forEach(function (j) { wwIn(j.children, 'parent', j); });
    if ($('.edu', view)) wwIn($('.edu', view), 'parent', $('.edu', view));
    if ($('.certs', view)) {
      wwIn($$('.certs__head > *', view), 'parent', $('.certs', view));
      var cs = $$('.certs .cert', view);
      if (cs.length) G.fromTo(cs, wwFrom('media'), wwTo('media', { stagger: .06, scrollTrigger: { trigger: $('.certs__track', view), start: 'top 85%', once: true } }));
    }
  }

  // Safety net: if anything is still hidden after the entrance should have finished, show it.
  function safety() {
    var t = setTimeout(function () {
      // #heroImg is hidden on purpose while the morph stands in for it.
      var figSel = root.classList.contains('is-gl') ? '.hero__copy' : '#heroImg';
      $$('[data-rise], [data-split], [data-lines], [data-ww], [data-ww="parent"] > *, .ww-char, .ww-word, .ww-cword, ' + figSel + ', .job > *, .edu, .cat__head > *, .cert, .certs__head > *', view.parentNode).forEach(function (el) {
        var cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || +cs.opacity < .05) { el.style.opacity = 1; el.style.visibility = 'visible'; el.style.transform = 'none'; }
      });
      $$('[data-reveal]', view).forEach(function (el) {
        var cs = getComputedStyle(el);
        if (el.getBoundingClientRect().top < window.innerHeight && (+cs.opacity < .05 || cs.visibility === 'hidden')) { el.style.opacity = 1; el.style.visibility = 'visible'; el.style.transform = 'none'; }
      });
      $$('.fresh__meta, .fresh__name, .fresh__client', view).forEach(function (el) { var cs = getComputedStyle(el); if (+cs.opacity < .05 || cs.visibility === 'hidden') { el.style.opacity = 1; el.style.visibility = 'visible'; el.style.transform = 'none'; } });
      $$('.item__media[data-pending], .fresh__media[data-pending]', view).forEach(function (m) {
        var top = m.getBoundingClientRect().top;
        if (top < window.innerHeight) { m.style.clipPath = 'none'; m.removeAttribute('data-pending'); }
      });
    }, 3500);
    cleanups.push(function () { clearTimeout(t); });
  }

  function runCleanups() {
    cursor.classList.remove('is-label'); // the hovered element may be removed without a pointerleave
    cleanups.splice(0).forEach(function (fn) { try { fn(); } catch (e) {} });
    if (ST) ST.getAll().forEach(function (st) { st.kill(); });
  }

  /* ---------- viewer ---------- */
  var lastFocus = null;
  var viewerList = [], viewerIdx = 0, viewerPushed = false;

  /* The viewer is a step in the browser history: the phone's back swipe or the browser's Back button closes it
     and leaves the visitor where they were, instead of leaving the page. Prev / next walk the list it was opened from. */
  function openViewer(id, from) {
    var p = projectById(id);
    if (!p) return;
    // an identity is a page of its own, not a viewer slide
    if (p.identity) { location.hash = '#/identity/' + id; return; }
    if (p.campaign) { location.hash = '#/campaign/' + id; return; }
    lastFocus = from || document.activeElement;
    var box = from && from.closest ? from.hasAttribute('data-screen') ? null : from.closest('.grid, .wcards, .fresh__track, .camp') : null;
    if (box && box.classList.contains('camp')) box = $('.camp__sets', box);
    viewerList = box ? $$('[data-project]', box).map(function (el) { return el.getAttribute('data-project'); }) : [id];
    viewerIdx = Math.max(0, viewerList.indexOf(id));
    fillViewer(p);
    viewer.hidden = false;
    cursor.classList.remove('is-label');
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
    if (!viewerPushed) { history.pushState({ viewer: id }, '', location.href); viewerPushed = true; }
    if (motion) {
      G.fromTo(viewer, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: M.long, ease: M.move, clearProps: 'clipPath' });
      G.from('.viewer__info > *, .viewer__bar', { y: 24, autoAlpha: 0, duration: M.long, stagger: .06, ease: M.out, delay: .4, clearProps: 'all' });
    }
    $('#viewerBack').focus();
  }

  // Next / previous piece in the same list: the media and details cross-fade, the viewer stays open.
  function stepViewer(dir) {
    if (viewerList.length < 2) return;
    viewerIdx = (viewerIdx + dir + viewerList.length) % viewerList.length;
    var p = projectById(viewerList[viewerIdx]);
    if (!p) return;
    var parts = '#viewerMedia, .viewer__info';
    if (motion) G.to(parts, { autoAlpha: 0, duration: M.fast, ease: M.exit, onComplete: function () {
      fillViewer(p, true);
      G.to(parts, { autoAlpha: 1, duration: M.short, ease: M.ui, clearProps: 'opacity,visibility' });
    } });
    else fillViewer(p, true);
  }

  function fillViewer(p, quick) {
    var t = ui(), d = p[lang];
    viewer._slide = null;
    paViewer(p.id);
    // Video: the poster shows at once with a loading line; the player is added after the opening move, so the
    // two never fight for the main thread. A self-hosted file (p.mp4) plays in a native <video>; otherwise
    // Google Drive's player is used, with a way out to Drive if it has not started after a few seconds.
    var media = p.youtube ? '<div class="frame ' + rc(p.ratio) + ' is-loading"><img class="frame__poster" src="' + esc(ytThumb(p.youtube)) + '" alt="" aria-hidden="true"><span class="frame__load" aria-hidden="true"></span>' +
        '<a class="frame__out" href="https://youtu.be/' + encodeURIComponent(p.youtube) + '" target="_blank" rel="noopener">YouTube ↗</a></div>'
      : p.drive ? driveFrame(p, p.drive, t)
      : '<div class="frame ' + rc(p.ratio) + '"><img src="' + esc(p.src) + '" alt="' + esc(d.title) + '"></div>';
    if (p.slides) media = '<div class="slides">' + media +
      '<div class="slides__bars" aria-hidden="true">' + p.slides.map(function (s, i) { return '<i' + (i ? '' : ' class="is-on"') + '></i>'; }).join('') + '</div>' +
      '<button type="button" class="slides__btn slides__btn--prev" aria-label="' + esc(t.prevSlide) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>' +
      '<button type="button" class="slides__btn slides__btn--next" aria-label="' + esc(t.nextSlide) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>' +
      '<span class="sr-only" aria-live="polite" id="slideLive">' + esc(t.slideOf) + ' 1 / ' + p.slides.length + '</span>' +
      '</div>';
    $('#viewerMedia').innerHTML = media;
    if (p.drive || p.youtube) mountPlayer(p, p.drive || p.youtube, d, motion && !quick ? M.long * 1000 : 0);
    if (p.slides) bindSlides(p, d, t);
    $('#viewerTitle').textContent = d.title;
    var fact = function (k, v, pending) { return '<div><dt>' + esc(k) + '</dt><dd' + (pending ? ' class="is-pending"' : '') + '>' + v + '</dd></div>'; };
    // only facts that are written show; an empty one never appears as "To be added"
    $('#viewerFacts').innerHTML =
      fact(t.client, clientName(clientById(p.client))) +
      (d.role ? fact(t.role, esc(d.role)) : '') +
      (d.decision ? fact(t.decision, esc(d.decision)) : '');
    $('#viewerClose').textContent = t.close;
    $('#viewerBack span').textContent = t.backShort;
    $('#viewerBack').setAttribute('aria-label', t.backShort);
    var many = viewerList.length > 1;
    $('#viewerPager').hidden = !many;
    if (many) $('#viewerPos').innerHTML = '<bdi dir="ltr">' + (viewerIdx + 1) + ' / ' + viewerList.length + '</bdi>';
    $('#viewerPrev').setAttribute('aria-label', t.prevWork);
    $('#viewerNext').setAttribute('aria-label', t.nextWork);
  }

  // Close through history when the viewer added a step, so Back, the close button and Escape all behave the same.
  function requestClose() {
    if (viewerPushed) history.back(); else closeViewer();
  }
  window.addEventListener('popstate', function () {
    if (viewerPushed && !viewer.hidden) { viewerPushed = false; closeViewer(); }
  });

  // One Drive file in the viewer: its poster at once, a loading line, a way out to Drive if it stalls.
  function driveFrame(p, id, t) {
    return '<div class="frame ' + rc(p.ratio) + ' is-loading"><img class="frame__poster" src="' + esc(id === p.drive ? posterFor(p) : 'assets/posters/' + encodeURIComponent(id) + '.jpg') + '" alt="" aria-hidden="true">' +
      '<span class="frame__load" aria-hidden="true"></span>' +
      '<a class="frame__out" href="https://drive.google.com/file/d/' + encodeURIComponent(id) + '/view" target="_blank" rel="noopener">' + esc(t.openDrive) + ' ↗</a></div>';
  }

  // Carousel: one slide at a time; arrows, swipe and the arrow keys move between slides.
  function bindSlides(p, d, t) {
    var i = 0, n = p.slides.length, box = $('#viewerMedia .slides');
    var rtl = root.dir === 'rtl';
    var go = function (k) {
      k = (k + n) % n;
      if (k === i) return;
      i = k;
      var old = $('.frame', box);
      var tmp = document.createElement('div'); tmp.innerHTML = driveFrame(p, p.slides[i], t);
      box.replaceChild(tmp.firstChild, old);
      $$('.slides__bars i', box).forEach(function (b, k) { b.classList.toggle('is-on', k <= i); });
      $('#slideLive').textContent = t.slideOf + ' ' + (i + 1) + ' / ' + n;
      mountPlayer(p, p.slides[i], d, 0);
    };
    $('.slides__btn--prev', box).addEventListener('click', function () { go(i - 1); });
    $('.slides__btn--next', box).addEventListener('click', function () { go(i + 1); });
    var x0 = null;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) go(i + ((dx < 0) !== rtl ? 1 : -1));
    });
    viewer._slide = function (dir) { go(i + (rtl ? -dir : dir)); };
  }

  var playerTimer = null, slowTimer = null;
  function mountPlayer(p, driveId, d, delay) {
    clearTimeout(playerTimer); clearTimeout(slowTimer);
    playerTimer = setTimeout(function () {
      var frame = $('#viewerMedia .frame');
      if (!frame || viewer.hidden) return;
      var el;
      if (p.youtube) {
        // opened on purpose: from the start, with sound and the player's controls
        el = document.createElement('iframe');
        el.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(p.youtube) + '?autoplay=1&playsinline=1&rel=0&modestbranding=1';
        el.title = d.title;
        el.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        el.allowFullscreen = true;
        el.addEventListener('load', function () { frame.classList.add('is-ready'); frame.classList.remove('is-loading', 'is-slow'); }, { once: true });
      } else if (p.mp4 && driveId === p.drive) {
        el = document.createElement('video');
        el.src = p.mp4; el.poster = posterFor(p);
        el.controls = true; el.playsInline = true; el.autoplay = true; el.preload = 'auto';
        el.setAttribute('playsinline', '');
        el.addEventListener('playing', function () { frame.classList.remove('is-loading', 'is-slow'); }, { once: true });
        el.addEventListener('loadeddata', function () { frame.classList.add('is-ready'); }, { once: true });
      } else {
        el = document.createElement('iframe');
        el.src = 'https://drive.google.com/file/d/' + encodeURIComponent(driveId) + '/preview';
        el.title = d.title;
        el.allow = 'autoplay; fullscreen';
        el.allowFullscreen = true;
        el.addEventListener('load', function () { frame.classList.add('is-ready'); frame.classList.remove('is-loading', 'is-slow'); }, { once: true });
      }
      frame.appendChild(el);
      // Drive can be slow or blocked (mobile Safari, quotas): after 8 s offer to open the file in Drive.
      slowTimer = setTimeout(function () { if (frame.classList.contains('is-loading')) frame.classList.add('is-slow'); }, 8000);
    }, delay);
  }

  // Tells the analytics script (assets/js/track.js) which piece is open in the viewer; null when it closes.
  function paViewer(id) { try { window.dispatchEvent(new CustomEvent('pa:viewer', { detail: id })); } catch (e) {} }

  function closeViewer(instant) {
    clearTimeout(playerTimer); clearTimeout(slowTimer);
    if (instant) viewerPushed = false;   // a route change took over; the extra history step is left as is
    paViewer(null);
    var done = function () {
      viewer._slide = null;
      viewer.hidden = true;
      $('#viewerMedia').innerHTML = '';
      if (lenis) lenis.start();
      document.body.style.overflow = '';
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    };
    if (motion && !instant) G.to(viewer, { clipPath: 'inset(0% 0% 100% 0%)', duration: M.base, ease: M.move, onComplete: function () { G.set(viewer, { clearProps: 'clipPath' }); done(); } });
    else done();
  }

  document.getElementById('viewerClose').addEventListener('click', requestClose);
  document.getElementById('viewerBack').addEventListener('click', requestClose);
  document.getElementById('viewerPrev').addEventListener('click', function () { stepViewer(root.dir === 'rtl' ? 1 : -1); });
  document.getElementById('viewerNext').addEventListener('click', function () { stepViewer(root.dir === 'rtl' ? -1 : 1); });
  document.addEventListener('keydown', function (e) {
    if (viewer.hidden) return;
    if (e.key === 'Escape') requestClose();
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      var right = e.key === 'ArrowRight';
      if (viewer._slide) viewer._slide(right ? 1 : -1);          // a carousel: arrows move its slides
      else stepViewer((right ? 1 : -1) * (root.dir === 'rtl' ? -1 : 1));
    }
    if (e.key === 'Tab') {
      var f = $$('#viewer button, #viewer a[href]').filter(function (el) { return el.offsetParent !== null; });
      var k = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* ---------- AI Studio (owner, 2026-12-14) ----------
     /#/studio shows the AI filmmaking workflow, one project at a time: an auto-sliding storyboard strip, what was done
     (prompt formula, compositing / SFX / edit notes, tools) and a before / after slider over two synced muted videos.
     Projects come from the dashboard (portfolio_settings 'studio' -> S.studio, only published ones). Until the first
     one is published the page shows an "in production" state, never placeholder projects. */
  var STUDIO_T = {
    en: {
      label: 'AI Studio', big: 'From prompt to final cut.',
      sub: 'The storyboard, the prompt behind every shot, <br>and the grade, sound and edit that finish the film.',
      steps: { storyboard: 'Storyboard', keyframes: 'Keyframes', motion: 'AI Motion', edit: 'Sound & Edit' },
      prompt: 'Prompt formula', post: 'Compositing, sound & edit', comp: 'Compositing', sfx: 'Sound design', edit: 'Edit', tools: 'Tools',
      before: 'Before', beforeSub: 'Raw AI / keyframe', after: 'After', afterSub: 'Final graded & edited film',
      drag: 'Drag to compare', compare: 'Before and after comparison', pause: 'Pause the storyboard', play: 'Play the storyboard', frames: 'Storyboard frames',
      emptyBig: 'The reel is in production.',
      emptySub: 'Storyboards, prompt formulas and before / after cuts land here as each film is finished.',
      emptyWork: 'See the finished work', emptyContact: 'Start a film with me'
    },
    ar: {
      label: 'استوديو الذكاء الاصطناعي', big: 'من البرومبت للقطع النهائي.',
      sub: 'الاستوريبورد، والبرومبت ورا كل لقطة، <br>والتلوين والصوت والمونتاج اللي بيقفلوا الفيلم.',
      steps: { storyboard: 'الاستوريبورد', keyframes: 'الكادرات الأساسية', motion: 'حركة الـ AI', edit: 'الصوت والمونتاج' },
      prompt: 'معادلة البرومبت', post: 'الكومبوزيت والصوت والمونتاج', comp: 'الكومبوزيت', sfx: 'الصوت والمؤثرات', edit: 'المونتاج', tools: 'الأدوات',
      before: 'قبل', beforeSub: 'لقطة الـ AI الخام', after: 'بعد', afterSub: 'الفيلم بعد التلوين والمونتاج',
      drag: 'اسحب للمقارنة', compare: 'مقارنة قبل وبعد', pause: 'وقّف الاستوريبورد', play: 'شغّل الاستوريبورد', frames: 'كادرات الاستوريبورد',
      emptyBig: 'الريل لسه في الإنتاج.',
      emptySub: 'الاستوريبورد ومعادلات البرومبت ومقارنات قبل وبعد هتنزل هنا مع كل فيلم يخلص.',
      emptyWork: 'شوف الشغل الجاهز', emptyContact: 'نعمل فيلم سوا'
    }
  };
  var STUDIO_STEPS = ['storyboard', 'keyframes', 'motion', 'edit'];
  function studioProjects() {
    return (S.studio || []).filter(function (p) { return p && p.published !== false && p.after && p.after.src; });
  }
  function isImg(m) { return m && (m.kind === 'image' || (!m.kind && /\.(webp|avif|jpe?g|png|gif)(\?|$)/i.test(m.src || ''))); }
  function stuMedia(m, cls) {
    if (!m || !m.src) return '';
    if (isImg(m)) return '<img class="' + cls + '" src="' + esc(m.src) + '" alt="" loading="lazy" decoding="async" draggable="false">';
    // the source is set when the slider nears the screen (bindStudio), so a page of films never loads them all
    return '<video class="' + cls + '" data-src="' + esc(m.src) + '"' + (m.poster ? ' poster="' + esc(m.poster) + '"' : '') +
      ' muted loop playsinline autoplay preload="none" disablepictureinpicture tabindex="-1" aria-hidden="true"></video>';
  }
  function studioView() {
    var T = STUDIO_T[lang], list = studioProjects();
    var head = '<section class="work studio-top"><header class="whero">' +
      '<div class="whero__bg" aria-hidden="true"><span class="whero__beam"></span><span class="whero__beam whero__beam--b"></span><span class="whero__grain"></span></div>' +
      '<h1 class="whero__title" data-ww="label">' + esc(T.label) + '</h1>' +
      '<p class="whero__line" data-ww="headline" aria-label="' + esc(T.big) + '">' + esc(T.big) + '</p>' +
      '<p class="whero__sub" data-ww="copy">' + T.sub + '</p>' +
      '</header></section>';
    if (!list.length) {
      // "in production": an emerald pulse runs down the four steps of the pipeline (static under reduced motion)
      var nodes = STUDIO_STEPS.map(function (k, i) {
        return '<li class="stu-pipe__step" style="--i:' + i + '"><span class="stu-pipe__dot" aria-hidden="true"></span>' +
          '<span class="stu-pipe__n" aria-hidden="true"><bdi dir="ltr">0' + (i + 1) + '</bdi></span><span class="stu-pipe__k">' + esc(T.steps[k]) + '</span></li>';
      }).join('');
      return head + '<section class="page studio studio--empty" aria-labelledby="stuEmpty">' +
        '<div class="stu-pipe" data-rise><span class="stu-pipe__rail" aria-hidden="true"><span class="stu-pipe__pulse"></span></span><ol class="stu-pipe__steps">' + nodes + '</ol></div>' +
        '<h2 class="stu-empty__big" id="stuEmpty" data-rise>' + esc(T.emptyBig) + '</h2>' +
        '<p class="stu-empty__sub" data-rise>' + esc(T.emptySub) + '</p>' +
        '<p class="stu-empty__links" data-rise><a class="u" href="#/work">' + esc(T.emptyWork) + '</a><a class="u" href="#/contact">' + esc(T.emptyContact) + '</a></p>' +
        '</section>';
    }
    var arts = list.map(function (p, n) {
      var d = p[lang] || p.en || {}, num = (n + 1 < 10 ? '0' : '') + (n + 1);
      var frames = (p.storyboard || []).filter(function (f) { return f && f.src; }).map(function (f, i) {
        var step = f.step && T.steps[f.step] ? T.steps[f.step] : '', cap = (f[lang] || '').trim();
        return '<figure class="stu-frame"><img src="' + esc(f.src) + '" alt="' + esc(cap || step) + '" loading="lazy" decoding="async" draggable="false">' +
          ((step || cap) ? '<figcaption><bdi dir="ltr" class="stu-frame__n">' + (i < 9 ? '0' : '') + (i + 1) + '</bdi>' + esc(cap || step) + '</figcaption>' : '') + '</figure>';
      });
      var strip = frames.length ? '<div class="stu-strip" role="region" aria-label="' + esc(T.frames) + '">' +
        '<div class="stu-strip__track"><div class="stu-strip__set">' + frames.join('') + '</div></div>' +
        '<button type="button" class="stu-strip__toggle" aria-pressed="false" aria-label="' + esc(T.pause) + '" data-pause="' + esc(T.pause) + '" data-play="' + esc(T.play) + '"><i aria-hidden="true"></i></button></div>' : '';
      var post = [['comp', d.comp], ['sfx', d.sfx], ['edit', d.edit]].filter(function (x) { return x[1]; });
      var tools = (p.tools || []).filter(Boolean);
      var info = (d.prompt ? '<div class="stu-info__col"><h3 class="stu-info__k">' + esc(T.prompt) + '</h3><p class="stu-info__prompt" dir="auto">' + esc(d.prompt) + '</p></div>' : '') +
        (post.length ? '<div class="stu-info__col"><h3 class="stu-info__k">' + esc(T.post) + '</h3><dl class="stu-info__dl">' + post.map(function (x) {
          return '<div><dt>' + esc(T[x[0]]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl></div>' : '') +
        (tools.length ? '<div class="stu-info__col"><h3 class="stu-info__k">' + esc(T.tools) + '</h3><p class="stu-info__tools">' + tools.map(function (x) { return '<bdi dir="ltr">' + esc(x) + '</bdi>'; }).join(' · ') + '</p></div>' : '');
      var vertical = p.ratio === '9:16';
      var cmp = p.before && p.before.src ?
        '<div class="stu-cmp' + (vertical ? ' stu-cmp--v' : '') + '" style="--p:50%" aria-label="' + esc(T.compare) + '" role="group">' +
          stuMedia(p.after, 'stu-cmp__after') +
          '<div class="stu-cmp__before">' + stuMedia(p.before, 'stu-cmp__media') + '</div>' +
          '<span class="stu-cmp__tag stu-cmp__tag--b"><b>' + esc(T.before) + '</b><span class="stu-cmp__sub"> · ' + esc(T.beforeSub) + '</span></span>' +
          '<span class="stu-cmp__tag stu-cmp__tag--a"><b>' + esc(T.after) + '</b><span class="stu-cmp__sub"> · ' + esc(T.afterSub) + '</span></span>' +
          '<span class="stu-cmp__line" aria-hidden="true"></span>' +
          '<span class="stu-cmp__knob" role="slider" tabindex="0" aria-label="' + esc(T.drag) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="50%">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l-5 6 5 6M15 6l5 6-5 6"/></svg></span>' +
        '</div>'
        : '<div class="stu-cmp stu-cmp--solo' + (vertical ? ' stu-cmp--v' : '') + '">' + stuMedia(p.after, 'stu-cmp__after') + '</div>';
      return '<article class="stu-proj' + (vertical ? ' stu-proj--v' : '') + '" id="studio-' + esc(p.id) + '">' +
        '<header class="stu-proj__head" data-rise><span class="stu-proj__n" aria-hidden="true"><bdi dir="ltr">' + num + '</bdi></span>' +
          '<div><h2 class="stu-proj__title">' + esc(d.title || '') + '</h2>' + (d.summary ? '<p class="stu-proj__sum">' + esc(d.summary) + '</p>' : '') + '</div></header>' +
        strip +
        (info ? '<div class="stu-info" data-rise>' + info + '</div>' : '') +
        '<div class="stu-cmp-wrap" data-rise>' + cmp + '</div>' +
        // the loop above is silent: the published film, with its sound, opens in the viewer
        (p.project && projectById(p.project) ? '<p class="stu-watch"><button type="button" class="btn" data-stu-watch="' + esc(p.project) + '">' + esc(lang === 'ar' ? 'اتفرّج على الفيلم كامل' : 'Watch the full film') + '</button></p>' : '') +
      '</article>';
    }).join('');
    return head + '<section class="page studio">' + arts + '</section>';
  }

  function bindStudio() {
    $$('[data-stu-watch]', view).forEach(function (b) { b.addEventListener('click', function () { openViewer(b.getAttribute('data-stu-watch'), b); }); });
    // storyboard strips: the frames repeat until they fill twice the width, then slide one set to the side forever
    $$('.stu-strip', view).forEach(function (strip) {
      var track = $('.stu-strip__track', strip), set = $('.stu-strip__set', strip), btn = $('.stu-strip__toggle', strip);
      var paused = false, visible = false;
      function build() {
        $$('.stu-strip__set[aria-hidden]', track).forEach(function (s) { s.remove(); });
        var w = set.offsetWidth;
        if (!w) return;
        var copies = Math.max(1, Math.ceil(strip.offsetWidth / w)) + 1;
        for (var i = 0; i < copies; i++) { var c = set.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $$('img', c).forEach(function (im) { im.alt = ''; }); track.appendChild(c); }
        track.style.setProperty('--shift', w + 'px');
        track.style.setProperty('--dur', Math.max(18, w / 42).toFixed(1) + 's');   // ~42px a second, calm enough to read
      }
      function sync() { strip.classList.toggle('is-paused', paused || !visible); }
      build();
      $$('img', set).forEach(function (im) { if (!im.complete) im.addEventListener('load', build, { once: true }); });
      var ro = 'ResizeObserver' in window ? new ResizeObserver(function () { build(); }) : null;
      if (ro) ro.observe(strip);
      var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) { visible = en[0].isIntersecting; sync(); }) : null;
      if (io) io.observe(strip); else visible = true;
      // touch: holding a frame pauses it (hover does it on desktop, in CSS)
      strip.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') strip.classList.add('is-held'); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { strip.addEventListener(ev, function () { strip.classList.remove('is-held'); }); });
      btn.addEventListener('click', function () {
        paused = !paused; sync();
        btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        btn.setAttribute('aria-label', btn.getAttribute(paused ? 'data-play' : 'data-pause'));
      });
      sync();
      cleanups.push(function () { if (ro) ro.disconnect(); if (io) io.disconnect(); });
    });

    // before / after: the after film plays underneath, the before film is clipped to the handle; both stay in sync
    $$('.stu-cmp', view).forEach(function (box) {
      var vids = $$('video', box), after = $('.stu-cmp__after', box), before = $('.stu-cmp__before video', box);
      var knob = $('.stu-cmp__knob', box), raf = 0, want = 50;
      function setP(v) {
        want = Math.max(0, Math.min(100, v));
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          box.style.setProperty('--p', want + '%');
          if (knob) { knob.setAttribute('aria-valuenow', Math.round(want)); knob.setAttribute('aria-valuetext', Math.round(want) + '%'); }
        });
      }
      function fromX(x) {
        var r = box.getBoundingClientRect(), rtl = getComputedStyle(box).direction === 'rtl';
        return ((rtl ? r.right - x : x - r.left) / r.width) * 100;
      }
      // the films load and play only near the screen and pause off it
      function load() { vids.forEach(function (v) { if (!v.src && v.getAttribute('data-src')) { v.src = v.getAttribute('data-src'); v.load(); } }); }
      function play() { if (reduce) return; vids.forEach(function (v) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }); }
      function pause() { vids.forEach(function (v) { v.pause(); }); }
      if (reduce) vids.forEach(function (v) { v.removeAttribute('autoplay'); v.setAttribute('preload', 'metadata'); });
      var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (e.isIntersecting) { load(); play(); } else pause();
        });
      }, { rootMargin: '300px 0px' }) : null;
      if (io) io.observe(box); else { load(); play(); }
      // keep the before film on the after film's clock (play / pause / seek, and drift over 1/12 s)
      if (after && before && after.tagName === 'VIDEO') {
        var follow = function () { if (Math.abs(before.currentTime - after.currentTime) > .08 && before.readyState > 1) before.currentTime = after.currentTime; };
        after.addEventListener('play', function () { follow(); var pr = before.play(); if (pr && pr.catch) pr.catch(function () {}); });
        after.addEventListener('pause', function () { before.pause(); });
        after.addEventListener('seeked', follow);
        after.addEventListener('timeupdate', follow);
        before.addEventListener('loadeddata', follow);
        after.addEventListener('ratechange', function () { before.playbackRate = after.playbackRate; });
      }
      cleanups.push(function () { if (io) io.disconnect(); if (raf) cancelAnimationFrame(raf); pause(); vids.forEach(function (v) { v.removeAttribute('src'); v.load(); }); });
      if (!knob) return;
      // drag anywhere on the frame (pointer capture keeps it smooth outside); a tap jumps there
      var dragging = false;
      box.addEventListener('pointerdown', function (e) {
        if (e.button > 0) return;
        dragging = true; box.classList.add('is-dragging');
        try { box.setPointerCapture(e.pointerId); } catch (er) {}
        setP(fromX(e.clientX));
      });
      box.addEventListener('pointermove', function (e) { if (dragging) setP(fromX(e.clientX)); });
      ['pointerup', 'pointercancel'].forEach(function (ev) { box.addEventListener(ev, function () { dragging = false; box.classList.remove('is-dragging'); }); });
      knob.addEventListener('keydown', function (e) {
        var rtl = getComputedStyle(box).direction === 'rtl', step = e.shiftKey ? 10 : 4, k = e.key;
        var d = k === 'ArrowRight' || k === 'ArrowUp' ? 1 : k === 'ArrowLeft' || k === 'ArrowDown' ? -1 : 0;
        if (rtl && (k === 'ArrowRight' || k === 'ArrowLeft')) d = -d;
        if (k === 'Home') { setP(0); e.preventDefault(); return; }
        if (k === 'End') { setP(100); e.preventDefault(); return; }
        if (d) { setP(want + d * step); e.preventDefault(); }
      });
    });
  }

  /* ---------- header, language ---------- */
  // desktop top bar: Home · Work · Studio · Experience · CV in the middle, the Contact ↗ CTA on the right. The rig is not a
  // link here: its robot opens it (owner, 2026-12-23)
  function renderTopNav() {
    var t = ui(), cvn = CV_NAV[lang === 'ar' ? 'ar' : 'en'], nav = $('#topnav'), ct = $('#topContact');
    if (!nav) return;
    nav.setAttribute('aria-label', lang === 'ar' ? 'التنقّل' : 'Primary');
    nav.innerHTML = ['home', 'work', 'studio', 'experience', 'cv'].map(function (r) {
      return '<a class="topnav__link" href="' + (r === 'cv' ? '#/cv' : '#/' + (r === 'home' ? '' : r)) + '" data-route="' + r + '">' + esc(r === 'cv' ? cvn.bar : t.nav[r]) + '</a>';
    }).join('');
    // the site's one primary action: always visible, next to Menu on phones (owner, 2026-12-14)
    if (ct) ct.innerHTML = '<span>' + esc(t.nav.contact) + '</span><span class="topnav__arrow" aria-hidden="true">' + (lang === 'ar' ? '↖' : '↗') + '</span>';
    var dock = $('#dock');
    if (dock) {
      dock.setAttribute('aria-label', lang === 'ar' ? 'تنقّل سريع' : 'Quick');
      dock.innerHTML = '<span class="dock__pill" aria-hidden="true"></span>' + ['home', 'work', 'studio', 'experience', 'cv', 'contact'].map(function (r) {
        return '<a class="dock__link" href="' + (r === 'cv' ? '#/cv' : '#/' + (r === 'home' ? '' : r)) + '" data-route="' + r + '" tabindex="' + (dockOn ? 0 : -1) + '">' + esc(r === 'cv' ? (lang === 'ar' ? 'السيرة' : 'CV') : t.nav[r]) + '</a>';
      }).join('');
    }
  }
  function setNav() {
    $$('.topnav__link, .topnav__contact, .dock__link').forEach(function (a) {
      var r = a.getAttribute('data-route'), on = current && (current.name === r || (r === 'work' && (current.name === 'client' || current.name === 'identity')));
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $$('.menu__link').forEach(function (a) {
      var r = a.getAttribute('data-route');
      if (current && current.name === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    placeDockPill();
  }

  /* ---------- full-screen menu ---------- */
  var menu = document.getElementById('menu'), menuBtn = document.getElementById('menuBtn');
  var menuOpen = false, menuAnim = null;
  var lastY = 0, dockOn = false, DOCK_MQ = window.matchMedia('(max-width: 991px)');

  function renderMenu() {
    var t = ui(), c = S.contact;
    var cvn = CV_NAV[lang === 'ar' ? 'ar' : 'en'];
    $('#menuNav').innerHTML = ['home', 'work', 'studio', 'experience', 'contact', 'cv'].map(function (r) {
      var cv = r === 'cv', label = sig(cv ? cvn.menu : t.navSig[r]);
      return '<a class="menu__link" href="' + (cv ? '#/cv' : '#/' + (r === 'home' ? '' : r)) + '" data-route="' + r + '" aria-label="' + esc(cv ? cvn.bar : t.nav[r]) + '">' +
        '<span class="menu__roll"><span class="menu__word">' + label + '</span><span class="menu__word" aria-hidden="true">' + label + '</span></span></a>';
    }).join('');
    $('#menuFoot').innerHTML =
      '<a class="u" href="mailto:' + esc(c.email) + '"><bdi dir="ltr">' + esc(c.email) + '</bdi></a>' +
      socialLinks(c.socials);
    $('#menuBtnLabel').textContent = menuOpen ? t.menuClose : t.menu;
    renderTopNav();
    $$('.menu__link').forEach(function (a) {
      a.addEventListener('click', function () { closeMenu(true); });
    });
    setNav();
  }

  function openMenu() {
    if (menuOpen) return;
    menuOpen = true;
    var fresh = menu.hidden;   // false: reopened while it was still closing, so it carries on from where it is
    menu.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    $('#menuBtnLabel').textContent = ui().menuClose;
    root.classList.add('menu-open');
    // the page behind the menu leaves the tab order and the screen reader while it is open
    view.inert = true; document.getElementById('foot').inert = true;
    setBars(false);
    if (lenis) lenis.stop();
    if (menuAnim) menuAnim.kill();
    if (motion) {
      if (fresh) {
        G.set(menu, { clipPath: 'inset(0% 0% 100% 0%)' });
        G.set('.menu__link .menu__roll', { yPercent: 110 });
        G.set('.menu__foot > *', { y: 12, autoAlpha: 0 });
      }
      menuAnim = G.timeline()
        .to(menu, { clipPath: 'inset(0% 0% 0% 0%)', duration: .42, ease: 'drawer' }, 0)
        .to('.menu__link .menu__roll', { yPercent: 0, duration: .35, stagger: .025, ease: M.ui }, .08)
        .to('.menu__foot > *', { y: 0, autoAlpha: 1, duration: .25, stagger: .03, ease: M.ui, clearProps: 'all' }, .2);
    }
    var first = $('.menu__link');
    if (first) first.focus({ preventScroll: true });
  }

  function closeMenu(instant) {
    if (!menuOpen) return;
    menuOpen = false;
    menuBtn.setAttribute('aria-expanded', 'false');
    $('#menuBtnLabel').textContent = ui().menu;
    view.inert = false; document.getElementById('foot').inert = false;
    var done = function () {
      menu.hidden = true;
      root.classList.remove('menu-open');
      G && G.set(menu, { clearProps: 'clipPath' });
      if (lenis && viewer.hidden) lenis.start();
    };
    if (menuAnim) menuAnim.kill();
    if (motion && !instant) menuAnim = G.to(menu, { clipPath: 'inset(0% 0% 100% 0%)', duration: .35, ease: 'drawer', onComplete: done });
    else done();
    if (!instant) menuBtn.focus();
  }

  menuBtn.addEventListener('click', function () { if (menuOpen) closeMenu(); else openMenu(); });
  document.addEventListener('keydown', function (e) { if (menuOpen && e.key === 'Escape') closeMenu(); });

  /* ---------- footer ---------- */
  // The name marquee can be paused (taste-skill marquee-row; WCAG 2.2.2). Labels live here, not in the DB ui strings.
  var FOOT_T = { en: { pause: 'Pause motion', play: 'Play motion' }, ar: { pause: 'وقّف الحركة', play: 'شغّل الحركة' } };
  /* Footer: the invitation on one side, the ways to reach me on the other. The list of work types was removed
     (owner, 2027-01-01). No phone numbers here (2026-12-12). */
  var FOOTER_T = {
    en: { h: 'Let’s talk about your project.', line: 'Design, motion and video for brands.', cta: 'Start a project', email: 'Email', base: 'Based in', city: 'Cairo, Egypt', cv: 'CV', social: 'Accounts' },
    ar: { h: 'خلينا نتكلم عن مشروعك.', line: 'تصميم وموشن وفيديو للبراندات.', cta: 'ابدأ مشروعك', email: 'الإيميل', base: 'مقيم في', city: 'القاهرة، مصر', cv: 'السيرة الذاتية', social: 'الحسابات' }
  };
  function renderFooter() {
    var t = ui(), c = S.contact, p = S.person[lang], T = FOOTER_T[lang];
    var fact = function (k, v) { return '<div><dt>' + esc(k) + '</dt><dd>' + v + '</dd></div>'; };
    $('#foot').innerHTML =
      '<div class="foot__main">' +
        '<div class="foot__talk">' +
          '<h2 class="foot__h">' + esc(T.h) + '</h2>' +
          '<p class="foot__line">' + esc(T.line) + '</p>' +
          '<a class="btn foot__cta" href="#/contact">' + esc(T.cta) + ' ' + campArrow() + '</a>' +
        '</div>' +
          '<dl class="foot__facts">' +
            fact(T.email, '<a class="u" href="mailto:' + esc(c.email) + '"><bdi dir="ltr">' + esc(c.email) + '</bdi></a>') +
            fact(T.base, esc(T.city)) +
            fact(T.cv, cvLink('u')) +
            fact(T.social, socialLinks(c.socials)) +
          '</dl>' +
      '</div>' +
      '<p class="foot__legal"><b>' + esc(p.name.join(' ')) + '</b><span>© 2026. ' + esc(t.rights) + '</span></p>';
    fitAll($('#foot'));
  }

  function applyChrome() {
    var t = ui(), p = S.person[lang];
    root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (brandNow) { var bp = brandNow; brandNow = null; setBrand(bp); }   // the brand's other-script typefaces
    document.title = t.title;
    renderMenu();
    renderFooter();
    if (typeof themeChrome === 'function') themeChrome();
    $('[data-t="markName"]').textContent = p.name.join(' ');
    $('[data-t="markLab"]').textContent = p.lab;
    $('.mark').setAttribute('aria-label', t.nav.home);
    if (sound) sound.relabel();
    $('.skip').textContent = lang === 'ar' ? 'انتقل للمحتوى' : 'Skip to content';
    $('#lang').setAttribute('aria-label', t.langLabel);
    $$('#lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
  }

  $$('#lang button').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-lang');
      if (l === lang) return;
      lang = l;
      try { localStorage.setItem('lang', l); } catch (e) {}
      var swap = function () { applyChrome(); var r = current; current = null; show(r); enter(r); };
      if (motion) G.to(view, { autoAlpha: 0, duration: M.fast, onComplete: function () { swap(); G.to(view, { autoAlpha: 1, duration: M.fast, clearProps: 'all' }); } });
      else swap();
    });
  });

  /* ---------- theme (light / dark) ----------
     Owner, 2026-12-14: no manual toggle. The site follows the device's light / dark setting and switches live when
     it changes; the browser's theme-color follows too. index.html sets it before first paint and clears any old saved
     choice ('theme' in localStorage). */
  var mqDark = window.matchMedia('(prefers-color-scheme: dark)');
  function theme() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function themeChrome() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', brandNow ? brandNow.identity.theme.bg : theme() === 'dark' ? '#0C1210' : '#D3D3CB');
  }

  /* ---------- brand takeover (owner's permanent rule A, 2026-12-23) ----------
     An open brand guideline page wears that brand, not the portfolio: its palette and typefaces replace the site's own
     tokens on <html>, so everything that reads a token follows (canvas, text, buttons, focus, selection, scrollbar,
     browser bar). The header keeps only the way back and the language; the footer, the bottom bar, the robot and the
     snow step out. Leaving the page puts the portfolio back. Every value comes from p.identity.theme. */
  var brandNow = null, BRAND_VARS = [];
  function setBrand(p) {
    if (brandNow === p) return;
    BRAND_VARS.splice(0).forEach(function (k) { root.style.removeProperty(k); });
    brandNow = p;
    root.classList.toggle('is-brand', !!p);
    if (!p) { root.removeAttribute('data-brand'); root.setAttribute('data-theme', mqDark.matches ? 'dark' : 'light'); themeChrome(); renderBrandBar(); if (snow) { snow.theme(theme() === 'dark'); snow.show(true); } return; }
    var th = p.identity.theme, mix = function (k) { return 'color-mix(in srgb, ' + th.ink + ' ' + k + '%, ' + th.bg + ')'; };
    var fam = function (n, rest) { return n ? "'" + n + "', " + rest : rest; };
    var head = lang === 'ar' ? fam(th.headAr, "'Alexandria', sans-serif") : fam(th.head, 'Georgia, serif');
    var text = lang === 'ar' ? fam(th.textAr, "'Alexandria', sans-serif") : fam(th.text, "'Schibsted Grotesk', sans-serif");
    var v = {
      '--stone': th.bg, '--stone-2': mix(8), '--stone-3': mix(18), '--stone-dock': th.bg, '--ink': th.ink, '--ink-2': mix(72), '--line': mix(22),
      '--teal': th.accent || th.soft, '--teal-ink': th.ink, '--gold': th.accent || th.soft, '--on-gold': th.on || th.ink, '--gold-ink': th.ink, '--gold-ink-lg': th.ink,
      '--gold-pill': th.soft, '--gold-pill-ink': th.on || th.ink, '--f-display': head, '--f-sans': text
    };
    Object.keys(v).forEach(function (k) { root.style.setProperty(k, v[k]); BRAND_VARS.push(k); });
    root.setAttribute('data-brand', p.id);
    if (snow) snow.show(false);
    root.setAttribute('data-theme', 'light');   // the brand's own ground, whatever the device setting is
    idnFonts(th);
    themeChrome();
    renderBrandBar();
  }
  var BRAND_T = { en: 'Back to the portfolio', ar: 'ارجع للبورتفوليو' };
  function brandBack(p) { return p.identity.back ? p.identity.back[lang] : BRAND_T[lang]; }   // a guideline may word its own way back
  function brandHome(p) { return p.collection ? '#/work/' + p.collection : '#/client/' + p.client; }
  function renderBrandBar() {
    var b = $('#brandBack');
    b.hidden = !brandNow;
    if (!brandNow) return;
    b.href = brandHome(brandNow);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + esc(brandBack(brandNow)) + '</span>';
  }
  $('#brandBack').addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    goBack(this.getAttribute('href'));
  });
  // Rebuild the view so canvas-drawn pieces (portrait halftone, colour fill) pick up the new colours.
  function setTheme(t) {
    if (brandNow || t === theme()) return;
    var swap = function () {
      root.setAttribute('data-theme', t);
      if (snow) snow.theme(t === 'dark');
      themeChrome();
      if (current) { var r = current; current = null; show(r); enter(r); }
    };
    if (motion && current) G.to(view, { autoAlpha: 0, duration: M.fast, onComplete: function () { swap(); G.to(view, { autoAlpha: 1, duration: M.short, clearProps: 'all' }); } });
    else swap();
  }
  var onSystem = function (e) { setTheme(e.matches ? 'dark' : 'light'); };
  if (mqDark.addEventListener) mqDark.addEventListener('change', onSystem);
  else if (mqDark.addListener) mqDark.addListener(onSystem);   // Safari < 14
  // the page may have been restored from the back/forward cache while the device setting changed
  window.addEventListener('pageshow', function () { setTheme(mqDark.matches ? 'dark' : 'light'); themeChrome(); });

  /* ---------- sound (assets/js/sound.js): the tick on every control, and the optional background music ---------- */
  var sound = window.SiteSound ? window.SiteSound.mount({ button: document.getElementById('soundBtn'), viewer: viewer, lang: function () { return lang; } }) : null;
  window.__sound = sound;

  /* ---------- the two bars (owner, 2026-12-23) ----------
     Desktop: one of them at a time. The bottom bar leaves in the same frame the top bar starts to come back, and the
     other way round, because both are drawn from one number: 0 = top bar, 1 = bottom bar. The number is a critically
     damped spring (response .4 s, no bounce), so a change of direction half way turns both round from where they are,
     with the speed they had. Phones and tablets (owner, 2026-12-20): the bottom bar is the only navigation there, so it
     never leaves; only the top bar moves. */
  var barAt = 0, barV = 0, barTo = 0, barRun = false, turnY = 0, turnDir = 0;
  function drawBars() {
    header.style.setProperty('--bar', barAt.toFixed(4));
    $('#dock').style.setProperty('--bar', barAt.toFixed(4));
  }
  function stepBars(time, ms) {
    var dt = Math.min(.05, ms / 1000), w = 2 * Math.PI / .4, d = barAt - barTo, n = barV + w * d, e = Math.exp(-w * dt);
    barAt = barTo + (d + n * dt) * e;
    barV = (barV - w * n * dt) * e;
    if (Math.abs(barAt - barTo) < .0008 && Math.abs(barV) < .01) {
      barAt = barTo; barV = 0; barRun = false;
      G.ticker.remove(stepBars);
      $('#dock').classList.remove('is-moving');
    }
    drawBars();
  }
  function setBars(down) {
    down = !!down && !menuOpen && !brandNow;
    var d = $('#dock'), on = (down || DOCK_MQ.matches) && !menuOpen && !brandNow;
    header.classList.toggle('is-hidden', down);
    d.classList.toggle('is-on', on);
    if (on !== dockOn) { dockOn = on; $$('.dock__link', d).forEach(function (a) { a.tabIndex = on ? 0 : -1; }); }
    if (barTo === (down ? 1 : 0)) return;
    barTo = down ? 1 : 0;
    if (!G) { barAt = barTo; drawBars(); return; }
    d.classList.add('is-moving');
    if (!barRun) { barRun = true; G.ticker.add(stepBars); }
  }
  // the gold mark of the open page is one piece that glides from link to link
  function placeDockPill() {
    var d = $('#dock'), pill = $('.dock__pill', d), a = $('.dock__link[aria-current="page"]', d);
    if (!pill) return;
    pill.style.opacity = a && a.offsetWidth ? 1 : 0;
    if (!a || !a.offsetWidth) return;
    var first = !pill.style.clipPath;
    if (first) pill.style.transition = 'none';
    pill.style.clipPath = 'inset(' + a.offsetTop + 'px ' + (d.clientWidth - a.offsetLeft - a.offsetWidth) + 'px ' + (d.clientHeight - a.offsetTop - a.offsetHeight) + 'px ' + a.offsetLeft + 'px round 999px)';
    if (first) { void pill.offsetWidth; pill.style.transition = ''; }
  }
  if ('ResizeObserver' in window) new ResizeObserver(placeDockPill).observe($('#dock'));
  // the keyboard reached a link of the tucked-away top bar: bring it back
  header.addEventListener('focusin', function (e) { if (barTo && e.target.matches(':focus-visible')) setBars(false); });
  function onScroll(y) {
    setHeaderTone(y);
    // 16px in one direction decides, however slowly it is scrolled
    var dir = y > lastY ? 1 : y < lastY ? -1 : turnDir;
    if (dir !== turnDir) { turnDir = dir; turnY = lastY; }
    if (y < 140) setBars(false);
    else if (Math.abs(y - turnY) > 16) setBars(dir > 0);
    lastY = y;
  }

  /* ---------- the rig's robot, and the page change it makes ----------
     The robot stands in the corner of every page and opens /rig by turning into the workstation: it jumps to the middle
     while a dark stage opens from under its feet, its parts slide into a PC tower, and the tower lands where the 3D rig
     stands. On the rig page it is the host, perched on the stage; pressing it there plays the same thing backwards. */
  var BUDDY_T = {
    en: { say: 'See my rig', label: 'See my rig: the workstation behind the work', host: 'Fold it back', hostLabel: 'Close the rig and go back',
      play: { hint: 'Pick me up, I dare you', yell: 'Aaaaah!', hit: 'Ouch!', snow: 'My turn!', safe: 'Safe and sound' } },
    ar: { say: 'شوف جهازي', label: 'شوف جهازي: الجهاز اللي بيطلع عليه الشغل', host: 'اقفل ونرجع', hostLabel: 'اقفل صفحة الجهاز وارجع',
      play: { hint: 'جرّب تمسكني وتطيّرني', yell: 'آآآآآه!', hit: 'آه يا ضهري!', snow: 'طب خد بقى!', safe: 'وصلنا بالسلامة' } }
  };
  var buddy = null, rigFrom = null, rigExit = false, rigFly = null, rigMorphing = false;
  if (window.Buddy) buddy = window.Buddy.mount({ onClick: function (el) {
    if (busy) return;
    if (current.name === 'rig') { rigExit = true; goBack('#/'); return; }
    rigFrom = el.querySelector('.bot').getBoundingClientRect();   // wherever it is: in its corner, or out in the snow
    location.hash = '#/rig';
  },
  /* where it goes when it is left alone for 15 seconds. Desktop: along the snow bank, stopping short of the bottom bar.
     Phones: down onto the top edge of the bar, where a small drift gathers for it (the bar covers the bank itself). */
  away: function () {
    var W = window.innerWidth, H = window.innerHeight, b = buddy.bot.getBoundingClientRect(), dir = lang === 'ar' ? 1 : -1, d = $('#dock').getBoundingClientRect();
    var foot = b.bottom - b.height * .021;   // the soles, in the robot's box
    if (DOCK_MQ.matches) return { dir: dir, x: dir * Math.min(150, W * .34), y: Math.max(0, d.top - foot + 1), line: d.top + 1, phone: true };
    var far = Math.min(300, W * .2), mid = b.left + b.width / 2, room = (dir < 0 ? mid - (W / 2 + d.width / 2) : W / 2 - d.width / 2 - mid) - 90;
    return { dir: dir, x: dir * Math.max(120, Math.min(far, room)), y: H - 9 - foot };
  },
  onScene: function (on, way) {
    if (!snow) return;
    if (!on) snow.heap(null);
    else if (way.phone) { var b = buddy.bot.getBoundingClientRect(); snow.heap({ x: b.left + b.width / 2 + way.x + way.dir * 26, y: way.line, w: 42, h: 17 }); }
  },
  // what it says while it is played with (written only, no sound: owner, 2027-01-01), and the snow it throws at the screen
  words: function () { return BUDDY_T[lang].play; },
  onSplat: function (x, y) { if (snow) snow.splat(x, y); },
  onKick: function (x, dir, power) { if (snow) snow.kick(x, dir, power); },
  onToss: function (x, y) { if (snow) snow.toss(x, y); },
  onStep: function (x) { if (snow) snow.step(x); },
  onLand: function (x) { if (snow) snow.kick(x, 0, .3); } });
  window.__buddy = buddy;
  // the 3D scene's files start loading when the visitor reaches for the robot, so the real case is there when it lands
  if (buddy) ['pointerenter', 'focus', 'touchstart'].forEach(function (ev) {
    buddy.el.addEventListener(ev, function () {
      if (document.getElementById('threePre')) return;
      var l = document.createElement('link'); l.id = 'threePre'; l.rel = 'modulepreload'; l.href = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
      document.head.appendChild(l); loadRig().catch(function () {});
    }, { passive: true });
  });
  function placeBuddy(r) {
    if (!buddy) return;
    var T = BUDDY_T[lang], host = r.name === 'rig' ? $('#rigHost', view) : null;
    buddy.place(host);
    if (host) cleanups.push(function () { buddy.place(null); });   // before the page's markup is replaced
    buddy.show(r.name !== 'identity');
    if (r.name === 'identity') return;
    buddy.say(host ? T.host : T.say, host ? T.hostLabel : T.label, host ? 9000 : 6500);
    // phones: outside Home and the rig the bubble keeps folded, so it never sits on a page's text
    var hc = !host && r.name === 'home' ? $('.hero__copy', view) : null, bb = buddy.el.getBoundingClientRect();
    if (DOCK_MQ.matches && !host && (r.name !== 'home' || (hc && hc.getBoundingClientRect().bottom > bb.top - 6))) buddy.hush();   // short phones: it would cover the hero's links
  }
  // where the 3D case stands inside its view when the page opens (measured from rig-3d.js's opening camera), as the box
  // the robot's drawing uses: the drawn workstation and the real one cover each other
  function rigCaseRect() {
    var v = $('#rigView', view).getBoundingClientRect(), k = v.height * (v.width / v.height < .9 ? .736 : 1), u = .913 * k / 120;
    return { left: v.left + v.width / 2 - .09 * k - 60 * u, top: v.top + v.height / 2 + .027 * k - 69.85 * u, width: 120 * u, height: 140 * u };
  }
  function rigReadyThen(fn) {   // the 3D case is drawn (or cannot be): at most 1.8 s
    var t0 = performance.now(), iv = setInterval(function () {
      var v = $('#rigView', view);
      if (v && !v.classList.contains('is-ready') && !v.classList.contains('is-flat') && performance.now() - t0 < 1800) return;
      clearInterval(iv); fn();
    }, 30);
    return function () { clearInterval(iv); };
  }
  // the overlay: a dark stage that opens as a circle, and one robot moved with transforms only
  function rigOverlay(t) {
    var o = document.createElement('div');
    o.className = 'rigm'; o.setAttribute('aria-hidden', 'true');
    var cv = buddy.is3d() ? document.createElement('canvas') : null, b3 = cv && window.Bot3D.create(cv);
    o.innerHTML = '<div class="rigm__bg"></div><div class="rigm__bot"><div class="rigm__in">' + (b3 ? '' : window.Buddy.svg()) + '</div></div>';
    if (b3) { cv.className = 'rigm__gl'; o.appendChild(cv); }
    document.body.appendChild(o);
    var bot = $('.rigm__bot', o), inner = $('.rigm__in', o), svg = $('svg', o), bg = $('.rigm__bg', o), light = theme() !== 'dark';
    if (svg) $('[data-g="extra"]', svg).innerHTML = $('[data-g="extra"]', buddy.bot).innerHTML;   // it leaves with its cap on
    var W = window.innerWidth, H = window.innerHeight, big = Math.min(H * .46, W * .72, 420), bw = big * 120 / 140;
    bot.style.width = bw + 'px'; bot.style.height = big + 'px';
    var st = { t: t, r: 0, spin: t ? 1 : 0 };
    var me = { el: o, bot: bot, inner: inner, bg: bg, st: st,
      at: function (r) { return { x: r.left, y: r.top, scale: r.width / bw }; },
      draw: function () { if (svg) window.Buddy.pose(svg, st.t, light); },
      land: function (r) { rel = window.Bot3D ? window.Bot3D.landing($('#rigView', view).getBoundingClientRect(), r) : null; },
      clip: function (r) { var cx = r.left + r.width / 2, cy = r.top + r.height * .8; return function () { bg.style.clipPath = 'circle(' + Math.max(0, st.r).toFixed(1) + 'px at ' + cx.toFixed(1) + 'px ' + cy.toFixed(1) + 'px)'; }; },
      centre: { left: (W - bw) / 2, top: (H - big) / 2, width: bw, height: big }, full: Math.hypot(W, H) + 60 };
    /* 3D: one canvas over the whole screen, drawn every frame from the same tweens that move the drawing. The robot starts
       in the pose it was caught in (mid step, snow in its hands), runs into a neutral one, turns once on itself in the
       air, and its parts slide into the case under the camera of the 3D rig. */
    var rel = null, P0 = b3 ? buddy.pose() : null, N = b3 ? window.Bot3D.pose() : null, t0 = performance.now(), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (b3) {
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var paint = function () {
        if (!o.isConnected) { G.ticker.remove(paint); b3.free(); return; }
        var k = t ? 1 : Math.min(1, (performance.now() - t0) / 260), p = window.Bot3D.pose(), x = +G.getProperty(bot, 'x'), y = +G.getProperty(bot, 'y'), sc = +G.getProperty(bot, 'scale');
        k = k * k * (3 - 2 * k);
        Object.keys(p).forEach(function (n) { p[n] = Array.isArray(p[n]) ? p[n].map(function (v, i) { return P0[n][i] + (v - P0[n][i]) * k; }) : P0[n] + (N[n] - P0[n]) * k; });
        var sq = 1 - (+G.getProperty(inner, 'scaleY') || 1), up = Math.max(0, Math.sin(Math.PI * st.spin));
        p.crouch += Math.max(0, sq) * 4.2; p.air = 0; p.t = st.t; p.light = light ? 1 : 0; p.shadow = 0; p.cap = snow ? 1 : 0;
        p.yaw = P0.yaw * (1 - st.spin) + st.spin * Math.PI * 2 * (P0.yaw < 0 ? -1 : 1);
        p.armL[1] += 1.5 * up; p.armR[1] += 1.5 * up; p.footL[0] += .3 * up; p.footR[0] -= .34 * up; p.footL[1] += .2 * up; p.footR[1] += .3 * up; p.happy = up; p.fan = performance.now() / 160;
        b3.draw(p, window.Bot3D.flight({ left: x, top: y, width: bw * sc, height: big * sc }, rel, st.t, dpr));
      };
      G.ticker.add(paint); me.paint = paint;
    }
    me.draw();
    rigFly = o;
    return me;
  }
  // a hop between two places: across at an even pace, up and over, then a soft landing on its feet
  function rigHop(from, to, out) {
    var b = buddy.bot, home = b.getBoundingClientRect(), d = function (r) { return { x: r.left + r.width / 2 - home.left - home.width / 2, y: r.top + r.height - home.top - home.height }; };
    var a = d(from), z = d(to), peak = Math.min(a.y, z.y) - 62, tl = G.timeline();
    G.set(b, { x: a.x, y: a.y, scale: out ? 1 : .55, autoAlpha: out ? 1 : 0, transformOrigin: '50% 100%' });
    tl.to(b, { autoAlpha: out ? 1 : 1, duration: .08 }, 0)
      .to(b, { x: z.x, duration: .5, ease: 'none' }, 0)
      .to(b, { y: peak, duration: .24, ease: 'power2.out' }, 0)
      .to(b, { y: z.y, duration: .26, ease: 'power2.in' }, .24)
      .to(b, { scale: out ? .55 : 1, duration: .42, ease: 'power2.out' }, .04);
    if (out) tl.to(b, { autoAlpha: 0, duration: .1 }, .42);
    else tl.to(b, { scaleY: .84, scaleX: 1.1, duration: .07, ease: 'power2.out' }, .5).to(b, { scaleY: 1, scaleX: 1, duration: .34, ease: 'back.out(3)' }, .57);
    return tl;
  }
  function caseTop(r) { var w = buddy.bot.getBoundingClientRect(); return { left: r.left + r.width * .62 - w.width / 2, top: r.top + r.height * .09 - w.height * .55, width: w.width, height: w.height }; }

  /* Robot -> rig, about 1.3 s: it crouches and jumps to the middle while the stage opens from under its feet; the rig page
     is laid out behind the stage; on the way down every part of the robot becomes a part of the workstation, landing exactly
     where the 3D case stands. The drawing melts into the real case, and the robot hops out of it to its place. */
  function morphToRig(r) {
    var from = rigFrom, o = rigOverlay(0), clip = o.clip(from), start = o.at(from), mid = o.at(o.centre), dead = false, wait = null;
    rigFrom = null; busy = true; navTarget = r; navShown = false; rigMorphing = true;
    G.set(o.bot, start); clip();
    buddy.show(false); buddy.quiet(true);   // the bubble waits until it stands somewhere
    var gone = function () { dead = true; buddy.quiet(false); rigMorphing = false; root.classList.remove('rig-lands'); if (wait) wait(); G.killTweensOf([o.bot, o.inner, o.bg, o.st, buddy.bot]); G.set(buddy.bot, { clearProps: 'all' }); if (rigFly === o.el) rigFly = null; o.el.remove(); };
    var tl = G.timeline({ onComplete: function () { busy = false; navTl = null; } });
    tl.to(o.inner, { scaleY: .82, scaleX: 1.1, duration: .11, ease: 'power2.out' }, 0)
      .to(o.inner, { scaleY: 1.1, scaleX: .94, duration: .12, ease: 'power2.out' }, .11)
      .to(o.inner, { scaleY: 1, scaleX: 1, duration: .3, ease: 'power2.out' }, .24)
      .to(o.st, { r: o.full, duration: .5, ease: 'power2.in', onUpdate: clip }, .08)
      .to(o.st, { spin: 1, duration: .62, ease: 'power2.inOut' }, .12)
      .to(o.bot, { x: mid.x, scale: mid.scale, duration: .46, ease: 'power2.inOut' }, .11)
      .to(o.bot, { y: mid.y - 24, duration: .46, ease: 'power3.out' }, .11)
      .add(function () {
        navShown = true; show(navTarget); buddy.show(false);
        // another page was asked for on the way: it opens behind the stage, the stage fades, the robot is back in its corner
        if (navTarget.name !== 'rig') { G.to(o.el, { autoAlpha: 0, duration: .25, ease: 'power2.out', onComplete: function () { gone(); placeBuddy(current); } }); enter(navTarget); return; }
        root.classList.add('rig-lands');
        cleanups.push(gone);
        var land = o.at(rigCaseRect()); o.land(rigCaseRect());
        G.to(o.bot, { x: land.x, scale: land.scale, duration: .62, ease: 'power3.inOut' });
        G.to(o.bot, { y: land.y, duration: .62, ease: 'power3.inOut' });
        G.to(o.st, { t: 1, duration: .62, ease: 'power3.inOut', onUpdate: o.draw });
        G.to(o.inner, { scaleY: .97, scaleX: 1.015, duration: .08, ease: 'power2.out', delay: .58 });
        G.to(o.inner, { scaleY: 1, scaleX: 1, duration: .3, ease: 'back.out(2.4)', delay: .66 });
        G.to(o.bg, { autoAlpha: 0, duration: .36, ease: 'power2.out', delay: .4 });
        G.delayedCall(.36, function () { if (!dead) enter(navTarget); });
        G.delayedCall(.7, function () {
          if (dead) return;
          wait = rigReadyThen(function () {
            if (dead) return;
            root.classList.add('rig-shows');
            G.to([o.bot].concat($$('.rigm__gl', o.el)), { autoAlpha: 0, duration: .34, ease: 'power1.inOut', delay: .06 });
            placeBuddy(navTarget);
            rigHop(caseTop(rigCaseRect()), buddy.bot.getBoundingClientRect(), false).eventCallback('onComplete', function () {
              root.classList.remove('rig-shows'); gone();
            });
          });
        });
      }, .6)
      .to({}, { duration: .72 }, .62);
    navTl = tl;
  }
  // rig -> robot, the same story backwards: it hops into the case, the case folds up around it, and it lands in its corner
  function rigMorphOut(r) {
    var o = rigOverlay(1), at = rigCaseRect(), clip = o.clip(at), mid = o.at(o.centre), gl = $('.rig__gl', view);
    busy = true; navTarget = r; navShown = false;
    buddy.quiet(true); o.land(at);
    G.set(o.bot, Object.assign(o.at(at), { autoAlpha: 0 })); G.set($$('.rigm__gl', o.el), { autoAlpha: 0 }); clip();
    var here = buddy.bot.getBoundingClientRect(), hop = rigHop(here, caseTop(at), true);
    var tl = G.timeline({ onComplete: function () { busy = false; navTl = null; if (rigFly === o.el) rigFly = null; o.el.remove(); } });
    tl.add(hop, 0)
      .to([o.bot].concat($$('.rigm__gl', o.el)), { autoAlpha: 1, duration: .2, ease: 'power1.inOut' }, .26);
    if (gl) tl.to(gl, { opacity: 0, duration: .22, ease: 'power1.inOut' }, .34);
    tl.to(o.inner, { scaleY: .95, scaleX: 1.02, duration: .08, ease: 'power2.out' }, .48)
      .to(o.inner, { scaleY: 1, scaleX: 1, duration: .2, ease: 'power2.out' }, .56)
      .to(o.st, { r: o.full, duration: .42, ease: 'power2.in', onUpdate: clip }, .5)
      .to(o.bot, Object.assign(mid, { duration: .5, ease: 'power3.inOut' }), .56)
      .to(o.st, { t: 0, duration: .5, ease: 'power3.inOut', onUpdate: o.draw }, .56)
      .to(o.st, { spin: 0, duration: .56, ease: 'power2.inOut' }, 1.02)
      .add(function () {
        navShown = true;
        G.set(buddy.bot, { clearProps: 'all' });
        show(navTarget);
        var home = buddy.bot.getBoundingClientRect(), close = o.clip(home), land = o.at(home);
        buddy.show(false);
        close();
        G.to(o.st, { r: 0, duration: .5, ease: 'power2.out', onUpdate: close });
        G.to(o.bot, { x: land.x, scale: land.scale, duration: .5, ease: 'power2.inOut' });
        G.to(o.bot, { y: land.y, duration: .5, ease: 'power2.in' });
        enter(navTarget);
      }, 1.08)
      .add(function () {
        buddy.quiet(false); placeBuddy(navTarget);
        G.set([o.bot].concat($$('.rigm__gl', o.el)), { autoAlpha: 0 });
        G.fromTo(buddy.bot, { scaleY: .82, scaleX: 1.12, transformOrigin: '50% 100%' }, { scaleY: 1, scaleX: 1, duration: .4, ease: 'back.out(3)', clearProps: 'all' });
      }, 1.59);
    navTl = tl;
  }

  /* ---------- season (owner, 2026-12-23) ----------
     Snow, its bank and the robot's cap exist only until the end of 10 January 2027 in Cairo. After that nothing here
     runs: snow.js is not even requested. */
  var SNOW_UNTIL = new Date('2027-01-11T00:00:00+02:00').getTime(), snow = null;
  function startSnow() {
    if (new Date().getTime() >= SNOW_UNTIL) return;
    var sc = document.createElement('script');
    sc.src = 'assets/js/snow.js' + (VER ? '?v=' + VER : '');
    sc.onload = function () {
      sc.remove();
      if (!window.Snow || new Date().getTime() >= SNOW_UNTIL) return;
      snow = window.Snow.start({ dark: theme() === 'dark', until: SNOW_UNTIL, onStop: function () { snow = null; window.__snow = null; if (buddy) buddy.dress(''); } });
      window.__snow = snow;
      snow.show(!brandNow);
      if (buddy) snow.aim({ box: buddy.box, hit: buddy.snowed });
      if (buddy) buddy.dress('<path d="M21 31C20 17 34 10 60 10S100 17 99 31C95 35 91 28 86 32 81 36 77 29 71 32 65 35 61 28 54 32 48 36 44 29 38 32 32 36 26 34 21 31Z" fill="#F6FAF8"/>');
    };
    document.head.appendChild(sc);
  }

  /* ---------- micro-interactions ---------- */
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var cx, cy;
  if (fine && G && !reduce) {
    cx = G.quickTo(cursor, 'x', { duration: M.fast, ease: M.ui });
    cy = G.quickTo(cursor, 'y', { duration: M.fast, ease: M.ui });
    window.addEventListener('pointermove', function (e) { cursor.classList.add('is-on'); cx(e.clientX); cy(e.clientY); }, { passive: true });
    document.addEventListener('pointerleave', function () { cursor.classList.remove('is-on'); });
  }
  function bindCursorTargets(ctx) {
    if (!cx) return;
    $$('[data-cursor]', ctx).forEach(function (el) {
      if (el._cur) return; el._cur = true;
      el.addEventListener('pointerenter', function () { $('#cursorLabel').textContent = el.getAttribute('data-cursor'); cursor.classList.add('is-label'); });
      el.addEventListener('pointerleave', function () { cursor.classList.remove('is-label'); });
    });
  }
  function bindMagnetic(ctx) {
    if (!fine || !motion) return;
    $$('[data-magnetic]', ctx).forEach(function (el) {
      var mx = G.quickTo(el, 'x', { duration: M.short, ease: M.ui }), my = G.quickTo(el, 'y', { duration: M.short, ease: M.ui });
      el.addEventListener('pointermove', function (e) {
        var b = el.getBoundingClientRect();
        mx((e.clientX - b.left - b.width / 2) * .3); my((e.clientY - b.top - b.height / 2) * .4);
      });
      el.addEventListener('pointerleave', function () { G.to(el, { x: 0, y: 0, duration: M.long, ease: M.spring }); });
    });
  }

  /* ---------- smooth scroll ---------- */
  function initLenis() {
    if (!motion || !window.Lenis) { window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true }); return; }
    lenis = new window.Lenis({ lerp: .1, wheelMultiplier: 1 });
    lenis.on('scroll', ST.update);
    lenis.on('scroll', function (e) { onScroll(e.scroll); });
    G.ticker.add(function (time) { lenis.raf(time * 1000); });
    G.ticker.lagSmoothing(0);
  }

  // Crossing the desktop breakpoint switches the morph on or off, so the home view is rebuilt.
  var mqDesk = window.matchMedia('(min-width: 901px)');
  var onMq = function () { if (current && current.name === 'home' && viewer.hidden) { var r = current; current = null; show(r); enter(r); } };
  if (mqDesk.addEventListener) mqDesk.addEventListener('change', onMq);
  // Turning a tablet (or toggling Desktop site) can switch between the stacked and the desktop hero at the same width.
  if (STACK_MQ.addEventListener) STACK_MQ.addEventListener('change', onMq);

  /* ---------- boot ---------- */
  // Each view starts at the top (or at its own anchor); the browser's own restore would desync smooth scrolling.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  applyChrome();
  initLenis();
  window.addEventListener('hashchange', onRoute);
  // Back/Forward between /cv and a hash page changes the path, and the browser then sends no hashchange: route from
  // popstate when the page really changed (after any hashchange of the same step has been handled).
  window.addEventListener('popstate', function () {
    setTimeout(function () {
      var r = parse(), at = busy && navTarget ? navTarget : current;
      if (at && (r.name !== at.name || r.param !== at.param)) onRoute();
    }, 0);
  });
  window.addEventListener('resize', function () { if (current && current.name === 'work') setFilterState(false); });
  // No loading screen: the first page is drawn at once (the owner asked for a direct, fast entry, 2026-12-10).
  onRoute(); booted = true;
  setBars(false);
  startSnow();
  if (DOCK_MQ.addEventListener) DOCK_MQ.addEventListener('change', function () { if (menuOpen) closeMenu(true); setBars(false); });
})();
