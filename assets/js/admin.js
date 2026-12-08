/* Admin dashboard (/admin).
   Sign-in: Supabase Auth (email + password). After sign-in the account must be listed in portfolio_admins
   (checked with is_portfolio_admin()); anyone else is signed out at once. The database enforces the same rule on
   every write (row-level security), so hiding this page is not what protects the content.
   Editing: each section edits a draft and "Save" writes only that section's fields to Supabase. The live site
   changes only after "Publish", which asks the portfolio-publish Edge Function to rebuild the site on Vercel.
   Local preview without signing in (localhost only): /admin.html?demo  (read-only, saving is off). */
(function () {
  'use strict';

  var cfg = window.SUPABASE_CONFIG;
  var DEMO = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]demo\b/.test(location.search);
  var BUCKET = 'portfolio-media';
  var SITE_ORIGIN = 'https://abdelmoneim-portfolio-theta.vercel.app/';
  var sb = null, user = null;
  var data = { site: null, circle: [], projects: [], companies: [] };
  var draft = null, dirty = false, current = 'hero';

  /* ---------- helpers ---------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function get(o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function set(o, path, v) {
    var ks = path.split('.'), last = ks.pop();
    var t = ks.reduce(function (a, k) { if (a[k] == null) a[k] = /^\d+$/.test(k) ? [] : {}; return a[k]; }, o);
    t[last] = v;
  }
  // site files are stored as absolute production URLs; show them from production too
  function abs(u) { return !u ? '' : /^(https?:|data:|blob:)/.test(u) ? u : SITE_ORIGIN + u; }
  function companyById(id) { for (var i = 0; i < data.companies.length; i++) if (data.companies[i].id === id) return data.companies[i]; return null; }
  function projectById(id) { for (var i = 0; i < data.projects.length; i++) if (data.projects[i].id === id) return data.projects[i]; return null; }
  function coName(c) { return c ? c.nameEn : 'شغل مستقل'; }
  function posterOf(p) {
    if (!p) return '';
    if (p.poster) return abs(p.poster);
    if (p.youtube) return 'https://i.ytimg.com/vi/' + encodeURIComponent(p.youtube) + '/hqdefault.jpg';
    if (p.drive) return abs('assets/posters/' + encodeURIComponent(p.drive) + '.jpg');
    var s = p.slides && p.slides[0];
    return s ? abs('assets/posters/' + encodeURIComponent(s) + '.jpg') : abs(p.src);
  }

  /* Text that the site prints as HTML (About paragraphs, Creative Circle roles, the certificates line).
     The dashboard shows it as plain text; on save it is escaped and, in Arabic, every English run is wrapped in
     <bdi dir="ltr"> so it keeps its direction (brand names, tools). */
  function htmlToText(h) {
    var d = document.createElement('div');
    d.innerHTML = String(h || '');
    return d.textContent;
  }
  function textToHtml(t, ar) {
    t = String(t || '').trim();
    if (!ar) return esc(t);
    var out = '', last = 0, re = /[A-Za-z0-9][A-Za-z0-9&.'’+\-/ ]*[A-Za-z0-9+]|[A-Za-z]/g, m;
    while ((m = re.exec(t))) {
      if (!/[A-Za-z]/.test(m[0])) continue;
      out += esc(t.slice(last, m.index)) + '<bdi dir="ltr">' + esc(m[0]) + '</bdi>';
      last = m.index + m[0].length;
    }
    return out + esc(t.slice(last));
  }

  var toastT = 0;
  function toast(msg, bad) {
    var el = $('#toast');
    el.textContent = msg; el.classList.toggle('is-bad', !!bad); el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, bad ? 6000 : 3200);
  }

  /* ---------- theme ---------- */
  $('#themeBtn').addEventListener('click', function () {
    var t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch (e) {}
  });

  /* ---------- sign in ---------- */
  function showGate(msg) {
    $('#app').hidden = true; $('#gate').hidden = false;
    var err = $('#loginErr');
    err.hidden = !msg; err.textContent = msg || '';
    setTimeout(function () { $('#loginEmail').focus(); }, 0);
  }

  async function checkAdmin() {
    var r = await sb.rpc('is_portfolio_admin');
    return !r.error && r.data === true;
  }

  async function start() {
    if (DEMO) {
      var bar = document.createElement('p');
      bar.className = 'demo';
      bar.textContent = 'معاينة محلية من غير تسجيل دخول: البيانات حقيقية، لكن الحفظ والنشر مقفولين.';
      document.body.insertBefore(bar, document.body.firstChild);
    }
    if (!cfg || !window.supabase) { showGate('إعدادات Supabase مش موجودة في النسخة دي من الموقع.'); $('#loginBtn').disabled = true; return; }
    sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, autoRefreshToken: true } });
    if (DEMO) { await load(); return; }
    var s = await sb.auth.getSession();
    if (s.data && s.data.session) {
      user = s.data.session.user;
      if (await checkAdmin()) { await load(); return; }
      await sb.auth.signOut();
    }
    showGate();
  }

  $('#loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var email = $('#loginEmail').value.trim(), pass = $('#loginPass').value, btn = $('#loginBtn');
    if (!email || !pass) { showGate('اكتب الإيميل والباسورد.'); return; }
    btn.disabled = true; btn.textContent = 'بيتأكد…';
    var r = await sb.auth.signInWithPassword({ email: email, password: pass });
    $('#loginPass').value = '';
    if (r.error) { btn.disabled = false; btn.textContent = 'دخول'; showGate('الإيميل أو الباسورد غلط.'); return; }
    user = r.data.user;
    if (!(await checkAdmin())) {
      await sb.auth.signOut();
      btn.disabled = false; btn.textContent = 'دخول';
      showGate('الحساب ده مش أدمن، فمينفعش يدخل.');
      return;
    }
    btn.disabled = false; btn.textContent = 'دخول';
    await load();
  });

  $('#logoutBtn').addEventListener('click', async function () {
    if (dirty && !confirm('فيه تعديلات مش محفوظة. تخرج من غير ما تحفظ؟')) return;
    dirty = false;
    if (sb && !DEMO) await sb.auth.signOut();
    location.reload();
  });

  /* ---------- data ---------- */
  async function load() {
    var q = await Promise.all([
      sb.from('portfolio_settings').select('id,payload'),
      sb.from('portfolio_projects').select('id,payload'),
      sb.from('portfolio_partners').select('id,payload')
    ]);
    var bad = q.filter(function (r) { return r.error; })[0];
    if (bad) { showGate('مقدرتش أقرا البيانات: ' + bad.error.message); return; }
    var settings = {};
    q[0].data.forEach(function (r) { settings[r.id] = r.payload; });
    var byOrder = function (a, b) { return (a.order == null ? 1e9 : a.order) - (b.order == null ? 1e9 : b.order); };
    data.site = settings.site || {};
    data.circle = (settings.circle && settings.circle.people) || [];
    data.projects = q[1].data.map(function (r) { return r.payload; }).sort(byOrder);
    data.companies = q[2].data.map(function (r) { return r.payload; }).sort(byOrder);
    $('#gate').hidden = true; $('#app').hidden = false;
    $('#who').textContent = DEMO ? 'demo' : (user && user.email) || '';
    pendingUi();
    renderNav();
    var h = (location.hash || '').replace('#', '');
    go(SECTIONS.some(function (s) { return s.id === h; }) ? h : 'hero', true);
  }

  // Write one settings row. Only the listed paths are taken from the draft, on top of what the database holds now,
  // so saving one section never overwrites another section's newer edits.
  async function saveSite(paths) {
    var r = await sb.from('portfolio_settings').select('payload').eq('id', 'site').single();
    if (r.error) throw r.error;
    var fresh = r.data.payload;
    paths.forEach(function (p) { set(fresh, p, clone(get(draft.site, p))); });
    var w = await sb.from('portfolio_settings').update({ payload: fresh }).eq('id', 'site').select('id');
    if (w.error) throw w.error;
    if (!w.data || !w.data.length) throw new Error('not allowed');
    data.site = fresh;
  }

  /* ---------- images: resized in the browser, then uploaded to Storage ---------- */
  function readImage(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('image')); };
      img.src = url;
    });
  }
  function toBlob(canvas, type, q) { return new Promise(function (res) { canvas.toBlob(res, type, q); }); }
  // mode: 'portrait' (keeps transparency, max 1400 tall), 'photo' (max 1600), 'square' (480 x 480 centre crop), 'poster' (540 wide)
  async function prepare(file, mode) {
    if (!/^image\//.test(file.type)) throw new Error('type');
    var img = await readImage(file), w = img.naturalWidth, h = img.naturalHeight, sx = 0, sy = 0, sw = w, sh = h, W, H;
    if (mode === 'square') { var s = Math.min(w, h); sx = (w - s) / 2; sy = (h - s) / 2; sw = sh = s; W = H = 480; }
    else if (mode === 'poster') { W = Math.min(540, w); H = Math.round(h * W / w); }
    else { var max = mode === 'portrait' ? 1400 : 1600, k = Math.min(1, max / Math.max(w, h)); W = Math.round(w * k); H = Math.round(h * k); }
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    g.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
    var blob = await toBlob(c, 'image/webp', mode === 'portrait' ? .92 : .86);
    if (!blob || blob.type !== 'image/webp') blob = await toBlob(c, mode === 'portrait' ? 'image/png' : 'image/jpeg', .88);   // Safari without WebP
    return blob;
  }
  async function upload(file, mode, folder) {
    if (DEMO) throw new Error('demo');
    var blob = await prepare(file, mode);
    var ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
    var path = folder + '/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7) + '.' + ext;
    var r = await sb.storage.from(BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: '31536000', upsert: false });
    if (r.error) throw r.error;
    return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  /* ---------- form pieces ---------- */
  function input(path, opts) {
    opts = opts || {};
    var v = opts.value != null ? opts.value : get(draft, path);
    var attrs = ' data-p="' + esc(path) + '"' + (opts.ltr ? ' dir="ltr"' : '') + (opts.html ? ' data-html="' + (opts.ar ? 'ar' : 'en') + '"' : '') +
      (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : '') + (opts.type ? ' type="' + opts.type + '"' : '') + (opts.ro ? ' readonly tabindex="-1"' : '');
    if (opts.html) v = htmlToText(v);
    var el = opts.area ? '<textarea' + attrs + ' rows="' + (opts.rows || 3) + '">' + esc(v) + '</textarea>' : '<input' + attrs + ' value="' + esc(v) + '">';
    return '<label class="field' + (opts.ro ? ' field--auto' : '') + '"><span class="field__k">' + opts.label + '</span>' + el + (opts.hint ? '<span class="field__hint">' + opts.hint + '</span>' : '') + '</label>';
  }
  // the same field in English and Arabic, side by side
  function pair(label, enPath, arPath, opts) {
    opts = opts || {};
    // Arabic first: in this right-to-left page it sits on the right
    return '<div class="pair">' +
      input(arPath, Object.assign({}, opts, { label: label + '<span class="lang">AR</span>', ltr: false, ar: true, hint: opts.hintAr })) +
      input(enPath, Object.assign({}, opts, { label: label + '<span class="lang">EN</span>', ltr: true, ar: false, hint: opts.hintEn })) +
    '</div>';
  }
  function head(title, lead) { return '<div class="sec__head"><div><h1 class="sec__title">' + title + '</h1>' + (lead ? '<p class="sec__lead">' + lead + '</p>' : '') + '</div></div>'; }
  function block(title, inner, small) { return '<div class="block"><h2 class="block__k">' + title + (small ? '<small>' + small + '</small>' : '') + '</h2>' + inner + '</div>'; }
  function savebar() {
    return '<div class="savebar"><p class="savebar__note" id="saveNote">كل التعديلات محفوظة.</p>' +
      '<button type="button" class="btn btn--ghost" id="resetBtn">تراجع</button>' +
      '<button type="button" class="btn btn--ink" id="saveBtn">احفظ</button></div>';
  }
  function picBlock(id, src, kind, hint, extra) {
    var cls = kind === 'round' ? ' pic__box--round' : kind === 'cover' ? ' pic__box--cover' : '';
    return '<div class="pic" data-pic="' + id + '">' +
      '<div class="pic__box' + cls + '">' + (src ? '<img src="' + esc(abs(src)) + '" alt="">' : '') + '</div>' +
      '<div class="pic__side"><p class="field__hint">' + hint + '</p>' +
        '<div class="pic__btns"><label class="btn btn--ghost btn--sm">ارفع صورة<input type="file" accept="image/png,image/webp,image/jpeg" hidden data-file="' + id + '"></label>' + (extra || '') + '</div>' +
      '</div></div>';
  }
  function moveBtns(i, n, list) {
    var up = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
    var dn = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
    return '<button type="button" class="icon-btn" data-move="' + list + ':' + i + ':-1" aria-label="لفوق"' + (i === 0 ? ' disabled' : '') + '>' + up + '</button>' +
      '<button type="button" class="icon-btn" data-move="' + list + ':' + i + ':1" aria-label="لتحت"' + (i === n - 1 ? ' disabled' : '') + '>' + dn + '</button>' +
      '<button type="button" class="btn btn--danger btn--sm" data-remove="' + list + ':' + i + '">شيل</button>';
  }

  /* ---------- sections ---------- */
  var SECTIONS = [
    { id: 'hero', label: 'الواجهة', paths: ['person.portrait', 'person.en.heroNameSig', 'person.ar.heroNameSig', 'person.en.heroName', 'person.ar.heroName',
      'person.en.portraitAlt', 'person.ar.portraitAlt', 'person.en.name', 'person.ar.name', 'person.en.lab', 'person.ar.lab', 'person.en.tagline', 'person.ar.tagline',
      'person.en.title', 'person.ar.title'] },
    { id: 'about', label: 'نبذة عني', paths: ['person.aboutImage', 'person.en.about', 'person.ar.about'] },
    { id: 'numbers', label: 'الأرقام والمعلومات', paths: ['info', 'currentClients'] },
    { id: 'fresh', label: 'أحدث الشغل', paths: ['fresh'] },
    { id: 'circle', label: 'شركاء الإبداع' },
    { id: 'contact', label: 'التواصل والروابط', paths: ['contact'] }
  ];
  var RENDER = {};

  function renderNav() {
    $('#side').innerHTML = SECTIONS.map(function (s) {
      return '<a href="#' + s.id + '" data-sec="' + s.id + '"' + (s.id === current ? ' aria-current="page"' : '') + '><span>' + s.label + '</span></a>';
    }).join('');
    $$('#side a').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); go(a.getAttribute('data-sec')); });
    });
  }

  function go(id, first) {
    if (!first && id === current) return;
    if (dirty && !confirm('فيه تعديلات مش محفوظة في القسم ده. تسيبها؟')) return;
    current = id; dirty = false;
    history.replaceState(null, '', '#' + id);
    $$('#side a').forEach(function (a) { if (a.getAttribute('data-sec') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var on = $('#side a[aria-current]');
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });   // phones: the tab row scrolls
    draft = { site: clone(data.site), circle: clone(data.circle), newProjects: [] };
    joinName();
    paint();
    if (!first) $('#pane').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function paint() {
    var pane = $('#pane');
    pane.innerHTML = RENDER[current]() + savebar();
    bindCommon(pane);
    if (RENDER[current].bind) RENDER[current].bind(pane);
    markDirty(dirty);
  }

  function markDirty(on) {
    dirty = on;
    var n = $('#saveNote');
    if (n) { n.textContent = on ? 'فيه تعديلات لسه ما اتحفظتش.' : 'كل التعديلات محفوظة.'; n.classList.toggle('is-dirty', on); }
    var b = $('#saveBtn'); if (b) b.disabled = !on || DEMO;
    var r = $('#resetBtn'); if (r) r.disabled = !on;
  }

  function bindCommon(pane) {
    $$('[data-p]', pane).forEach(function (el) {
      el.addEventListener('input', function () {
        var p = el.getAttribute('data-p'), h = el.getAttribute('data-html');
        var v = h ? textToHtml(el.value, h === 'ar') : el.value;
        set(draft, p, v);
        markDirty(true);
        if (RENDER[current].onInput) RENDER[current].onInput(p, el);
      });
    });
    $('#resetBtn').addEventListener('click', function () { dirty = false; var c = current; current = null; go(c, true); });
    $('#saveBtn').addEventListener('click', async function () {
      var b = this;
      if (DEMO) return;
      b.disabled = true; b.textContent = 'بيحفظ…';
      try {
        if (RENDER[current].save) await RENDER[current].save();
        else await saveSite(SECTIONS.filter(function (s) { return s.id === current; })[0].paths);
        dirty = false;
        draft = { site: clone(data.site), circle: clone(data.circle), newProjects: [] };
        joinName();
        paint();
        setPending(true);
        toast('اتحفظ. دوس «انشر التعديلات» عشان يبان على الموقع.');
      } catch (e) {
        toast('ماتحفظش: ' + (e && e.message === 'not allowed' ? 'مفيش صلاحية للتعديل.' : (e && e.message) || 'حصل خطأ.'), true);
        b.disabled = false;
      }
      b.textContent = 'احفظ';
    });
  }

  // a list held in the draft (fresh, circle, socials): move and remove buttons
  function bindList(pane, lists) {
    $$('[data-move]', pane).forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-move').split(':'), arr = lists[a[0]](), i = +a[1], j = i + +a[2];
        var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
        markDirty(true); var d = dirty; paint(); markDirty(d);
      });
    });
    $$('[data-remove]', pane).forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-remove').split(':');
        lists[a[0]]().splice(+a[1], 1);
        markDirty(true); paint(); markDirty(true);
      });
    });
  }

  function bindPic(pane, id, mode, folder, onUrl) {
    var inputEl = $('[data-file="' + id + '"]', pane);
    if (!inputEl) return;
    inputEl.addEventListener('change', async function () {
      var f = inputEl.files && inputEl.files[0];
      inputEl.value = '';
      if (!f) return;
      if (DEMO) { toast('الرفع مقفول في المعاينة المحلية.', true); return; }
      if (f.size > 25 * 1024 * 1024) { toast('الصورة أكبر من 25 MB.', true); return; }
      var box = $('[data-pic="' + id + '"] .pic__box', pane), busy = document.createElement('span');
      busy.className = 'pic__busy'; busy.textContent = 'بيترفع…';
      if (box) box.appendChild(busy);
      try {
        var url = await upload(f, mode, folder);
        onUrl(url);
        markDirty(true); paint(); markDirty(true);
      } catch (e) {
        if (busy.parentNode) busy.parentNode.removeChild(busy);
        toast(e && e.message === 'type' ? 'الملف ده مش صورة.' : 'الصورة ماترفعتش: ' + ((e && e.message) || 'خطأ'), true);
      }
    });
  }

  /* Hero */
  RENDER.hero = function () {
    var P = draft.site.person;
    return head('الواجهة', 'أول حاجة الزائر بيشوفها: صورتك، اسمك، والسطرين اللي تحته.') +
      block('صورتك', picBlock('portrait', P.portrait || 'assets/portrait/portrait.webp', 'portrait',
        'لازم تكون صورة مفرّغة بخلفية شفافة (PNG أو WebP)، زي الصورة الحالية، لأن الموقع بيرسمها فوق اللون التيل ويعمل عليها تأثير النقط. هتتصغر لوحدها قبل الرفع.',
        P.portrait ? '<button type="button" class="btn btn--ghost btn--sm" id="portraitReset">رجّع الصورة الأصلية</button>' : '')) +
      block('الاسم الكبير', pair('الاسم', 'site.person.en.heroNameSig', 'site.person.ar.heroNameSig', {
        hintEn: 'الحرف اللي بين { } بيتكتب بالخط المائل، زي: M{O}NEIM.',
        hintAr: 'الكلمة اللي بين { } بتتلوّن، زي: عبد {المنعم} أشرف.' })) +
      block('السطر اللي تحت الاسم', pair('الجملة', 'site.person.en.tagline', 'site.person.ar.tagline') + pair('المسمّى الوظيفي', 'site.person.en.title', 'site.person.ar.title')) +
      block('اسمك في الهيدر والفوتر', pair('الاسم المختصر', 'site.person.en.name.0', 'site.person.ar.name.0') + pair('السطر الصغير', 'site.person.en.lab', 'site.person.ar.lab'));
  };
  // the name array keeps one entry; heroName and the photo's alt text follow the big name
  RENDER.hero.onInput = function (p) {
    if (/name\.0$/.test(p)) ['en', 'ar'].forEach(function (l) { draft.site.person[l].name = draft.site.person[l].name.slice(0, 1); });
    if (/heroNameSig$/.test(p)) ['en', 'ar'].forEach(function (l) {
      var n = String(draft.site.person[l].heroNameSig || '').replace(/[{}]/g, '');
      draft.site.person[l].heroName = n;
      draft.site.person[l].portraitAlt = (l === 'ar' ? 'صورة ' : 'Portrait of ') + n;
    });
  };
  RENDER.hero.bind = function (pane) {
    bindPic(pane, 'portrait', 'portrait', 'portrait', function (u) { draft.site.person.portrait = u; });
    var r = $('#portraitReset', pane);
    if (r) r.addEventListener('click', function () { delete draft.site.person.portrait; markDirty(true); paint(); markDirty(true); });
  };
  // the header name used to be stored as two words ("Abdelmoneim", "Diab"); the dashboard edits it as one line
  function joinName() { if (!draft.site.person) return; ['en', 'ar'].forEach(function (l) { var n = draft.site.person[l].name; if (Array.isArray(n) && n.length > 1) draft.site.person[l].name = [n.join(' ')]; }); }

  /* About */
  RENDER.about = function () {
    var P = draft.site.person;
    var paras = function (l) {
      return (P[l].about || []).map(function (x, i) {
        return '<div class="list">' + input('site.person.' + l + '.about.' + i, {
          label: (i === 0 ? 'الفقرة الأولى (بتكتب نفسها بالأنيميشن)' : 'فقرة ' + (i + 1)) + '<span class="lang">' + l.toUpperCase() + '</span>',
          area: true, rows: i === 0 ? 3 : 4, html: true, ar: l === 'ar', ltr: l === 'en' }) +
          ((P[l].about || []).length > 1 ? '<button type="button" class="btn btn--danger btn--sm" data-para="' + l + ':' + i + '" style="justify-self:end">شيل الفقرة</button>' : '') + '</div>';
      }).join('') + '<button type="button" class="btn btn--ghost btn--sm" data-add-para="' + l + '" style="justify-self:start">+ فقرة</button>';
    };
    return head('نبذة عني', 'الكلام والصورة اللي في قسم «About».') +
      block('صورة النبذة', picBlock('about', P.aboutImage || P.portrait || 'assets/portrait/portrait.webp', P.aboutImage ? 'cover' : 'portrait',
        'من غير صورة خاصة، صورتك اللي في الواجهة بتنزل لوحدها في الإطار ده وأنت بتعمل سكرول. لو رفعت صورة هنا، هتظهر هي في الإطار، والصورة اللي فوق تفضل في الواجهة.',
        P.aboutImage ? '<button type="button" class="btn btn--ghost btn--sm" id="aboutReset">استخدم صورة الواجهة</button>' : '')) +
      block('الكلام', '<div class="pair"><div class="list">' + paras('ar') + '</div><div class="list">' + paras('en') + '</div></div>',
        'الكلمات الإنجليزي جوه العربي بتتظبط لوحدها.');
  };
  RENDER.about.bind = function (pane) {
    bindPic(pane, 'about', 'photo', 'about', function (u) { draft.site.person.aboutImage = u; });
    var r = $('#aboutReset', pane);
    if (r) r.addEventListener('click', function () { delete draft.site.person.aboutImage; markDirty(true); paint(); markDirty(true); });
    $$('[data-add-para]', pane).forEach(function (b) {
      b.addEventListener('click', function () { draft.site.person[b.getAttribute('data-add-para')].about.push(''); markDirty(true); paint(); markDirty(true); });
    });
    $$('[data-para]', pane).forEach(function (b) {
      b.addEventListener('click', function () { var a = b.getAttribute('data-para').split(':'); draft.site.person[a[0]].about.splice(+a[1], 1); markDirty(true); paint(); markDirty(true); });
    });
  };
  RENDER.about.save = async function () {
    ['en', 'ar'].forEach(function (l) { draft.site.person[l].about = draft.site.person[l].about.filter(function (x) { return String(x).trim(); }); });
    await saveSite(SECTIONS[1].paths);
  };

  /* Numbers */
  RENDER.numbers = function () {
    var S = draft.site, year = new Date().getFullYear();
    var cur = (S.currentClients || []).filter(companyById).length;
    var exp = (S.info || []).filter(function (r) { return r.type === 'count' && !r.from; })[0];
    var since = exp ? (exp.since || (year - (exp.value || 0))) : '';
    var stats = '<div class="row">' +
      '<div class="stat"><b>' + (exp ? Math.max(1, year - since) : '—') + '</b><span>سنين خبرة (بتزيد لوحدها كل سنة)</span></div>' +
      '<div class="stat"><b>' + data.companies.length + '</b><span>عميل (من قائمة العملاء)</span></div>' +
      '<div class="stat"><b>' + cur + '</b><span>عميل حالي (من الاختيار تحت)</span></div>' +
      '<div class="stat"><b>' + data.projects.length + '</b><span>شغل على الموقع</span></div></div>';
    var chips = '<div class="chips">' + data.companies.map(function (c) {
      var on = (S.currentClients || []).indexOf(c.id) !== -1;
      return '<label class="chip"><input type="checkbox" data-current="' + esc(c.id) + '"' + (on ? ' checked' : '') + '><span class="lat">' + esc(c.nameEn) + '</span></label>';
    }).join('') + '</div>';
    var rows = (S.info || []).map(function (r, i) {
      if (r.type === 'count') return '';
      var html = r.type === 'certs';
      return '<div class="block">' + pair('العنوان', 'site.info.' + i + '.en.k', 'site.info.' + i + '.ar.k') +
        pair('القيمة', 'site.info.' + i + '.en.v', 'site.info.' + i + '.ar.v', { html: html }) + '</div>';
    }).join('');
    return head('الأرقام والمعلومات', 'الأرقام اللي جاية من المحتوى بتتحسب لوحدها؛ أي عميل أو شغل جديد بيغيّرها من غير ما تلمسها.') +
      block('الأرقام', stats +
        (exp ? '<div class="row"><label class="field"><span class="field__k">سنة ما بدأت الشغل</span><input type="number" min="1990" max="' + year + '" dir="ltr" data-since value="' + esc(since) + '"><span class="field__hint">عدد سنين الخبرة = السنة الحالية ناقص السنة دي.</span></label></div>' : '')) +
      block('العملاء الحاليين', chips, 'اختار اللي شغال معاهم دلوقتي') +
      '<div class="block" style="border:0;padding-bottom:0"><h2 class="block__k">باقي المعلومات</h2></div>' + rows;
  };
  RENDER.numbers.bind = function (pane) {
    var s = $('[data-since]', pane);
    if (s) s.addEventListener('input', function () {
      var exp = draft.site.info.filter(function (r) { return r.type === 'count' && !r.from; })[0];
      var y = parseInt(s.value, 10);
      if (exp && y > 1990 && y <= new Date().getFullYear()) { exp.since = y; exp.value = new Date().getFullYear() - y; markDirty(true); }
    });
    $$('[data-current]', pane).forEach(function (c) {
      c.addEventListener('change', function () {
        var id = c.getAttribute('data-current'), list = draft.site.currentClients = (draft.site.currentClients || []).slice();
        var i = list.indexOf(id);
        if (c.checked && i === -1) list.push(id);
        if (!c.checked && i !== -1) list.splice(i, 1);
        markDirty(true);
      });
    });
  };

  /* Fresh off the timeline */
  var freshTab = 'pick', freshQuery = '', freshClient = '', newWork = null;
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function today() { var d = new Date(); return { en: MONTHS_EN[d.getMonth()] + ' ' + d.getFullYear(), ar: MONTHS_AR[d.getMonth()] + ' ' + d.getFullYear() }; }
  function anyProject(id) { return projectById(id) || draft.newProjects.filter(function (p) { return p.id === id; })[0] || null; }
  function parseLink(u) {
    u = String(u || '').trim();
    var m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([A-Za-z0-9_-]{11})/);
    if (m) return { youtube: m[1], shorts: /shorts\//.test(u) };
    m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?(?:.*&)?id=|uc\?(?:.*&)?id=)([A-Za-z0-9_-]{20,})/);
    if (m) return { drive: m[1] };
    return null;
  }
  var CAT_TAB = { reels: 'videos', social: 'social', cinematics: 'commercials', motion: 'logo' };
  function blankWork() { return { link: '', parsed: null, client: '', category: 'reels', ratio: '9:16', type: 'video', en: { title: '', role: '' }, ar: { title: '', role: '' }, poster: '' }; }

  RENDER.fresh = function () {
    var list = draft.site.fresh || [];
    var items = list.length ? list.map(function (f, i) {
      var p = anyProject(f.id);
      return '<div class="card">' +
        '<span class="card__thumb" style="background-image:url(\'' + esc(posterOf(p)) + '\')"></span>' +
        '<div class="card__body"><p class="card__title">' + esc(p ? p.ar.title : f.id) + '</p><p class="card__sub lat">' + esc(p ? coName(companyById(p.client)) : '') + '</p>' +
          '<div class="pair" style="margin-top:8px">' +
            input('site.fresh.' + i + '.date.ar', { label: 'التاريخ<span class="lang">AR</span>' }) +
            input('site.fresh.' + i + '.date.en', { label: 'التاريخ<span class="lang">EN</span>', ltr: true }) +
          '</div></div>' +
        '<div class="card__tools">' + moveBtns(i, list.length, 'fresh') + '</div></div>';
    }).join('') : '<p class="empty">مفيش شغل في الشريط ده. ضيف من تحت.</p>';

    var tabs = '<div class="tabs" role="tablist">' +
      '<button type="button" role="tab" data-ftab="pick" aria-selected="' + (freshTab === 'pick') + '">من الشغل المرفوع</button>' +
      '<button type="button" role="tab" data-ftab="new" aria-selected="' + (freshTab === 'new') + '">شغل جديد بلينك</button></div>';
    var body;
    if (freshTab === 'pick') {
      var q = freshQuery.toLowerCase(), inList = list.map(function (f) { return f.id; });
      var found = data.projects.filter(function (p) {
        if (freshClient && p.client !== freshClient) return false;
        if (!q) return true;
        return (p.en.title + ' ' + p.ar.title + ' ' + coName(companyById(p.client))).toLowerCase().indexOf(q) !== -1;
      }).slice(0, 60);
      body = '<div class="row">' +
        '<label class="field"><span class="field__k">دوّر</span><input type="search" id="fq" value="' + esc(freshQuery) + '" placeholder="اسم الشغل أو العميل"></label>' +
        '<label class="field"><span class="field__k">العميل</span><select id="fc"><option value="">كل العملاء</option>' + data.companies.map(function (c) {
          return '<option value="' + esc(c.id) + '"' + (c.id === freshClient ? ' selected' : '') + '>' + esc(c.nameEn) + '</option>';
        }).join('') + '</select></label></div>' +
        '<div class="picker">' + found.map(function (p) {
          var on = inList.indexOf(p.id) !== -1;
          return '<button type="button" class="pick" data-pick="' + esc(p.id) + '" aria-pressed="' + on + '"' + (on ? ' disabled' : '') + '>' +
            '<span class="pick__img" style="background-image:url(\'' + esc(posterOf(p)) + '\')"></span>' +
            '<span class="pick__t">' + esc(p.ar.title) + '</span><span class="pick__c lat">' + esc(coName(companyById(p.client))) + '</span></button>';
        }).join('') + '</div>' +
        (found.length ? '' : '<p class="empty">مفيش نتايج.</p>');
    } else {
      var w = newWork || (newWork = blankWork());
      var kind = w.parsed ? (w.parsed.youtube ? 'YouTube' : 'Google Drive') : '';
      body = '<div class="list">' +
        '<label class="field"><span class="field__k">لينك الفيديو أو التصميم</span><input id="nwLink" dir="ltr" placeholder="https://youtube.com/shorts/…  أو  https://drive.google.com/file/d/…" value="' + esc(w.link) + '">' +
          '<span class="field__hint">' + (w.link && !w.parsed ? 'اللينك ده مش YouTube ولا Drive.' : kind ? 'اتعرف: ' + kind + '. لو Drive، لازم الملف يبقى «أي حد معاه اللينك يقدر يشوفه».' : 'YouTube (فيديو أو Shorts) أو ملف على Google Drive.') + '</span></label>' +
        '<div class="row">' +
          '<label class="field"><span class="field__k">العميل</span><select id="nwClient"><option value="">شغل مستقل (من غير عميل)</option>' + data.companies.map(function (c) {
            return '<option value="' + esc(c.id) + '"' + (c.id === w.client ? ' selected' : '') + '>' + esc(c.nameEn) + '</option>';
          }).join('') + '</select></label>' +
          '<label class="field"><span class="field__k">القسم</span><select id="nwCat">' + (draft.site.categories || []).map(function (c) {
            return '<option value="' + esc(c.id) + '"' + (c.id === w.category ? ' selected' : '') + '>' + esc(c.ar.name) + '</option>';
          }).join('') + '</select></label>' +
          '<label class="field"><span class="field__k">المقاس</span><select id="nwRatio">' + ['9:16', '4:5', '1:1', '16:9'].map(function (r) {
            return '<option' + (r === w.ratio ? ' selected' : '') + '>' + r + '</option>';
          }).join('') + '</select></label>' +
          '<label class="field"><span class="field__k">النوع</span><select id="nwType"><option value="video"' + (w.type === 'video' ? ' selected' : '') + '>فيديو</option><option value="image"' + (w.type === 'image' ? ' selected' : '') + '>تصميم / صورة</option></select></label>' +
        '</div>' +
        '<div class="pair">' +
          '<label class="field"><span class="field__k">اسم الشغل<span class="lang">AR</span></span><input id="nwTitleAr" value="' + esc(w.ar.title) + '"></label>' +
          '<label class="field"><span class="field__k">اسم الشغل<span class="lang">EN</span></span><input id="nwTitleEn" dir="ltr" value="' + esc(w.en.title) + '"></label>' +
          '<label class="field"><span class="field__k">دورك<span class="lang">AR</span></span><input id="nwRoleAr" value="' + esc(w.ar.role) + '" placeholder="مونتاج وموشن جرافيك"></label>' +
          '<label class="field"><span class="field__k">دورك<span class="lang">EN</span></span><input id="nwRoleEn" dir="ltr" value="' + esc(w.en.role) + '" placeholder="Editing and motion graphics"></label>' +
        '</div>' +
        (w.parsed && w.parsed.drive ? picBlock('poster', w.poster, 'cover', 'صورة الغلاف (اختياري). من غيرها هتظهر الصورة اللي Drive بيعملها للملف.') : '') +
        '<button type="button" class="btn btn--ink" id="nwAdd" style="justify-self:start">ضيفه لأحدث الشغل</button>' +
        '<p class="field__hint">الشغل الجديد بيتضاف كمان لصفحة العميل ولقسمه في صفحة الأعمال.</p>' +
      '</div>';
    }
    return head('أحدث الشغل', 'الشريط اللي اسمه «Fresh off the timeline». أول تلاتة بيتكتب عليهم «جديد».') +
      block('اللي في الشريط دلوقتي', '<div class="list">' + items + '</div>', list.length + ' شغل') +
      block('ضيف للشريط', tabs + body);
  };
  RENDER.fresh.bind = function (pane) {
    bindList(pane, { fresh: function () { return draft.site.fresh; } });
    $$('[data-ftab]', pane).forEach(function (b) { b.addEventListener('click', function () { freshTab = b.getAttribute('data-ftab'); var d = dirty; paint(); markDirty(d); }); });
    var fq = $('#fq', pane), fc = $('#fc', pane), t = 0;
    if (fq) fq.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { freshQuery = fq.value; var d = dirty; paint(); markDirty(d); var n = $('#fq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); });
    if (fc) fc.addEventListener('change', function () { freshClient = fc.value; var d = dirty; paint(); markDirty(d); });
    $$('[data-pick]', pane).forEach(function (b) {
      b.addEventListener('click', function () {
        draft.site.fresh = draft.site.fresh || [];
        draft.site.fresh.unshift({ id: b.getAttribute('data-pick'), date: today() });
        markDirty(true); paint(); markDirty(true);
        toast('اتضاف لأول الشريط. متنساش تحفظ.');
      });
    });
    if (freshTab !== 'new') return;
    var w = newWork;
    var bindVal = function (sel, fn) { var el = $(sel, pane); if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () { fn(el.value); }); };
    bindVal('#nwLink', function (v) {
      var had = !!(w.parsed && w.parsed.drive);
      w.link = v; w.parsed = parseLink(v);
      if (w.parsed && w.parsed.shorts) w.ratio = '9:16';
      var has = !!(w.parsed && w.parsed.drive);
      var hint = $('#nwLink', pane).parentNode.querySelector('.field__hint');
      hint.textContent = v && !w.parsed ? 'اللينك ده مش YouTube ولا Drive.' : w.parsed ? 'اتعرف: ' + (w.parsed.youtube ? 'YouTube' : 'Google Drive') + (w.parsed.drive ? '. لازم الملف يبقى «أي حد معاه اللينك يقدر يشوفه».' : '') : 'YouTube (فيديو أو Shorts) أو ملف على Google Drive.';
      if (had !== has) { var d = dirty; paint(); markDirty(d); var n = $('#nwLink'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }
    });
    bindVal('#nwClient', function (v) { w.client = v; });
    bindVal('#nwCat', function (v) {
      w.category = v;
      var c = (draft.site.categories || []).filter(function (x) { return x.id === v; })[0];
      if (c && c.ratio) { w.ratio = c.ratio; $('#nwRatio', pane).value = c.ratio; }
      w.type = v === 'social' || v === 'print' ? 'image' : 'video'; $('#nwType', pane).value = w.type;
    });
    bindVal('#nwRatio', function (v) { w.ratio = v; });
    bindVal('#nwType', function (v) { w.type = v; });
    bindVal('#nwTitleEn', function (v) { w.en.title = v; });
    bindVal('#nwTitleAr', function (v) { w.ar.title = v; });
    bindVal('#nwRoleEn', function (v) { w.en.role = v; });
    bindVal('#nwRoleAr', function (v) { w.ar.role = v; });
    bindPic(pane, 'poster', 'poster', 'posters', function (u) { w.poster = u; });
    $('#nwAdd', pane).addEventListener('click', function () {
      if (!w.parsed) { toast('حط لينك YouTube أو Drive صح.', true); return; }
      if (!w.en.title.trim() || !w.ar.title.trim()) { toast('اكتب اسم الشغل بالعربي والإنجليزي.', true); return; }
      var id = (w.client || 'ind') + '-' + w.category + '-' + Date.now().toString(36);
      var p = { id: id, category: w.category, type: w.type, ratio: w.ratio, client: w.client || null,
        en: { title: w.en.title.trim(), role: w.en.role.trim() || null, decision: null },
        ar: { title: w.ar.title.trim(), role: w.ar.role.trim() || null, decision: null } };
      if (w.parsed.youtube) p.youtube = w.parsed.youtube; else p.drive = w.parsed.drive;
      if (w.poster) p.poster = w.poster;
      else if (p.drive) p.poster = 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(p.drive) + '&sz=w540';
      draft.newProjects.push(p);
      draft.site.fresh = draft.site.fresh || [];
      draft.site.fresh.unshift({ id: id, date: today() });
      newWork = blankWork();
      markDirty(true); paint(); markDirty(true);
      toast('اتضاف. دوس «احفظ» عشان يتسجّل.');
    });
  };
  RENDER.fresh.save = async function () {
    // new pieces first: the project row, then the client's page tab, then the strip
    var minOrder = data.projects.reduce(function (m, p) { return Math.min(m, p.order == null ? 0 : p.order); }, 0);
    for (var i = 0; i < draft.newProjects.length; i++) {
      var p = draft.newProjects[i];
      if ((draft.site.fresh || []).every(function (f) { return f.id !== p.id; })) continue;   // added, then removed before saving
      p.order = minOrder - 1 - i;
      var w = await sb.from('portfolio_projects').insert({ id: p.id, payload: p });
      if (w.error) throw w.error;
      data.projects.unshift(p);
      if (p.client) {
        var r = await sb.from('portfolio_partners').select('payload').eq('id', p.client).single();
        if (r.error) throw r.error;
        var c = r.data.payload, key = CAT_TAB[p.category] || p.category;
        c.categories = c.categories || [];
        var tab = c.categories.filter(function (k) { return k.key === key; })[0];
        if (!tab) {
          var cat = (draft.site.categories || []).filter(function (x) { return x.id === p.category; })[0] || { en: { name: p.category }, ar: { name: p.category } };
          tab = { key: key, labelEn: cat.en.name, labelAr: cat.ar.name, introEn: '', introAr: '', items: [] };
          c.categories.push(tab);
        }
        tab.items.unshift(p.id);
        var u = await sb.from('portfolio_partners').update({ payload: c }).eq('id', p.client);
        if (u.error) throw u.error;
        data.companies = data.companies.map(function (x) { return x.id === c.id ? c : x; });
      }
    }
    draft.newProjects = [];
    await saveSite(['fresh']);
  };

  /* Creative Circle (its own settings row) */
  var openPeer = -1;
  RENDER.circle = function () {
    var list = draft.circle;
    var cards = list.map(function (p, i) {
      if (i === openPeer) {
        return '<div class="card card--edit">' +
          '<div class="card__bar"><b>تعديل</b><button type="button" class="btn btn--ghost btn--sm" data-close>تمام</button></div>' +
          picBlock('peer', p.image, 'round', 'صورة مربعة أو أي مقاس، بتتقص دايرة من النص وتتصغر لـ 480px.') +
          pair('الاسم', 'circle.' + i + '.nameEn', 'circle.' + i + '.nameAr') +
          // the site prints the English role as text and the Arabic one as HTML (for the English names inside it)
          '<div class="pair">' + input('circle.' + i + '.roleAr', { label: 'المسمّى<span class="lang">AR</span>', html: true, ar: true }) +
            input('circle.' + i + '.roleEn', { label: 'المسمّى<span class="lang">EN</span>', ltr: true }) + '</div>' +
        '</div>';
      }
      return '<div class="card">' +
        '<span class="card__thumb card__thumb--round" style="background-image:url(\'' + esc(abs(p.image)) + '\')"></span>' +
        '<div class="card__body"><p class="card__title">' + esc(p.nameAr || p.nameEn || 'بدون اسم') + '</p><p class="card__sub">' + esc(htmlToText(p.roleAr || p.roleEn)) + '</p></div>' +
        '<div class="card__tools"><button type="button" class="btn btn--ghost btn--sm" data-edit="' + i + '">عدّل</button>' + moveBtns(i, list.length, 'circle') + '</div></div>';
    }).join('');
    return head('شركاء الإبداع', 'الناس اللي اشتغلت معاهم، في الشريط اللي بيتحرك لوحده تحت العملاء.') +
      block('الناس', '<div class="list">' + (cards || '<p class="empty">مفيش حد لسه.</p>') + '</div>' +
        '<button type="button" class="btn btn--ghost" id="addPeer" style="justify-self:start">+ ضيف شخص</button>', list.length + ' شخص');
  };
  RENDER.circle.bind = function (pane) {
    bindList(pane, { circle: function () { return draft.circle; } });
    $$('[data-edit]', pane).forEach(function (b) { b.addEventListener('click', function () { openPeer = +b.getAttribute('data-edit'); var d = dirty; paint(); markDirty(d); }); });
    var c = $('[data-close]', pane);
    if (c) c.addEventListener('click', function () { openPeer = -1; var d = dirty; paint(); markDirty(d); });
    $('#addPeer', pane).addEventListener('click', function () {
      draft.circle.push({ image: '', nameEn: '', nameAr: '', roleEn: '', roleAr: '' });
      openPeer = draft.circle.length - 1; markDirty(true); paint(); markDirty(true);
    });
    if (openPeer >= 0) bindPic(pane, 'peer', 'square', 'circle', function (u) { draft.circle[openPeer].image = u; });
  };
  RENDER.circle.save = async function () {
    var people = draft.circle.filter(function (p) { return (p.nameEn || p.nameAr); }).map(function (p) {
      return { image: p.image ? abs(p.image) : '', nameEn: p.nameEn || p.nameAr, nameAr: p.nameAr || p.nameEn, roleEn: p.roleEn || '', roleAr: p.roleAr || '' };
    });
    var w = await sb.from('portfolio_settings').update({ payload: { people: people } }).eq('id', 'circle').select('id');
    if (w.error) throw w.error;
    if (!w.data || !w.data.length) throw new Error('not allowed');
    data.circle = people; openPeer = -1;
  };

  /* Contact and links */
  RENDER.contact = function () {
    var C = draft.site.contact;
    var socials = (C.socials || []).map(function (s, i) {
      return '<div class="card"><span></span><div class="card__body"><div class="row">' +
        input('site.contact.socials.' + i + '.name', { label: 'الاسم', ltr: true, ph: 'Behance' }) +
        input('site.contact.socials.' + i + '.url', { label: 'اللينك', ltr: true, ph: 'https://' }) +
        '</div></div><div class="card__tools">' + moveBtns(i, C.socials.length, 'socials') + '</div></div>';
    }).join('');
    return head('التواصل والروابط', 'بيظهروا في صفحة التواصل، الفوتر، والمنيو. أول اتنين في الحسابات بيظهروا كمان في الواجهة.') +
      block('الإيميل والأرقام', '<div class="row">' +
        input('site.contact.email', { label: 'الإيميل', ltr: true, type: 'email' }) +
        input('site.contact.phone', { label: 'رقم الموبايل', ltr: true, hint: 'زي ما هيظهر: +20 115 074 1729' }) +
        input('site.contact.whatsappNumber', { label: 'رقم واتساب', ltr: true, hint: 'لينك واتساب بيتعمل منه لوحده.' }) +
      '</div>') +
      block('الحسابات', '<div class="list">' + socials + '</div><button type="button" class="btn btn--ghost" id="addSocial" style="justify-self:start">+ ضيف حساب</button>') +
      block('الريل', input('site.contact.reel', { label: 'لينك الريل (Drive)', ltr: true }));
  };
  RENDER.contact.bind = function (pane) {
    bindList(pane, { socials: function () { return draft.site.contact.socials; } });
    $('#addSocial', pane).addEventListener('click', function () { draft.site.contact.socials.push({ name: '', url: '' }); markDirty(true); paint(); markDirty(true); });
  };
  RENDER.contact.save = async function () {
    var C = draft.site.contact, digits = function (s) { return String(s || '').replace(/[^\d+]/g, ''); };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(C.email || '')) throw new Error('الإيميل مش مظبوط.');
    C.tel = 'tel:' + digits(C.phone);
    C.whatsapp = 'https://wa.me/' + digits(C.whatsappNumber).replace(/^\+/, '');
    C.socials = (C.socials || []).filter(function (s) { return s.name && s.url; });
    if (C.socials.some(function (s) { return !/^https?:\/\//.test(s.url); })) throw new Error('كل لينك لازم يبدأ بـ https://');
    await saveSite(['contact']);
  };

  /* ---------- publish ---------- */
  function setPending(on) {
    try { if (on) localStorage.setItem('adminPending', '1'); else localStorage.removeItem('adminPending'); } catch (e) {}
    pendingUi();
  }
  function pendingUi() {
    var on = false;
    try { on = !!localStorage.getItem('adminPending'); } catch (e) {}
    var el = $('#pubState');
    el.textContent = on ? 'فيه تعديلات محفوظة ومستنية النشر.' : '';
    el.classList.toggle('is-dirty', on);
  }
  $('#publishBtn').addEventListener('click', async function () {
    var b = this;
    if (DEMO) { toast('النشر مقفول في المعاينة المحلية.', true); return; }
    if (dirty && !confirm('فيه تعديلات في القسم ده لسه ما اتحفظتش، ومش هتتنشر. تكمل؟')) return;
    b.disabled = true; b.textContent = 'بيبعت…';
    var r = await sb.functions.invoke('portfolio-publish', { method: 'POST' });
    b.disabled = false; b.textContent = 'انشر التعديلات';
    if (!r.error) { setPending(false); toast('اتبعت للنشر. الموقع هيتحدث خلال دقيقة أو اتنين.'); return; }
    var body = null;
    try { body = await r.error.context.json(); } catch (e) {}
    var code = body && body.error;
    toast(code === 'no_hook' ? 'زرار النشر لسه مش متوصل بـ Vercel (محتاج Deploy Hook).'
      : code === 'too_soon' ? 'لسه ناشر من شوية. جرّب تاني بعد ' + body.retryIn + ' ثانية.'
      : code === 'not_admin' ? 'الحساب ده مش أدمن.'
      : 'النشر ماتمش. جرّب تاني.', true);
  });

  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  start();
})();
