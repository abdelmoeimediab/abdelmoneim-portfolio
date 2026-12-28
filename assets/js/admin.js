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
  var SITE_ORIGIN = 'https://www.abdelmoneimdiab.com/';
  var sb = null, user = null;
  var data = { site: null, circle: [], studio: [], projects: [], companies: [] };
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
    data.studio = (settings.studio && settings.studio.projects) || [];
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
    { id: 'showcase', label: 'واجهة صفحة الأعمال', paths: ['showcase', 'showcaseTabs'] },
    { id: 'studio', label: 'استوديو AI' },
    { id: 'circle', label: 'شركاء الإبداع' },
    { id: 'contact', label: 'التواصل والروابط', paths: ['contact'] },
    { id: 'analytics', label: 'الإحصائيات' }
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
    if (current === 'analytics' && id !== 'analytics') stopAnalytics();
    current = id; dirty = false;
    history.replaceState(null, '', '#' + id);
    $$('#side a').forEach(function (a) { if (a.getAttribute('data-sec') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var on = $('#side a[aria-current]');
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });   // phones: the tab row scrolls
    draft = { site: clone(data.site), circle: clone(data.circle), studio: clone(data.studio), newProjects: [] };
    joinName();
    paint();
    if (!first) $('#pane').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function paint() {
    var pane = $('#pane');
    var ro = RENDER[current].readOnly;
    pane.innerHTML = RENDER[current]() + (ro ? '' : savebar());
    if (!ro) bindCommon(pane);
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
        draft = { site: clone(data.site), circle: clone(data.circle), studio: clone(data.studio), newProjects: [] };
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
  // Fresh keeps a piece 30 days from this day (Cairo), see isFresh in app.js
  function addedToday() { return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); }
  function freshLeft(f) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f.added || ''); if (!m) return '';
    var n = Math.ceil((Date.UTC(+m[1], +m[2] - 1, +m[3] + 30) - 2 * 36e5 - Date.now()) / 864e5);
    return n > 0 ? 'فاضل ' + n + ' يوم في الشريط' : 'عدّى 30 يوم: مش ظاهر في الموقع';
  }
  function anyProject(id) { return projectById(id) || draft.newProjects.filter(function (p) { return p.id === id; })[0] || null; }
  function parseLink(u) {
    u = String(u || '').trim();
    var m = u.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/|v\/))([A-Za-z0-9_-]{11})/);
    if (m) return { youtube: m[1], shorts: /shorts\//.test(u) };
    m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?(?:.*&)?id=|uc\?(?:.*&)?id=)([A-Za-z0-9_-]{20,})/);
    if (m) return { drive: m[1] };
    return null;
  }
  var CAT_TAB = { reels: 'videos', social: 'social', gif: 'gif', cover: 'covers', cinematics: 'commercials', motion: 'logo' };
  function blankWork() { return { link: '', parsed: null, client: '', category: 'reels', ratio: '9:16', type: 'video', en: { title: '', role: '' }, ar: { title: '', role: '' }, poster: '' }; }

  RENDER.fresh = function () {
    var list = draft.site.fresh || [];
    var items = list.length ? list.map(function (f, i) {
      var p = anyProject(f.id);
      return '<div class="card">' +
        '<span class="card__thumb" style="background-image:url(\'' + esc(posterOf(p)) + '\')"></span>' +
        '<div class="card__body"><p class="card__title">' + esc(p ? p.ar.title : f.id) + '</p><p class="card__sub lat">' + esc(p ? coName(companyById(p.client)) : '') + '</p><p class="card__sub">' + freshLeft(f) + '</p>' +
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
        draft.site.fresh.unshift({ id: b.getAttribute('data-pick'), date: today(), added: addedToday() });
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
      w.type = v === 'social' || v === 'print' || v === 'cover' ? 'image' : 'video'; $('#nwType', pane).value = w.type;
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
      draft.site.fresh.unshift({ id: id, date: today(), added: addedToday() });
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

  /* Work page showcase (owner, 2026-12-12): per industry, one piece per client, in order.
     Saved as site.showcase = { realestate: [project ids], corporate: [...], health, food, media }.
     Until it is saved the site shows a default (same rule as SC_DEFAULT below, mirrored from app.js IND_OF). */
  var SC_KEYS = ['realestate', 'corporate', 'health', 'food', 'auto', 'media'];
  var SC_NAMES = { realestate: 'العقارات', corporate: 'الشركات و B2B', health: 'الصحة والطب', food: 'المطاعم والضيافة', auto: 'السيارات', media: 'الإعلانات والميديا' };
  var SC_DEFAULT = {
    'ag-developers': 'realestate', 'owl-properties': 'realestate', 'bany': 'realestate',
    'mb-engineering': 'corporate', 'essec-solar': 'corporate', 'rentex': 'corporate', 'planet-of-skills': 'corporate', 'fttc': 'corporate',
    'refit-clinic': 'health', 'maher-waleed': 'health', 'dea': 'health', 'jal': 'health', 'omouma': 'health',
    'kosharista': 'food', 'lafah-w-lazah': 'food', 'sky-hub': 'food', 'whwm': 'food', 'kaaka': 'food', 'alahmady-motors': 'auto',
    'an-marketing': 'media', 'triora': 'media', 'maghawry': 'media', 'glorivia': 'media', 'yora': 'media', 'overthinking': 'media'
  };
  var scInd = 'realestate', scQuery = '', scClient = '', scKind = 'yt';
  // the MB companies count as one client
  function scGroupId(cid) {
    var g = (draft.site.groups || []).filter(function (x) { return x.members.indexOf(cid) !== -1; })[0];
    return g ? g.id : cid;
  }
  function scGroupParent(cid) {
    var g = (draft.site.groups || []).filter(function (x) { return x.members.indexOf(cid) !== -1; })[0];
    return g ? g.parent : cid;
  }
  function scDefaults() {
    var out = {}, seen = {};
    SC_KEYS.forEach(function (k) { out[k] = []; });
    data.companies.forEach(function (c) {
      var gid = scGroupId(c.id), key = SC_DEFAULT[scGroupParent(c.id)];
      if (!key || seen[gid]) return;
      var items = data.projects.filter(function (p) { return scGroupId(p.client) === gid; });
      var feat = draft.site.featured || [];
      var lead = items.filter(function (p) { return feat.indexOf(p.id) !== -1; })[0] ||
        items.filter(function (p) { return p.ratio === '16:9' && p.type === 'video'; })[0] ||
        items.filter(function (p) { return p.type === 'video'; })[0] || items[0];
      if (!lead) return;
      seen[gid] = true;
      out[key].push(lead.id);
    });
    return out;
  }
  function scList() {
    if (!draft.site.showcase) draft.site.showcase = scDefaults();   // shown as it is live now; saved only on «حفظ»
    SC_KEYS.forEach(function (k) { if (!draft.site.showcase[k]) draft.site.showcase[k] = []; });
    return draft.site.showcase[scInd];
  }
  // the industry bar: order, show / hide, optional names (site.showcaseTabs); the first shown tab opens the page
  function scTabs() {
    var conf = draft.site.showcaseTabs || [], seen = {}, out = [];
    conf.forEach(function (t) { if (SC_KEYS.indexOf(t.key) !== -1 && !seen[t.key]) { seen[t.key] = true; out.push(t); } });
    SC_KEYS.forEach(function (k) { if (!seen[k]) out.push({ key: k, show: true, en: '', ar: '' }); });
    draft.site.showcaseTabs = out;
    return out;
  }
  var SC_EN = { realestate: 'Real Estate', corporate: 'Corporate & B2B', health: 'Healthcare & Medical', food: 'F&B & Hospitality', auto: 'Automotive', media: 'Commercials & Media' };
  RENDER.showcase = function () {
    var list = scList(), saved = !!(data.site && data.site.showcase);
    var bar = scTabs().map(function (t, i, all) {
      var n = (draft.site.showcase[t.key] || []).length;
      return '<div class="card' + (t.show === false ? ' is-off' : '') + '">' +
        '<div class="card__body">' +
          '<label class="chip"><input type="checkbox" data-sctab="' + i + '"' + (t.show === false ? '' : ' checked') + '> <b>' + SC_NAMES[t.key] + '</b> <span class="lat">' + SC_EN[t.key] + ' · ' + n + ' عميل</span>' +
            (i === 0 || all.slice(0, i).every(function (x) { return x.show === false; }) ? (t.show === false ? '' : ' <span class="lat">← الصفحة بتفتح عليه</span>') : '') + '</label>' +
          pair('اسم تاني (اختياري)', 'site.showcaseTabs.' + i + '.en', 'site.showcaseTabs.' + i + '.ar', { hintAr: 'سيبه فاضي عشان يفضل «' + SC_NAMES[t.key] + '».' }) +
        '</div>' +
        '<div class="card__tools">' + moveBtns(i, all.length, 'sctabs').replace(/<button[^>]*data-remove[^>]*>[^<]*<\/button>/, '') + '</div></div>';
    }).join('');
    var tabs = '<div class="row">' + SC_KEYS.map(function (k) {
      return '<button type="button" class="btn btn--sm' + (k === scInd ? '' : ' btn--ghost') + '" data-scind="' + k + '" aria-pressed="' + (k === scInd) + '">' +
        SC_NAMES[k] + ' <span class="lat">(' + (draft.site.showcase[k] || []).length + ')</span></button>';
    }).join('') + '</div>';
    var items = list.length ? list.map(function (id, i) {
      var p = projectById(id);
      return '<div class="card">' +
        '<span class="card__thumb" style="background-image:url(\'' + esc(posterOf(p)) + '\')"></span>' +
        '<div class="card__body"><p class="card__title">' + esc(p ? p.ar.title + ' / ' + p.en.title : id) + '</p><p class="card__sub lat">' + esc(p ? coName(companyById(p.client)) + ' · ' + p.ratio : 'مش موجود') + '</p></div>' +
        '<div class="card__tools">' + moveBtns(i, list.length, 'showcase') + '</div></div>';
    }).join('') : '<p class="empty">المجال ده فاضي، فمش هيظهر كتاب في صفحة الأعمال. ضيف من تحت.</p>';
    var q = scQuery.toLowerCase();
    var found = data.projects.filter(function (p) {
      if (scKind === 'video' && p.type !== 'video') return false;
      if (scKind === 'yt' && !(p.youtube && p.type === 'video')) return false;
      if (scClient && scGroupId(p.client) !== scClient) return false;
      if (!q) return true;
      return (p.en.title + ' ' + p.ar.title + ' ' + coName(companyById(p.client))).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 80);
    var clients = data.companies.filter(function (c) { return scGroupId(c.id) === c.id || scGroupParent(c.id) === c.id; });
    var body = '<div class="row">' +
        '<label class="field"><span class="field__k">دوّر</span><input type="search" id="scq" value="' + esc(scQuery) + '" placeholder="اسم الشغل أو العميل"></label>' +
        '<label class="field"><span class="field__k">العميل</span><select id="scc"><option value="">كل العملاء</option>' + clients.map(function (c) {
          var gid = scGroupId(c.id);
          return '<option value="' + esc(gid) + '"' + (gid === scClient ? ' selected' : '') + '>' + esc(c.nameEn) + '</option>';
        }).join('') + '</select></label>' +
        '<label class="field"><span class="field__k">النوع</span><select id="sck">' + Object.keys(FEAT_KINDS).map(function (k) {
          return '<option value="' + k + '"' + (k === scKind ? ' selected' : '') + '>' + FEAT_KINDS[k] + '</option>';
        }).join('') + '</select></label></div>' +
      '<div class="picker">' + found.map(function (p) {
        var on = list.indexOf(p.id) !== -1;
        return '<button type="button" class="pick" data-scpick="' + esc(p.id) + '" aria-pressed="' + on + '"' + (on ? ' disabled' : '') + '>' +
          '<span class="pick__img" style="background-image:url(\'' + esc(posterOf(p)) + '\')"></span>' +
          '<span class="pick__t">' + esc(p.ar.title) + '</span><span class="pick__c lat">' + esc(coName(companyById(p.client))) + '</span></button>';
      }).join('') + '</div>' +
      (found.length ? '' : '<p class="empty">مفيش نتايج.</p>');
    return head('واجهة صفحة الأعمال', 'لكل مجال: العملاء اللي بيظهروا تحت التاب بتاعه، بالترتيب ده، وشغلانة واحدة لكل عميل. الموقع بيعرض بس الفيديوهات اللي بتشتغل لوحدها (يوتيوب)؛ المجال اللي مفيهوش منها مش بيظهر، والصفحة بتقلب بين المجالات لوحدها. لو اخترت شغلانة تانية لنفس العميل بتاخد مكان القديمة.' +
        (saved ? '' : ' <b>لسه متحفظش:</b> اللي قدامك هو الترتيب الافتراضي اللي ظاهر في الموقع دلوقتي.')) +
      block('بار المجالات في الموقع', '<p class="sec__lead">رتّب التابات بالأسهم، وشيل العلامة من أي مجال عشان يتخبّى. أول مجال ظاهر هو اللي الصفحة بتفتح عليه. مجال من غير عملاء مش بيظهر حتى لو متعلّم.</p><div class="list">' + bar + '</div>') +
      block('المجال اللي بتختار شغله', tabs) +
      block('اللي ظاهر في «' + SC_NAMES[scInd] + '»', '<div class="list">' + items + '</div>', list.length + ' عميل') +
      block('ضيف أو غيّر شغلانة عميل', body);
  };
  var FEAT_KINDS = { yt: 'بيشتغل لوحده (يوتيوب)', video: 'فيديوهات بس', all: 'كل الشغل' };
  RENDER.showcase.bind = function (pane) {
    bindList(pane, { showcase: scList, sctabs: scTabs });
    $$('[data-sctab]', pane).forEach(function (c) {
      c.addEventListener('change', function () {
        scTabs()[+c.getAttribute('data-sctab')].show = c.checked;
        markDirty(true); paint(); markDirty(true);
      });
    });
    $$('[data-scind]', pane).forEach(function (b) {
      b.addEventListener('click', function () { scInd = b.getAttribute('data-scind'); var d = dirty; paint(); markDirty(d); });
    });
    var fq = $('#scq', pane), fc = $('#scc', pane), fk = $('#sck', pane), t = 0;
    if (fq) fq.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { scQuery = fq.value; var d = dirty; paint(); markDirty(d); var n = $('#scq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); });
    if (fc) fc.addEventListener('change', function () { scClient = fc.value; var d = dirty; paint(); markDirty(d); });
    if (fk) fk.addEventListener('change', function () { scKind = fk.value; var d = dirty; paint(); markDirty(d); });
    $$('[data-scpick]', pane).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-scpick'), p = projectById(id), list = scList();
        var gid = p ? scGroupId(p.client) : null, at = -1;
        // one piece per client per industry: a new pick for the same client takes the old one's place
        list.forEach(function (x, i) { var q = projectById(x); if (q && scGroupId(q.client) === gid) at = i; });
        if (at !== -1) list[at] = id; else list.push(id);
        // a client sits in one industry: take it out of the others
        SC_KEYS.forEach(function (k) {
          if (k === scInd) return;
          draft.site.showcase[k] = draft.site.showcase[k].filter(function (x) { var q = projectById(x); return !q || scGroupId(q.client) !== gid; });
        });
        markDirty(true); paint(); markDirty(true);
        toast(at !== -1 ? 'اتغيّرت شغلانة العميل ده. متنساش تحفظ.' : 'اتضاف لآخر المجال. متنساش تحفظ.');
      });
    });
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

  /* AI Studio (owner, 2026-12-14): projects of the /#/studio page, saved in portfolio_settings 'studio' as
     { projects: [...] }. Only projects marked «منشور» reach the site; with none the page shows «in production». */
  var openStu = -1;
  var STU_STEPS = [['', 'من غير خطوة'], ['storyboard', 'Storyboard · الاستوريبورد'], ['keyframes', 'Keyframes · الكادرات'], ['motion', 'AI Motion · الحركة'], ['edit', 'Sound & Edit · الصوت والمونتاج']];
  var VIDEO_MAX = 50 * 1024 * 1024;
  function stuBlank() {
    return { id: '', published: false, ratio: '16:9', tools: [], storyboard: [],
      en: { title: '', summary: '', prompt: '', comp: '', sfx: '', edit: '' }, ar: { title: '', summary: '', prompt: '', comp: '', sfx: '', edit: '' },
      before: { kind: 'video', src: '', poster: '' }, after: { kind: 'video', src: '', poster: '' } };
  }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48); }
  // a film as it is (no resizing), straight to Storage
  async function uploadVideo(file) {
    if (DEMO) throw new Error('demo');
    if (!/^video\/(mp4|webm)$/.test(file.type)) throw new Error('vtype');
    if (file.size > VIDEO_MAX) throw new Error('vsize');
    var ext = file.type === 'video/webm' ? 'webm' : 'mp4';
    var path = 'studio/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7) + '.' + ext;
    var r = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false });
    if (r.error) throw r.error;
    return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }
  function stuMediaBlock(i, k, label) {
    var m = draft.studio[i][k] || {}, base = 'studio.' + i + '.' + k;
    var thumb = m.kind === 'image' ? m.src : m.poster;
    return block(label,
      '<div class="pic" data-pic="stu-' + k + '"><div class="pic__box pic__box--cover">' + (thumb ? '<img src="' + esc(abs(thumb)) + '" alt="">' : '') + '</div>' +
      '<div class="pic__side">' +
        '<label class="field"><span class="field__k">النوع</span><select data-stu-kind="' + k + '"><option value="video"' + (m.kind !== 'image' ? ' selected' : '') + '>فيديو</option><option value="image"' + (m.kind === 'image' ? ' selected' : '') + '>صورة (للـ «قبل» بس عادةً)</option></select></label>' +
        input(base + '.src', { label: 'لينك الملف', ltr: true, ph: 'https://…/film.mp4', hint: 'لينك مباشر للملف (mp4 / webm أو صورة). لينكات YouTube و Drive مش بتنفع هنا لأن السلايدر بيشغّل الفيلمين مع بعض.' }) +
        (m.kind !== 'image' ? input(base + '.poster', { label: 'صورة الغلاف (اختياري)', ltr: true, ph: 'https://…/poster.webp' }) : '') +
        '<div class="pic__btns">' +
          (m.kind === 'image'
            ? '<label class="btn btn--ghost btn--sm">ارفع صورة<input type="file" accept="image/png,image/webp,image/jpeg" hidden data-stu-up="' + k + '"></label>'
            : '<label class="btn btn--ghost btn--sm">ارفع فيديو (لحد 50 MB)<input type="file" accept="video/mp4,video/webm" hidden data-stu-up="' + k + '"></label>' +
              '<label class="btn btn--ghost btn--sm">ارفع غلاف<input type="file" accept="image/png,image/webp,image/jpeg" hidden data-stu-poster="' + k + '"></label>') +
        '</div></div></div>');
  }
  RENDER.studio = function () {
    var list = draft.studio;
    var cards = list.map(function (p, i) {
      if (i === openStu) {
        var sb2 = (p.storyboard || []).map(function (f, j) {
          return '<div class="card"><span class="card__thumb card__thumb--wide" style="background-image:url(\'' + esc(abs(f.src)) + '\')"></span>' +
            '<div class="card__body"><div class="row">' +
              '<label class="field"><span class="field__k">الخطوة</span><select data-stu-step="' + j + '">' + STU_STEPS.map(function (s) {
                return '<option value="' + s[0] + '"' + ((f.step || '') === s[0] ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select></label>' +
              input('studio.' + i + '.storyboard.' + j + '.ar', { label: 'وصف قصير<span class="lang">AR</span>', ph: 'اختياري' }) +
              input('studio.' + i + '.storyboard.' + j + '.en', { label: 'وصف قصير<span class="lang">EN</span>', ltr: true, ph: 'optional' }) +
            '</div></div><div class="card__tools">' + moveBtns(j, p.storyboard.length, 'frames') + '</div></div>';
        }).join('');
        return '<div class="card card--edit">' +
          '<div class="card__bar"><b>تعديل المشروع</b><button type="button" class="btn btn--ghost btn--sm" data-close>تمام</button></div>' +
          '<div class="chips"><label class="chip"><input type="checkbox" data-stu-pub' + (p.published ? ' checked' : '') + '> <b>منشور على الموقع</b></label>' +
            '<label class="field" style="min-width:160px"><span class="field__k">مقاس الفيلم</span><select data-stu-ratio><option value="16:9"' + (p.ratio !== '9:16' ? ' selected' : '') + '>16:9 أفقي</option><option value="9:16"' + (p.ratio === '9:16' ? ' selected' : '') + '>9:16 طولي</option></select></label></div>' +
          pair('اسم المشروع', 'studio.' + i + '.en.title', 'studio.' + i + '.ar.title') +
          pair('سطر عن المشروع', 'studio.' + i + '.en.summary', 'studio.' + i + '.ar.summary', { area: true, rows: 2 }) +
          block('الاستوريبورد', '<div class="list">' + (sb2 || '<p class="empty">مفيش كادرات لسه. ارفع 4 صور أو أكتر، بيتحركوا لوحدهم على الصفحة.</p>') + '</div>' +
            '<div class="pic__btns"><label class="btn btn--ghost">+ ارفع كادرات (أكتر من صورة مرة واحدة)<input type="file" accept="image/png,image/webp,image/jpeg" multiple hidden id="stuFrames"></label></div>', (p.storyboard || []).length + ' كادر') +
          block('إيه اللي اتعمل', pair('معادلة البرومبت', 'studio.' + i + '.en.prompt', 'studio.' + i + '.ar.prompt', { area: true, rows: 5 }) +
            pair('الكومبوزيت', 'studio.' + i + '.en.comp', 'studio.' + i + '.ar.comp', { area: true, rows: 2 }) +
            pair('الصوت والمؤثرات (SFX)', 'studio.' + i + '.en.sfx', 'studio.' + i + '.ar.sfx', { area: true, rows: 2 }) +
            pair('المونتاج', 'studio.' + i + '.en.edit', 'studio.' + i + '.ar.edit', { area: true, rows: 2 }) +
            '<label class="field"><span class="field__k">الأدوات</span><input dir="ltr" data-stu-tools value="' + esc((p.tools || []).join(', ')) + '" placeholder="Veo, Kling, Higgsfield, After Effects, Premiere Pro"><span class="field__hint">افصل بينهم بفاصلة.</span></label>') +
          stuMediaBlock(i, 'before', 'قبل · لقطة الـ AI الخام أو الكادر') +
          stuMediaBlock(i, 'after', 'بعد · الفيلم النهائي بعد التلوين والمونتاج') +
        '</div>';
      }
      var t = (p.ar && p.ar.title) || (p.en && p.en.title) || 'من غير اسم';
      var th = (p.storyboard && p.storyboard[0] && p.storyboard[0].src) || (p.after && p.after.poster) || '';
      return '<div class="card"><span class="card__thumb card__thumb--wide" style="background-image:url(\'' + esc(abs(th)) + '\')"></span>' +
        '<div class="card__body"><p class="card__title">' + esc(t) + '</p><p class="card__sub">' + (p.published ? 'منشور' : 'مسودة، مش ظاهر على الموقع') + ' · ' + (p.storyboard || []).length + ' كادر</p></div>' +
        '<div class="card__tools"><button type="button" class="btn btn--ghost btn--sm" data-edit="' + i + '">عدّل</button>' + moveBtns(i, list.length, 'studio') + '</div></div>';
    }).join('');
    var live = list.filter(function (p) { return p.published; }).length;
    return head('استوديو AI', 'صفحة /studio: إزاي كل فيلم اتعمل، من الاستوريبورد للقطع النهائي. لحد ما تنشر أول مشروع، الصفحة بتعرض «الريل لسه في الإنتاج».') +
      block('المشاريع', '<div class="list">' + (cards || '<p class="empty">مفيش مشاريع لسه. الصفحة بتعرض «في الإنتاج» دلوقتي.</p>') + '</div>' +
        '<button type="button" class="btn btn--ghost" id="addStu" style="justify-self:start">+ ضيف مشروع</button>', live + ' منشور من ' + list.length);
  };
  RENDER.studio.bind = function (pane) {
    var cur = function () { return draft.studio[openStu]; };
    var repaint = function () { markDirty(true); paint(); markDirty(true); };
    bindList(pane, { studio: function () { return draft.studio; }, frames: function () { return cur().storyboard; } });
    $$('[data-edit]', pane).forEach(function (b) { b.addEventListener('click', function () { openStu = +b.getAttribute('data-edit'); var d = dirty; paint(); markDirty(d); }); });
    var c = $('[data-close]', pane);
    if (c) c.addEventListener('click', function () { openStu = -1; var d = dirty; paint(); markDirty(d); });
    $('#addStu', pane).addEventListener('click', function () { draft.studio.push(stuBlank()); openStu = draft.studio.length - 1; repaint(); });
    if (openStu < 0 || !cur()) return;
    var p = cur();
    var pub = $('[data-stu-pub]', pane); if (pub) pub.addEventListener('change', function () { p.published = pub.checked; markDirty(true); });
    var rat = $('[data-stu-ratio]', pane); if (rat) rat.addEventListener('change', function () { p.ratio = rat.value; markDirty(true); });
    var tl = $('[data-stu-tools]', pane);
    if (tl) tl.addEventListener('input', function () { p.tools = tl.value.split(/[,،]/).map(function (s) { return s.trim(); }).filter(Boolean); markDirty(true); });
    $$('[data-stu-step]', pane).forEach(function (s) { s.addEventListener('change', function () { p.storyboard[+s.getAttribute('data-stu-step')].step = s.value; markDirty(true); }); });
    $$('[data-stu-kind]', pane).forEach(function (s) { s.addEventListener('change', function () { var k = s.getAttribute('data-stu-kind'); p[k] = p[k] || {}; p[k].kind = s.value; repaint(); }); });
    var fr = $('#stuFrames', pane);
    if (fr) fr.addEventListener('change', async function () {
      var files = Array.prototype.slice.call(fr.files || []); fr.value = '';
      if (!files.length) return;
      if (DEMO) { toast('الرفع مقفول في المعاينة المحلية.', true); return; }
      toast('بيرفع ' + files.length + ' كادر…');
      try {
        for (var n = 0; n < files.length; n++) p.storyboard.push({ src: await upload(files[n], 'photo', 'studio'), step: '', en: '', ar: '' });
        repaint(); toast('اترفعوا. متنساش «احفظ».');
      } catch (e) { repaint(); toast('في كادر ماترفعش: ' + ((e && e.message) || 'خطأ'), true); }
    });
    $$('[data-stu-up], [data-stu-poster]', pane).forEach(function (inp) {
      inp.addEventListener('change', async function () {
        var f = inp.files && inp.files[0]; inp.value = '';
        if (!f) return;
        if (DEMO) { toast('الرفع مقفول في المعاينة المحلية.', true); return; }
        var k = inp.getAttribute('data-stu-up') || inp.getAttribute('data-stu-poster'), poster = inp.hasAttribute('data-stu-poster');
        p[k] = p[k] || {};
        toast('بيرفع…');
        try {
          if (poster) p[k].poster = await upload(f, 'photo', 'studio');
          else if (p[k].kind === 'image') p[k].src = await upload(f, 'photo', 'studio');
          else p[k].src = await uploadVideo(f);
          repaint(); toast('اترفع. متنساش «احفظ».');
        } catch (e) {
          var m = e && e.message;
          toast(m === 'vtype' ? 'الفيديو لازم يكون mp4 أو webm.' : m === 'vsize' ? 'الفيديو أكبر من 50 MB. صغّره أو حط لينك مباشر.' :
            /mime|type|not allowed|size|exceed/i.test(m || '') ? 'التخزين رفض الملف (mp4 / webm لحد 50 MB بس).' : 'ماترفعش: ' + (m || 'خطأ'), true);
        }
      });
    });
  };
  RENDER.studio.save = async function () {
    var ids = {};
    var projects = draft.studio.map(function (p, i) {
      var o = clone(p);
      o.en = o.en || {}; o.ar = o.ar || {};
      var name = 'المشروع رقم ' + (i + 1);
      if (!o.en.title || !o.ar.title) throw new Error(name + ': محتاج اسم بالعربي والإنجليزي.');
      o.id = o.id || slug(o.en.title) || 'film-' + Date.now().toString(36);
      while (ids[o.id]) o.id += '-2';
      ids[o.id] = 1;
      o.storyboard = (o.storyboard || []).filter(function (f) { return f && f.src; }).map(function (f) { return { src: abs(f.src), step: f.step || '', en: f.en || '', ar: f.ar || '' }; });
      o.tools = (o.tools || []).filter(Boolean);
      ['before', 'after'].forEach(function (k) {
        var m = o[k] || {};
        m.src = (m.src || '').trim(); m.poster = (m.poster || '').trim();
        if (m.src && !/^https:\/\//.test(abs(m.src))) throw new Error(name + ': لينك «' + (k === 'before' ? 'قبل' : 'بعد') + '» لازم يبدأ بـ https://');
        if (/youtu\.?be|drive\.google/.test(m.src)) throw new Error(name + ': السلايدر محتاج لينك مباشر للملف، مش YouTube أو Drive.');
        if (m.src) m.src = abs(m.src);
        if (m.poster) m.poster = abs(m.poster);
        o[k] = { kind: m.kind === 'image' ? 'image' : 'video', src: m.src, poster: m.poster };
      });
      if (o.published && !o.after.src) throw new Error(name + ': مينفعش يتنشر من غير فيلم «بعد».');
      o.published = !!o.published;
      return o;
    });
    var w = await sb.from('portfolio_settings').upsert({ id: 'studio', payload: { projects: projects } }).select('id');
    if (w.error) throw w.error;
    if (!w.data || !w.data.length) throw new Error('not allowed');
    data.studio = projects; openStu = -1;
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

  /* ---------- analytics (read-only) ----------
     Numbers: one call to portfolio_analytics_summary(days) (admin-only SQL function; raw rows for the last 60 days
     plus a daily rollup for older days). Live visitors: Supabase Realtime Presence on "portfolio-live"; this page only
     listens (it never tracks itself). The "ignore my device" switch sets localStorage pa_ignore, read by track.js. */
  var VERCEL_ANALYTICS_URL = 'https://vercel.com/bodadiab24-7366/abdelmoneim-portfolio/analytics';
  var AN = { days: 30, data: null, error: null, loading: false, live: {}, liveOk: false, ch: null, timer: 0 };
  var PAGE_AR = { home: 'الرئيسية', work: 'صفحة الشغل', experience: 'الخبرات', contact: 'التواصل', client: 'صفحة شركة',
    rig: 'صفحة الجهاز', identity: 'هوية بصرية', project: 'عمل مفتوح', cv: 'السيرة الذاتية (CV)' };
  var DEVICE_AR = { mobile: 'موبايل', tablet: 'تابلت', desktop: 'كمبيوتر' };
  var LANG_AR = { en: 'English', ar: 'عربي' };
  var SOURCE_AR = { direct: 'مباشر (من غير لينك)' };
  var RANGES = [[1, 'النهارده'], [7, 'آخر ٧ أيام'], [30, 'آخر ٣٠ يوم'], [0, 'من الأول']];

  function num(n) { return Number(n || 0).toLocaleString('en-US'); }
  function dur(s) {
    s = Math.round(s || 0);
    if (s < 60) return s + ' ث';
    if (s < 3600) return Math.floor(s / 60) + ' د ' + (s % 60 ? (s % 60) + ' ث' : '');
    return Math.floor(s / 3600) + ' س ' + Math.round((s % 3600) / 60) + ' د';
  }
  function ago(t) {
    var m = Math.round((Date.now() - new Date(t).getTime()) / 60000);
    if (m < 1) return 'دلوقتي';
    if (m < 60) return 'من ' + m + ' د';
    if (m < 1440) return 'من ' + Math.round(m / 60) + ' س';
    return 'من ' + Math.round(m / 1440) + ' يوم';
  }
  function lat(s) { return '<bdi dir="ltr" class="lat">' + esc(s) + '</bdi>'; }
  function companyLabel(id, short) { var c = companyById(id); return c ? lat(short && c.short || c.nameEn) : lat(id); }
  function projectLabel(id, bare) {
    var p = projectById(id);
    if (!p) return lat(id);
    var t = (p.en && p.en.title) || id, c = companyById(p.client);
    return lat(t) + (c && !bare ? ' <span class="an-muted">· ' + lat(c.short || c.nameEn) + '</span>' : '');
  }
  function categoryLabel(id) {
    var c = (data.site.categories || []).filter(function (x) { return x.id === id; })[0];
    return c && c.ar && c.ar.name ? esc(c.ar.name) : lat(id);
  }
  function sourceLabel(k) { return SOURCE_AR[k] ? esc(SOURCE_AR[k]) : lat(k); }
  function placeOf(m) {
    if (!m) return '';
    if (m.project) return projectLabel(m.project);
    if (m.company) return companyLabel(m.company);
    return esc(PAGE_AR[m.page] || m.page || '');
  }
  function ignoreOn() { try { return localStorage.getItem('pa_ignore') === '1'; } catch (e) { return false; } }

  // Ranked bars: one series, the brand teal; every bar carries its own value in text (identity never by colour).
  function bars(rows, label, opts) {
    opts = opts || {};
    rows = (rows || []).filter(function (r) { return (opts.metric === 's' ? r.s : r.n) > 0; });
    if (!rows.length) return '<p class="empty">لسه مفيش بيانات هنا.</p>';
    var key = opts.metric === 's' ? 's' : 'n';
    var max = Math.max.apply(null, rows.map(function (r) { return r[key]; })) || 1;
    var total = rows.reduce(function (a, r) { return a + r[key]; }, 0) || 1;
    return '<ol class="an-bars">' + rows.slice(0, opts.limit || 10).map(function (r) {
      var v = r[key], w = Math.max(2, Math.round(v / max * 100));
      var main = opts.metric === 's' ? dur(v) : num(v) + (opts.unit ? ' ' + opts.unit : '');
      var side = opts.share ? '<bdi dir="ltr">' + Math.round(v / total * 100) + '%</bdi>' :
        opts.time && r.s ? 'وقت ' + dur(r.s) + (r.n ? ' · متوسط ' + dur(r.s / r.n) : '') : '';
      return '<li class="an-bar" title="' + esc(String(r.key)) + '">' +
        '<span class="an-bar__k">' + label(r.key) + '</span>' +
        '<span class="an-bar__v">' + main + (side ? ' <small>' + side + '</small>' : '') + '</span>' +
        '<span class="an-bar__track"><i style="inline-size:' + w + '%"></i></span></li>';
    }).join('') + '</ol>';
  }

  // Visits per day: columns with a hover readout (and a hidden table for screen readers).
  function daily(rows) {
    if (!rows || !rows.length) return '<p class="empty">لسه مفيش زيارات في الفترة دي.</p>';
    var map = {}, out = [], max = 1;
    rows.forEach(function (r) { map[r.day] = r.n; });
    var first = new Date(rows[0].day + 'T00:00:00'), last = new Date();
    for (var d = new Date(first); d <= last; d.setDate(d.getDate() + 1)) {
      var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      out.push({ day: k, n: map[k] || 0 }); max = Math.max(max, map[k] || 0);
    }
    out = out.slice(-60);
    return '<div class="an-cols" role="img" aria-label="زيارات كل يوم">' + out.map(function (r) {
      return '<span class="an-col" data-tip="' + esc(r.day) + ' · ' + num(r.n) + ' زيارة"><i style="block-size:' + (r.n ? Math.max(4, r.n / max * 100) : 0) + '%"></i></span>';
    }).join('') + '</div><div class="an-cols__axis"><span class="lat">' + esc(out[0].day) + '</span>' + (out.length > 1 ? '<span class="lat">' + esc(out[out.length - 1].day) + '</span>' : '') + '<span class="an-muted">أعلى يوم: ' + num(max) + '</span></div>' +
      '<table class="sr-only"><caption>زيارات كل يوم</caption>' + out.map(function (r) { return '<tr><th>' + r.day + '</th><td>' + r.n + '</td></tr>'; }).join('') + '</table>';
  }

  function liveBlock() {
    var keys = Object.keys(AN.live), n = keys.length;
    var rows = keys.map(function (k) { return (AN.live[k] || [])[0] || {}; })
      .sort(function (a, b) { return (b.since || 0) - (a.since || 0); });
    var list = n ? '<ul class="an-live__list">' + rows.slice(0, 12).map(function (m) {
      return '<li><span>' + placeOf(m) + '</span><span class="an-muted">' + esc(DEVICE_AR[m.device] || '') + (m.lang ? ' · ' + esc(LANG_AR[m.lang]) : '') + '</span></li>';
    }).join('') + '</ul>' : '<p class="an-muted" style="margin:0">مفيش حد فاتح الموقع دلوقتي.</p>';
    return '<div class="an-live" id="anLive"><div class="an-live__head"><span class="an-live__dot' + (AN.liveOk ? ' is-on' : '') + '" aria-hidden="true"></span>' +
      '<span class="an-live__k">زوار دلوقتي</span>' + (AN.liveOk ? '' : '<span class="an-muted">بيتوصل…</span>') + '</div>' +
      '<b class="an-live__n lat" aria-live="polite">' + num(n) + '</b>' + list + '</div>';
  }

  RENDER.analytics = function () {
    var D = AN.data, K = D && D.kpis || {};
    var tabs = '<div class="tabs" role="tablist" aria-label="الفترة">' + RANGES.map(function (r) {
      return '<button type="button" role="tab" data-days="' + r[0] + '" aria-selected="' + (AN.days === r[0]) + '">' + r[1] + '</button>';
    }).join('') + '</div>';
    var top = '<div class="an-top">' + liveBlock() + '<div class="an-kpis">' +
      stat(num(K.visits_today), 'زيارات النهارده') + stat(num(K.visits_7), 'آخر ٧ أيام') +
      stat(num(K.visits_30), 'آخر ٣٠ يوم') + stat(num(K.visits_all), 'من الأول') +
      stat(K.visits ? dur(K.seconds / K.visits) : '—', 'متوسط الوقت في الزيارة') +
      stat(num(K.visitors), 'متصفحات مختلفة') +
      stat(D && D.companies && D.companies[0] && D.companies[0].n ? companyLabel(D.companies[0].key, true) : '—', 'أكتر شركة اتفتحت', true) +
      stat(D && D.projects && D.projects[0] ? projectLabel(D.projects[0].key, true) : '—', 'أكتر عمل اتفتح', true) +
      '</div></div>';
    var state = AN.error ? '<p class="empty">' + esc(AN.error) + '</p>' : !D ? '<p class="empty">بيحمّل الأرقام…</p>' : '';
    var body = !D ? state :
      block('الزيارات كل يوم', daily(D.daily), D.range_days ? '' : 'آخر ٩٠ يوم') +
      '<div class="an-grid">' +
        block('أكتر الشركات اتفتحت', bars(D.companies, companyLabel, { unit: 'فتحة', time: true }), 'الوقت = صفحة الشركة + شغلها') +
        block('أكتر الأعمال اتفتحت', bars(D.projects, projectLabel, { unit: 'مرة', time: true })) +
        block('الأقسام', bars(D.categories, categoryLabel, { unit: 'مرة', time: true })) +
        block('الوقت في كل صفحة', bars(D.pages, function (k) { return esc(PAGE_AR[k] || k); }, { metric: 's' })) +
        block('جايين منين', bars(D.sources, sourceLabel, { unit: 'زيارة', share: true })) +
        block('الأجهزة', bars(D.devices, function (k) { return esc(DEVICE_AR[k] || k); }, { unit: 'زيارة', share: true })) +
        block('اللغة', bars(D.langs, function (k) { return k === 'en' ? lat('English') : 'عربي'; }, { unit: 'صفحة', share: true })) +
      '</div>' +
      block('آخر نشاط', recent(D.recent), 'آخر ٢٥ حركة');
    return head('الإحصائيات', 'مين بيزور الموقع، بيفتح إيه، وبيقعد قد إيه. من غير أي بيانات شخصية. زياراتك إنت مش بتتحسب طول ما إنت داخل لوحة التحكم.') +
      '<div class="an-bar-row">' + tabs + '<button type="button" class="btn btn--ghost btn--sm" id="anRefresh"' + (AN.loading ? ' disabled' : '') + '>' + (AN.loading ? 'بيحدّث…' : 'حدّث') + '</button></div>' +
      top + body + toolsBlock();
  };
  RENDER.analytics.readOnly = true;

  function stat(v, k, small) { return '<div class="stat' + (small ? ' stat--text' : '') + '"><b>' + v + '</b><span>' + k + '</span></div>'; }
  function recent(rows) {
    if (!rows || !rows.length) return '<p class="empty">لسه مفيش نشاط.</p>';
    return '<ul class="an-recent">' + rows.map(function (r) {
      var what = r.page === 'home' && !r.project && !r.company ? esc(PAGE_AR.home) : placeOf(r);
      return '<li><span class="an-muted an-recent__t">' + ago(r.at) + '</span><span>' + what + '</span>' +
        '<span class="an-muted">' + esc(DEVICE_AR[r.device] || '') + (r.source ? ' · ' + sourceLabel(r.source) : '') + '</span></li>';
    }).join('') + '</ul>';
  }
  function toolsBlock() {
    var cid = window.SITE_ANALYTICS && window.SITE_ANALYTICS.clarityId;
    var clarity = cid ? 'https://clarity.microsoft.com/projects/view/' + encodeURIComponent(cid) + '/dashboard' : 'https://clarity.microsoft.com/projects';
    var on = ignoreOn();
    return block('أدوات تانية',
      '<div class="an-links">' +
        '<a class="an-link" href="' + esc(clarity) + '" target="_blank" rel="noopener"><b>' + lat('Microsoft Clarity') + ' ↗</b>' +
          '<span>' + (cid ? 'خرائط الضغط وتسجيلات الزيارات.' : 'لسه مش متوصل: حط الـ Project ID في Vercel باسم <bdi dir="ltr" class="lat">NEXT_PUBLIC_CLARITY_ID</bdi> وانشر.') + '</span></a>' +
        '<a class="an-link" href="' + VERCEL_ANALYTICS_URL + '" target="_blank" rel="noopener"><b>' + lat('Vercel Analytics') + ' ↗</b>' +
          '<span>عدّاد Vercel نفسه (لازم يكون Web Analytics متفعّل في المشروع).</span></a>' +
      '</div>' +
      '<label class="chip an-ignore"><input type="checkbox" id="anIgnore"' + (on ? ' checked' : '') + '> تجاهل جهازي في الإحصائيات</label>' +
      '<p class="field__hint" id="anIgnoreNote">' + (on ? 'الجهاز ده مش بيتحسب خالص، حتى بعد ما تخرج من لوحة التحكم.' :
        'طول ما إنت داخل لوحة التحكم الجهاز ده مش بيتحسب. فعّل ده عشان ميتحسبش كمان بعد ما تخرج.') +
        ' أي جهاز (كمبيوتر أو موبايل) فتحت منه لوحة التحكم ومعملتش «خروج» مش بيتحسب، فلو عايز تجرّب الموقع كزائر من موبايلك، اعمل «خروج» الأول أو افتحه من تاب خفي.</p>',
      'الأرقام الخام بتتمسح بعد ' + ((AN.data && AN.data.kept_days) || 60) + ' يوم ويفضل منها ملخص يومي');
  }

  RENDER.analytics.bind = function (pane) {
    $$('[data-days]', pane).forEach(function (b) {
      b.addEventListener('click', function () { AN.days = +b.getAttribute('data-days'); loadAnalytics(); });
    });
    $('#anRefresh', pane).addEventListener('click', loadAnalytics);
    $('#anIgnore', pane).addEventListener('change', function () {
      try { if (this.checked) localStorage.setItem('pa_ignore', '1'); else localStorage.removeItem('pa_ignore'); } catch (e) {}
      paint();
      toast(this.checked ? 'تمام، الجهاز ده مش هيتحسب في الإحصائيات.' : 'الجهاز ده هيتحسب تاني بعد ما تخرج من لوحة التحكم.');
    });
    // hover readout for the daily columns
    var tip = null;
    $$('.an-col', pane).forEach(function (c) {
      c.addEventListener('pointerenter', function () {
        if (!tip) { tip = document.createElement('div'); tip.className = 'an-tip'; document.body.appendChild(tip); }
        tip.textContent = c.getAttribute('data-tip'); tip.hidden = false;
        var r = c.getBoundingClientRect();
        tip.style.left = (r.left + r.width / 2) + 'px'; tip.style.top = (r.top + window.scrollY - 8) + 'px';
      });
      c.addEventListener('pointerleave', function () { if (tip) tip.hidden = true; });
    });
    if (!AN.data && !AN.loading && !AN.error) loadAnalytics();
    startLive();
    clearInterval(AN.timer);
    AN.timer = setInterval(function () { if (document.visibilityState === 'visible' && current === 'analytics') loadAnalytics(); }, 120000);
  };

  async function loadAnalytics() {
    AN.loading = true; AN.error = null; if (current === 'analytics') paint();
    var r = await sb.rpc('portfolio_analytics_summary', { days: AN.days });
    AN.loading = false;
    if (r.error) {
      AN.data = null;
      AN.error = DEMO ? 'الأرقام بتظهر بعد تسجيل الدخول بس (المعاينة المحلية من غير دخول مش مسموح لها تقرا الإحصائيات).'
        : 'مقدرتش أقرا الإحصائيات: ' + r.error.message;
    } else AN.data = r.data;
    if (current === 'analytics') paint();
  }

  function startLive() {
    if (AN.ch || !sb) return;
    AN.ch = sb.channel('portfolio-live', { config: { presence: { key: 'admin-' + Math.random().toString(36).slice(2), enabled: true } } });   // enabled: the server sends the visitor list only then
    AN.ch.on('presence', { event: 'sync' }, function () {
      AN.live = AN.ch ? AN.ch.presenceState() : {};
      var el = $('#anLive');
      if (el && current === 'analytics') el.outerHTML = liveBlock();
    });
    AN.ch.subscribe(function (status) {
      AN.liveOk = status === 'SUBSCRIBED';
      var el = $('#anLive');
      if (el && current === 'analytics') el.outerHTML = liveBlock();
    });
  }
  function stopAnalytics() {
    clearInterval(AN.timer);
    if (AN.ch) { try { sb.removeChannel(AN.ch); } catch (e) {} }
    AN.ch = null; AN.live = {}; AN.liveOk = false;
    var t = document.querySelector('.an-tip'); if (t) t.remove();
  }

  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  start();
})();
