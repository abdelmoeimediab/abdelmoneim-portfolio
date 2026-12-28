/* Visitor analytics (light, anonymous, never blocks the page).
   - Live visitors: Supabase Realtime Presence on channel "portfolio-live" over a plain WebSocket (no library, no rows).
   - Counts: insert-only rows in public.portfolio_analytics: 'visit' (once per tab session: source, device, language),
     'view' (a page, company page or piece opened) and 'time' (active seconds spent on it; idle and hidden time is not
     counted). Ids are random: a browser id in localStorage and a session id in sessionStorage. No IP, no user agent.
   - Microsoft Clarity (when the build has a Clarity id) and Vercel Web Analytics load from here too, so they follow the
     same opt-out.
   Nothing is sent when: the browser is signed in to /admin, "Ignore my device" is on (localStorage pa_ignore = 1, or
   open the site once with ?pa-ignore=1; ?pa-ignore=0 turns it off), it is a bot, or it is localhost (add ?pa=1 there
   to test). Our own events start as soon as the page is parsed; Clarity and Vercel wait for the page to load. */
(function () {
  'use strict';
  var cfg = window.SUPABASE_CONFIG || {};
  var opt = window.SITE_ANALYTICS || {};
  var host = location.hostname;
  var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(host) || /\.localhost$/.test(host);

  function store(s, k, v) {
    try {
      var o = window[s];
      if (v === undefined) return o.getItem(k);
      if (v === null) o.removeItem(k); else o.setItem(k, v);
    } catch (e) {}
    return null;
  }
  function signedInToAdmin() {
    try {
      for (var i = 0; i < localStorage.length; i++) if (/^sb-[a-z0-9]+-auth-token$/.test(localStorage.key(i))) return true;
    } catch (e) {}
    return false;
  }
  var q = location.search;
  if (/[?&]pa-ignore=1/.test(q)) store('localStorage', 'pa_ignore', '1');
  if (/[?&]pa-ignore=0/.test(q)) store('localStorage', 'pa_ignore', null);
  if (local && /[?&]pa=1/.test(q)) store('sessionStorage', 'pa_force', '1');
  var force = local && store('sessionStorage', 'pa_force') === '1';
  function ignored() {
    return store('localStorage', 'pa_ignore') === '1' || signedInToAdmin() ||
      (local && !force) || (navigator.webdriver && !force) ||
      /bot|crawl|spider|slurp|headless|lighthouse|preview/i.test(navigator.userAgent || '');
  }
  if (ignored()) return;

  /* ---------- Vercel Web Analytics + Microsoft Clarity ---------- */
  function addScript(src, attrs) {
    var s = document.createElement('script');
    s.src = src; s.async = true;
    for (var k in attrs || {}) s.setAttribute(k, attrs[k]);
    document.head.appendChild(s);
  }
  function loadVendors() {
    if (!local && opt.vercel !== false) {
      window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
      // Hash routes (#/client/x) become paths (/client/x) so Vercel's report lists pages, not just "/".
      window.va('beforeSend', function (ev) {
        if (ignored()) return null;
        try {
          var u = new URL(ev.url), h = u.hash.replace(/^#\/?/, '');
          if (h) { u.pathname = '/' + h; u.hash = ''; ev.url = u.toString(); }
        } catch (e) {}
        return ev;
      });
      addScript('/_vercel/insights/script.js', { defer: '' });
    }
    var cid = String(opt.clarityId || '');
    if (!local && /^[a-z0-9]{6,20}$/i.test(cid)) {   // never from localhost, even with ?pa=1 (keeps test sessions out of Clarity)
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      addScript('https://www.clarity.ms/tag/' + cid);
    }
  }

  /* ---------- who / where (anonymous) ---------- */
  var okCfg = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.url || '') && (cfg.anonKey || '').length > 20;
  function rid(n) {
    var a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', b = new Uint8Array(n), s = '';
    (window.crypto || window.msCrypto).getRandomValues(b);
    for (var i = 0; i < n; i++) s += a[b[i] % a.length];
    return s;
  }
  var visitor = store('localStorage', 'pa_vid');
  if (!visitor || !/^[A-Za-z0-9]{16}$/.test(visitor)) { visitor = rid(16); store('localStorage', 'pa_vid', visitor); }
  var session = store('sessionStorage', 'pa_sid'), newSession = false;
  if (!session || !/^[A-Za-z0-9]{16}$/.test(session)) { session = rid(16); newSession = true; store('sessionStorage', 'pa_sid', session); }

  function device() {
    var w = Math.min(screen.width || innerWidth, screen.height || innerHeight);
    var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    if (coarse && w < 600) return 'mobile';
    if (coarse && w < 1100) return 'tablet';
    return innerWidth < 600 ? 'mobile' : 'desktop';
  }
  var KNOWN = [
    [/(^|\.)linkedin\.com$|^lnkd\.in$/, 'linkedin'], [/(^|\.)behance\.net$/, 'behance'],
    [/(^|\.)instagram\.com$/, 'instagram'], [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'facebook'],
    [/(^|\.)(whatsapp\.com|wa\.me)$/, 'whatsapp'], [/(^|\.)(t\.co|twitter\.com|x\.com)$/, 'x'],
    [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'], [/(^|\.)google\.[a-z.]+$/, 'google'], [/(^|\.)bing\.com$/, 'bing'],
    [/(^|\.)(t\.me|telegram\.org)$/, 'telegram'], [/(^|\.)dribbble\.com$/, 'dribbble'], [/(^|\.)github\.com$/, 'github'],
    [/(^|\.)tiktok\.com$/, 'tiktok'], [/(^|\.)(chatgpt\.com|openai\.com)$/, 'chatgpt'], [/(^|\.)vercel\.app$/, 'vercel']
  ];
  function clean(s) { s = String(s || '').toLowerCase().replace(/[^a-z0-9.-]/g, '').slice(0, 60); return s || null; }
  // Android apps send "android-app://<package>" as the referrer; iOS in-app browsers send none, but name
  // themselves in the user agent. Both are mapped to the network's name instead of "direct".
  var APPS = [
    [/linkedin/, 'linkedin'], [/instagram/, 'instagram'], [/facebook|katana|orca|fban|fbav|fb_iab/, 'facebook'],
    [/whatsapp/, 'whatsapp'], [/twitter/, 'x'], [/telegram/, 'telegram'], [/musical|tiktok|bytedance|zhiliaoapp/, 'tiktok'],
    [/snapchat/, 'snapchat'], [/youtube/, 'youtube'], [/behance/, 'behance'], [/android\.gm$/, 'gmail'],
    [/googlequicksearchbox|google/, 'google']
  ];
  function appName(s) { s = String(s || '').toLowerCase(); for (var i = 0; i < APPS.length; i++) if (APPS[i][0].test(s)) return APPS[i][1]; return null; }
  function inApp() {
    var ua = navigator.userAgent || '';
    var m = ua.match(/Instagram|LinkedInApp|FBAN|FBAV|FB_IAB|WhatsApp|Twitter|TikTok|musical_ly|BytedanceWebview|Snapchat|Telegram/i);
    return m ? appName(m[0]) : null;
  }
  function source() {
    var m = q.match(/[?&]utm_source=([^&#]+)/);
    if (m) { try { return clean(decodeURIComponent(m[1])); } catch (e) { return clean(m[1]); } }
    var r = document.referrer, u;
    if (!r) return inApp() || 'direct';
    try { u = new URL(r); } catch (e) { return inApp() || 'direct'; }
    if (u.protocol === 'android-app:') return appName(u.hostname) || clean('app.' + u.hostname);
    var h = u.hostname.replace(/^www\./, '').toLowerCase();
    if (h === host.replace(/^www\./, '')) return inApp() || 'direct';
    for (var i = 0; i < KNOWN.length; i++) if (KNOWN[i][0].test(h)) return KNOWN[i][1];
    return clean(h);
  }
  function lang() { return document.documentElement.lang === 'ar' ? 'ar' : 'en'; }

  /* ---------- the current view ---------- */
  var S = window.SITE || {};
  function find(list, id) { list = list || []; for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function slug(s, max) { s = String(s || ''); return /^[a-z0-9-]+$/.test(s) && s.length <= max ? s : null; }
  function pid(s) { s = String(s || ''); return /^[A-Za-z0-9_-]{1,80}$/.test(s) ? s : null; }
  var openPiece = null;
  function routeView() {
    // the CV page has its own address (/cv, no hash) and can also be opened as #/cv
    if (!location.hash && /^\/cv(\.html)?\/?$/.test(location.pathname)) return { page: 'cv' };
    var h = (location.hash || '').replace(/^#\/?/, '').split('/'), name = h[0] || 'home', p;
    if (openPiece && (p = find(S.projects, openPiece))) {
      return { page: 'project', company: slug(p.client, 80), project: pid(p.id), category: slug(p.category, 40) };
    }
    if (name === 'client' && find(S.companies, h[1])) return { page: 'client', company: slug(h[1], 80) };
    if (name === 'identity' && (p = find(S.projects, h[1]))) return { page: 'identity', company: slug(p.client, 80), project: pid(p.id), category: slug(p.category, 40) };
    if (name === 'campaign' && (p = find(S.projects, h[1]))) return { page: 'project', company: slug(p.client, 80), project: pid(p.id), category: slug(p.category, 40) };
    if (name === 'work') return { page: 'work', category: find(S.categories, h[1]) ? slug(h[1], 40) : null };
    if (['experience', 'contact', 'rig', 'cv'].indexOf(name) !== -1) return { page: name };
    return { page: 'home' };
  }
  function keyOf(v) { return [v.page, v.company, v.project, v.category].join('|'); }

  /* ---------- sending ---------- */
  var queue = [], sendTimer = 0;
  function row(event, v, seconds) {
    return {
      event: event, visitor_id: visitor, session_id: session, page: v.page,
      company: v.company || null, project: v.project || null, category: v.category || null,
      seconds: seconds || 0, lang: lang(), device: dev, source: event === 'visit' ? src : null
    };
  }
  function push(r, now) { if (!okCfg) return; queue.push(r); clearTimeout(sendTimer); if (now) send(); else sendTimer = setTimeout(send, 1500); }
  function send() {
    clearTimeout(sendTimer);
    if (!queue.length || ignored()) { queue = []; return; }
    var body = JSON.stringify(queue); queue = [];
    try {
      fetch(cfg.url + '/rest/v1/portfolio_analytics', {
        method: 'POST', keepalive: body.length < 60000, credentials: 'omit',
        headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + cfg.anonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: body
      }).catch(function () {});
    } catch (e) {}
  }

  /* ---------- active time ---------- */
  var IDLE = 120000;            // no input for 2 minutes = away
  // Time counts from the moment the page opened, not from when this script got going.
  var openedFor = Math.min(Math.round((window.performance && performance.now()) || 0), 15000);
  var lastInput = Date.now(), acc = document.visibilityState === 'visible' ? openedFor : 0, tickAt = Date.now();
  function tick() {
    var now = Date.now(), dt = now - tickAt;
    tickAt = now;
    if (document.visibilityState === 'visible' && now - lastInput < IDLE && dt < 10000) acc += dt;
  }
  function flushTime(now) {
    tick();
    var s = Math.round(acc / 1000);
    if (s >= 1 && cur) push(row('time', cur, Math.min(s, 1800)), now);
    acc = 0;
  }

  /* ---------- presence ---------- */
  var ws = null, wsRef = 0, joinRef = null, hb = 0, retry = 0, closeTimer = 0, wsWanted = false;
  var TOPIC = 'realtime:portfolio-live';
  function wsSend(m) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); }
  function track() {
    if (!joinRef || !cur) return;
    wsSend({ topic: TOPIC, event: 'presence', ref: String(++wsRef), join_ref: joinRef,
      payload: { type: 'presence', event: 'track', payload: { page: cur.page, company: cur.company || null, project: cur.project || null, lang: lang(), device: dev, since: Date.now() } } });
  }
  function wsOpen() {
    wsWanted = true;
    if (ws || !okCfg || !('WebSocket' in window)) return;
    try { ws = new WebSocket(cfg.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(cfg.anonKey) + '&vsn=1.0.0'); }
    catch (e) { ws = null; return; }
    joinRef = null;
    ws.onopen = function () {
      retry = 0;
      var r = String(++wsRef);
      wsSend({ topic: TOPIC, event: 'phx_join', ref: r, join_ref: r,
        payload: { config: { broadcast: { self: false, ack: false }, presence: { key: session, enabled: true }, private: false }, access_token: cfg.anonKey } });
      ws._join = r;
      hb = setInterval(function () { wsSend({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++wsRef) }); }, 25000);
    };
    ws.onmessage = function (e) {
      var m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m.event === 'phx_reply' && ws && m.ref === ws._join && m.payload && m.payload.status === 'ok') { joinRef = ws._join; track(); }
    };
    ws.onclose = function () {
      clearInterval(hb); ws = null; joinRef = null;
      if (wsWanted && retry < 6) setTimeout(function () { if (wsWanted && !ws) wsOpen(); }, Math.min(30000, 2000 * Math.pow(2, retry++)));
    };
    ws.onerror = function () {};
  }
  function wsClose() { wsWanted = false; clearInterval(hb); if (ws) { try { ws.close(); } catch (e) {} } ws = null; joinRef = null; }

  /* ---------- wiring ---------- */
  var cur = null, dev, src;
  function onView() {
    if (ignored()) { stop(); return; }
    var v = routeView();
    if (cur && keyOf(v) === keyOf(cur)) return;
    flushTime(false);
    cur = v;
    push(row('view', v));
    track();
  }
  var stopped = false;
  function stop() { if (stopped) return; stopped = true; queue = []; wsClose(); }

  function start() {
    if (stopped) return;
    S = window.SITE || {};
    dev = device(); src = source();
    cur = routeView();
    if (newSession) push(row('visit', cur));
    push(row('view', cur), true);   // the first view goes out at once: a phone visitor may leave within seconds
    // Clarity and Vercel are bigger scripts: they wait for the page to finish loading (or 4 s, whichever is first).
    var vendorsDone = false, vendors = function () { if (!vendorsDone) { vendorsDone = true; loadVendors(); } };
    if (document.readyState === 'complete') setTimeout(vendors, 500);
    else { window.addEventListener('load', function () { setTimeout(vendors, 500); }, { once: true }); setTimeout(vendors, 4000); }
    wsOpen();
    setInterval(function () { tick(); if (acc >= 60000) flushTime(false); }, 5000);
    window.addEventListener('hashchange', function () { setTimeout(onView, 0); });
    // Back/Forward to or from /cv changes only the path (no hashchange); onView skips repeats of the same view
    window.addEventListener('popstate', function () { setTimeout(onView, 50); });
    window.addEventListener('pa:viewer', function (e) { openPiece = e.detail || null; onView(); });
    ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (t) {
      window.addEventListener(t, function () { if (Date.now() - lastInput > IDLE) tickAt = Date.now(); lastInput = Date.now(); }, { passive: true, capture: true });
    });
    // Language switch: re-announce presence with the new language.
    if (window.MutationObserver) new MutationObserver(function () { track(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        flushTime(true); send();
        clearTimeout(closeTimer); closeTimer = setTimeout(wsClose, 30000);   // a tab left in the background is not "live"
      } else {
        clearTimeout(closeTimer); tickAt = Date.now(); lastInput = Date.now();
        if (!stopped && !ws) { retry = 0; wsOpen(); }
      }
    });
    window.addEventListener('pagehide', function () { flushTime(true); send(); wsClose(); });
  }

  // Start right after the page is parsed (this file is deferred) once the browser has a free moment (max 1.5 s).
  // Waiting for the full "load" lost phone visitors who left before every image and video had loaded.
  if (window.requestIdleCallback) requestIdleCallback(start, { timeout: 1500 }); else setTimeout(start, 300);
})();
