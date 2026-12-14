/* Service worker: makes the site installable and keeps the shell available offline.
   Safe by design:
   - Only same-origin GET requests are touched. Supabase (content, analytics, realtime), YouTube, Drive, Google Fonts,
     Clarity and every other host go straight to the network.
   - /api/* (contact form), /admin, /_vercel/* (Vercel Analytics) and the CV PDF download are never cached.
   - Pages are network-first (a new deployment shows at once); the cached copy is used only offline.
   - Local CSS/JS carry ?v=<build> from build.js, so they can be cache-first; images and fonts are
     stale-while-revalidate with a size cap.
   build.js replaces __BUILD__ so each deployment gets fresh caches and drops the old ones. */
var V = '__BUILD__';
var SHELL = 'pa-shell-' + V;
var RUNTIME = 'pa-rt-' + V;
var RUNTIME_MAX = 160;
var PRECACHE = ['/', '/cv', '/manifest.webmanifest', '/assets/icons/icon-192.png', '/assets/icons/icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) {
    // One missing file must not block the install.
    return Promise.all(PRECACHE.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('pa-') === 0 && k !== SHELL && k !== RUNTIME; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function skip(url) {
  var p = url.pathname;
  return p.indexOf('/api/') === 0 || p === '/admin' || p.indexOf('/admin.') === 0 || p.indexOf('/_vercel/') === 0 ||
    /\.pdf$/i.test(p) || p === '/sw.js' || p.indexOf('/assets/js/supabase-config') === 0 || p.indexOf('/assets/js/admin') === 0;
}

function trim(cache) {
  return cache.keys().then(function (keys) {
    if (keys.length <= RUNTIME_MAX) return;
    return Promise.all(keys.slice(0, keys.length - RUNTIME_MAX).map(function (k) { return cache.delete(k); }));
  });
}

function put(name, req, res) {
  if (!res || res.status !== 200 || res.type !== 'basic') return;
  var copy = res.clone();
  caches.open(name).then(function (c) { return c.put(req, copy).then(function () { if (name === RUNTIME) return trim(c); }); });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin || skip(url)) return;
  if (req.headers.has('range')) return; // audio/video byte ranges: let the browser handle them

  // Pages: network first, cached shell when offline.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      if (url.pathname === '/' || url.pathname === '/cv') put(SHELL, url.pathname, res);
      return res;
    }).catch(function () {
      return caches.match(url.pathname === '/cv' ? '/cv' : '/').then(function (r) { return r || caches.match('/'); });
    }));
    return;
  }

  var versioned = /\.(css|js)$/.test(url.pathname) && url.searchParams.has('v');
  var asset = /^\/assets\/|^\/manifest\.webmanifest$/.test(url.pathname);
  if (!asset) return;

  if (versioned) {
    // Cache first: the ?v= changes with every build.
    e.respondWith(caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) { put(RUNTIME, req, res); return res; });
    }));
    return;
  }

  // Images, fonts, posters, logos: stale-while-revalidate.
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (res) { put(RUNTIME, req, res); return res; });
    if (hit) { net.catch(function () {}); return hit; }
    return net;
  }));
});
