/* The Al-Qiyada family (القيادة المؤسسية العائلية): four live brand guidelines, one engine.
   #/identity/qiyada-identity, amin-identity, udw-identity, khabeer-identity. app.js calls QIYADA.html(...) for the page and
   QIYADA.bind(article, p, lang) for its life; bind returns the clean-up. identity.office picks the family member (FAM).
   Every logo is the owner's own artwork (assets/identity/<dir>/mark.svg: same geometry, parts grouped by name). Nothing here
   redraws it: every opening ends on the exact logo, and what lives (flame, lens, gear, ribbon) only moves the original curves.
   All copy lives in qiyada-copy.js. One clock drives everything and skips what is off screen. */
(function () {
  'use strict';
  var ROOT = 'assets/identity/', NS = 'http://www.w3.org/2000/svg', END = 2.5;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var out = function (x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 4); };
  var inOut = function (x) { x = clamp(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var back = function (x) { x = clamp(x, 0, 1) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
  var uid = 0;

  /* ---------- the family. Boxes are measured from each mark.svg (x, y, w, h); tones are each guide's own codes:
     ground, accent (the mark on the ground), light (text on the ground), ink (text on light and on the accent), mark (the logo on light) */
  var FAM = {
    qiyada: { name: 'القيادة المؤسسية العائلية', live: 'flame', cover: 'torch', h: 850, cy: 547, root: 925,
      tone: { ground: '#013A29', accent: '#B89C66', light: '#FFE8CC', ink: '#013A29', mark: '#013A29', faint: '#1C5A45' },
      forms: [['full', '100 160 800 850'], ['core', '190 290 620 640'], ['family', ''], ['torch', '']], wreath: '100 160 800 700', left: '100 195 390 600',
      order: ['cover', 'say', 'parts', 'build', 'motion', 'size', 'ground', 'colour', 'type', 'pattern', 'dont', 'apps', 'family', 'end'] },
    amin: { name: 'مكتب الأمين العام', live: 'file', cover: 'tiles', h: 877, cy: 501, root: 836, icon: [367.6, 400, 272.5, 250.4], shield: [314.7, 305.5, 370.5, 525], heads: [[237.9, 539, 22], [761.6, 538.6, 22]], word: [252.8, 870.3, 473.9, 111.9], foot: 1024.4,
      tone: { ground: '#1B1F3B', accent: '#B89C66', light: '#DDE3E8', ink: '#1B1F3B', mark: '#1B1F3B', faint: '#2B3158' },
      order: ['cover', 'say', 'sig', 'parts', 'build', 'motion', 'colour', 'ground', 'size', 'type', 'pattern', 'dont', 'stat', 'family', 'end'] },
    udw: { name: 'مكتب العضو المنتدب', live: 'gear', cover: 'gears', h: 862, cy: 499, root: 808, icon: [372.4, 386.8, 255.3, 256.7], shield: [320.5, 306, 360.1, 501.3], heads: [[250.6, 538.3, 32], [749.6, 538.5, 31.3]], word: [249.6, 869.9, 488, 80.3], foot: 1009.4,
      tone: { ground: '#556B2F', accent: '#B89C66', light: '#F5F0E1', ink: '#2C2C2C', mark: '#556B2F', faint: '#5D7434' },
      order: ['cover', 'say', 'parts', 'sig', 'motion', 'build', 'colour', 'ground', 'type', 'size', 'pattern', 'stat', 'dont', 'apps', 'family', 'end'] },
    khabeer: { name: 'مكتب الخبير المعتمد', live: 'lens', cover: 'lens', h: 883, cy: 499, root: 827, icon: [392.3, 388.9, 219.8, 245.9], shield: [307, 298.2, 386.5, 528.1], heads: [[239.6, 526.6, 30.4], [761.1, 526.8, 30.8]], word: [277.7, 886.8, 446, 76.9], foot: 1030.9,
      tone: { ground: '#1E1E1E', accent: '#B27E5F', light: '#F4EDE8', ink: '#1E1E1E', mark: '#2D3652', faint: '#323232' },
      order: ['cover', 'say', 'sig', 'parts', 'motion', 'ground', 'colour', 'build', 'size', 'type', 'pattern', 'dont', 'apps', 'stat', 'family', 'end'] }
  };
  Object.keys(FAM).forEach(function (k) {
    var F = FAM[k]; F.key = k; if (!F.icon) return;
    var b = function (r, p) { return [r[0] - p, r[1] - p, r[2] + 2 * p, r[3] + 2 * p].map(Math.round).join(' '); };
    F.forms = [['full', '100 160 800 ' + F.h], ['mark', '100 160 800 690'], ['core', b(F.shield, 14)], ['icon', b(F.icon, 4)]];
    F.wreath = '100 160 800 680'; F.left = '100 180 380 650';
  });

  /* ---------- colour maths (WCAG) ---------- */
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function lum(h) { return rgb(h).reduce(function (s, v, i) { v /= 255; v = v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); return s + v * [.2126, .7152, .0722][i]; }, 0); }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }

  /* ---------- markup ---------- */
  function use(id, vb, cls) { return '<svg class="q-use ' + (cls || '') + '" viewBox="' + vb + '" aria-hidden="true"><use href="#q-' + id + '"/></svg>'; }
  function many(n, f) { var o = ''; for (var i = 0; i < n; i++) o += f(i); return o; }
  function lockupH(F) {
    if (F.key === 'qiyada') return '<svg class="q-use" viewBox="0 0 1240 198" aria-hidden="true"><svg x="1034" y="0" width="206" height="198" viewBox="100 160 800 772"><use href="#q-mark"/></svg>' +
      '<g class="q-word"><g transform="translate(-218 -1323.7) scale(1.4498)"><use href="#q-word"/></g><g transform="translate(498 -417.7) scale(.603)"><use href="#q-word"/></g></g></svg>';
    if (F.key === 'amin') return '<svg class="q-use" viewBox="0 0 1000 260" aria-hidden="true"><svg x="694" y="0" width="306" height="260" viewBox="100 160 800 680"><use href="#q-mark"/></svg><g class="q-word" transform="translate(-346 -1191) scale(1.394)"><use href="#q-word"/><use href="#q-tag"/></g></svg>';
    return '<svg class="q-use" viewBox="100 160 800 ' + F.h + '" aria-hidden="true"><use href="#q-mark"/><g class="q-word"><use href="#q-word"/><use href="#q-tag"/></g></svg>';
  }
  function guides(F) {   // construction lines: Al-Qiyada's are its own; an office's come from its measured boxes
    var ln = function (d) { return '<path pathLength="1" d="' + d + '"/>'; }, ci = function (x, y, r) { return '<circle pathLength="1" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; };
    var ax, gr, top = 171, X, foot;
    if (!F.icon) {
      ax = ln('M500.5 100V1070') + ln('M313 578H692M414 447H594M110 790H890'); X = 31; foot = 1002;
      gr = ci(500.5, 546, 390) + ci(500.5, 546, 241) + ci(345, 579.4, 31.2) + ci(660.5, 577.4, 31) + ci(503, 358, 63) + ln('M150 90V1070M850 90V1070M30 936H970');
    } else {
      var s = F.shield, i = F.icon, w = F.word, h = F.heads, cx = i[0] + i[2] / 2, cy = i[1] + i[3] / 2; X = h[0][2]; foot = F.foot;
      ax = ln('M500 100V' + (foot + 60)) + ln('M' + (h[0][0] - 90) + ' ' + h[0][1] + 'H' + (h[1][0] + 90) + 'M110 ' + (s[1] + s[3]) + 'H890');
      gr = ci(500, w[1] - 390, 390) + ci(cx, cy, Math.max(i[2], i[3]) / 2) + ci(h[0][0], h[0][1], h[0][2]) + ci(h[1][0], h[1][1], h[1][2]) + ln('M' + s[0] + ' 100V' + (foot + 50) + 'M' + (s[0] + s[2]) + ' 100V' + (foot + 50)) + ln('M60 ' + w[1] + 'H940');
    }
    var L = 110 - 2 * X, R = 890 + 2 * X, T = top - 2 * X, B = foot + 2 * X;
    var cl = '<rect pathLength="1" x="110" y="171" width="780" height="' + (foot - top) + '"/><rect pathLength="1" x="' + L + '" y="' + T + '" width="' + (R - L) + '" height="' + (B - T) + '"/>' +
      [[L + X, T + X], [R - X, T + X], [L + X, B - X], [R - X, B - X]].map(function (k) { return '<circle class="q-x" cx="' + k[0] + '" cy="' + k[1] + '" r="' + X + '"/><text x="' + k[0] + '" y="' + (k[1] + X * .3) + '" style="font-size:' + X * .85 + 'px">X</text>'; }).join('');
    return '<svg viewBox="30 90 940 ' + (B - 80) + '" aria-hidden="true"><use href="#q-full" class="q-build__logo"/><g data-g="axis">' + ax + '</g><g data-g="grid">' + gr + '</g><g data-g="clear">' + cl + '</g></svg>';
  }

  // the words live in qiyada-copy.js, so content.js (read on every page) stays light; identity.copy in the database wins if set
  function copyOf(I) { return I.copy || window.QIYADA_COPY[I.office || 'qiyada']; }

  function html(p, lang, vars, backHtml) {
    var I = p.identity, c = copyOf(I), F = FAM[I.office || 'qiyada'], K = F.tone, T = function (o) { return !o ? '' : lang === 'ar' ? o.ar : esc(o.en); };
    var head = function (k) { return '<h2 class="q-h" data-ir>' + T(c[k].title) + '</h2>' + (c[k].text ? '<p class="q-p" data-ir>' + T(c[k].text) + '</p>' : ''); };
    var tabs = function (list, attr, label) { return '<div class="q-tabs" role="group" aria-label="' + label + '">' + list.map(function (m, i) { return '<button type="button" ' + attr + '="' + (m.key || i) + '" aria-pressed="' + !i + '">' + T(m.name) + '</button>'; }).join('') + '</div>'; };
    var S = {
      cover: function () {
        var bg = { torch: '<div class="q-torch" data-light aria-hidden="true"><div class="q-torch__in" data-field></div></div>',
          lens: '<div class="q-under" data-field2 aria-hidden="true"></div><div class="q-lens" data-light aria-hidden="true"><div class="q-lens__glass"><div class="q-torch__in" data-field></div></div><i></i></div>',
          gears: '<div class="q-gears" data-gears aria-hidden="true"></div>', tiles: '<div class="q-tiles" data-tiles aria-hidden="true"></div>' }[F.cover];
        return '<header class="q-cover q-cover--' + F.cover + '">' + bg + '<div class="q-cover__logo" data-mark="open" role="img" aria-label="' + F.name + '"></div>' +
          '<div class="q-cover__foot"><h1>' + T(c.cover.title) + '</h1><div><p class="q-from">' + (I.flag ? '<img src="' + esc(I.flag) + '" alt="' + (lang === 'ar' ? 'علم المملكة العربية السعودية' : 'Flag of Saudi Arabia') + '" width="72" height="48">' : '') + '<span>' + (lang === 'ar' ? 'المملكة العربية السعودية' : 'Kingdom of Saudi Arabia') + '</span></p><p>' + T(c.cover.text) + '</p></div></div></header>';
      },
      say: function () { return '<section class="q-say" data-track="say"><p>' + T(c.say).split(' ').map(function (w) { return '<span>' + w + '</span>'; }).join(' ') + '</p></section>'; },
      parts: function () {
        return '<section class="q-parts" data-track="parts" style="--n:' + c.parts.length + '"><div class="q-stick"><div class="q-parts__stage" data-mark="parts"></div><div class="q-parts__copy">' +
          c.parts.map(function (x, i) { return '<div data-step="' + i + '"' + (i ? '' : ' class="is-on"') + '><h2 class="q-h">' + T(x.title) + '</h2><p class="q-p">' + T(x.text) + '</p></div>'; }).join('') + '</div></div></section>';
      },
      build: function () {
        return '<section class="q-sec q-build"><div class="q-build__copy">' + head('build') + tabs(c.build.modes, 'data-mode', T(c.build.title)) +
          '<div class="q-build__notes">' + c.build.modes.map(function (m, i) { return '<p class="q-p' + (i ? '' : ' is-on') + '" data-note="' + m.key + '">' + T(m.text) + '</p>'; }).join('') + '</div></div>' +
          '<div class="q-build__stage" data-build="axis">' + guides(F) + '</div></section>';
      },
      motion: function () {
        return '<section class="q-sec q-motion"><div class="q-motion__copy">' + head('motion') + '</div><div class="q-motion__stage" data-mark="motion"></div>' +
          '<div class="q-time"><button type="button" class="q-btn" data-play>' + T(c.motion.play) + '</button><div class="q-time__line"><input type="range" min="0" max="' + END + '" step="0.01" value="0" data-scrub aria-label="' + T(c.motion.scrub) + '">' +
          '<div class="q-time__marks">' + c.motion.marks.map(function (m) { return '<button type="button" data-at="' + m.at + '" style="inset-inline-start:' + (m.at / END * 100).toFixed(1) + '%">' + T(m.name) + '</button>'; }).join('') + '</div></div></div></section>';
      },
      size: function () {
        return '<section class="q-sec q-size"><div class="q-size__copy">' + head('size') + '<div class="q-size__notes">' + c.size.steps.map(function (s, i) { return '<p class="q-p' + (i ? '' : ' is-on') + '" data-size="' + i + '"><b>' + T(s.name) + '</b> ' + T(s.text) + '</p>'; }).join('') + '</div></div>' +
          '<div class="q-size__stage" data-size-stage>' + F.forms.map(function (f, i) { return '<div data-form="' + i + '"' + (i ? '' : ' class="is-on"') + '>' + use(f[0], f[1] || '0 0 10 10', f[1] ? '' : 'q-fit-' + f[0]) + '</div>'; }).join('') + '</div>' +
          '<div class="q-size__bar"><input type="range" min="0" max="100" value="100" data-size-range aria-label="' + T(c.size.range) + '"><output data-size-out dir="ltr"></output></div></section>';
      },
      ground: function () {
        return '<section class="q-sec q-ground' + (F.key === 'qiyada' || F.key === 'amin' ? '' : ' is-tall') + '" data-ground="0" style="' + groundCss(c.ground.items[0]) + '"><i class="q-ground__wash" aria-hidden="true"></i><div class="q-ground__copy">' + head('ground') + '</div><div class="q-ground__logo">' + lockupH(F) + '</div>' + tabs(c.ground.items, 'data-g-to', T(c.ground.title)) + '</section>';
      },
      colour: function () {
        return '<section class="q-colour"><div class="q-colour__head">' + head('colour') + '</div><div class="q-colour__row' + (c.colour.items.length > 3 ? ' is-many' : '') + '" data-colours>' + c.colour.items.map(function (k) {
          var on = ratio(k.hex, K.ink) > ratio(k.hex, '#FFFFFF') ? K.ink : k.hex === K.ground ? K.light : '#FFFFFF';
          return '<button type="button" class="q-tone" style="--w:' + k.share + ';background:' + k.hex + ';color:' + on + '" data-hex="' + k.hex + '" data-chip><b>' + T(k.name) + '</b><span class="q-tone__hex" dir="ltr" data-hexout>' + k.hex + '</span><span dir="ltr">RGB ' + rgb(k.hex).join(' ') + '</span><span class="q-tone__t">' + T(k.text) + '</span></button>';
        }).join('') + '</div><h3 class="q-colour__sub">' + T(c.colour.sub) + '</h3><ul class="q-pairs">' + c.colour.pairs.map(function (k) {
          var r = ratio(k[0], k[1]), ok = r >= 4.5 ? 'any' : r >= 3 ? 'large' : 'no';
          return '<li style="background:' + k[0] + ';color:' + k[1] + '"><b dir="ltr">' + (Math.floor(r * 10) / 10).toFixed(1) + ':1</b><span>' + T(c.colour[ok]) + '</span></li>';
        }).join('') + '</ul></section>';
      },
      type: function () {
        return '<section class="q-sec q-type">' + head('type') + '<p class="q-type__big" lang="ar" dir="rtl" data-weight aria-hidden="true">' + esc(c.type.word) + '</p><div class="q-type__bar"><input type="range" min="100" max="900" value="400" data-weight-range aria-label="' + T(c.type.range) + '"><output data-weight-out dir="ltr">400</output></div>' +
          '<ul class="q-type__scale">' + c.type.scale.map(function (s) { return '<li data-ir><span>' + T(s.name) + '</span><p style="font-weight:' + s.w + ';--fs:calc(' + s.s + ' * var(--ts));font-size:var(--fs)">' + T(s.sample) + '</p></li>'; }).join('') + '</ul></section>';
      },
      pattern: function () {
        return '<section class="q-pat"><div class="q-pat__copy">' + head('pattern') + '</div><div class="q-pat__a" aria-hidden="true"><div>' + many(12, function (i) { return use('wreath', F.wreath, i % 2 ? 'is-flip' : ''); }) + '</div></div>' +
          '<div class="q-pat__b" aria-hidden="true">' + many(2, function () { return '<div>' + many(20, function (i) { return use('left', F.left, i % 2 ? 'is-mir' : ''); }) + '</div>'; }) + '</div></section>';
      },
      dont: function () {
        return '<section class="q-sec q-dont">' + head('dont') + '<ul>' + c.dont.items.map(function (d) { return '<li class="q-dont__' + d.key + '" data-dont><div>' + use('full', F.forms[0][1]) + '</div><p>' + T(d.name) + '</p></li>'; }).join('') + '</ul></section>';
      },
      apps: function () {
        return '<section class="q-apps"><div class="q-apps__head">' + head('apps') + '</div>' + c.apps.images.map(function (m) {
          return '<figure class="q-app q-app--' + m.shape + '" data-iclip><img src="' + ROOT + F.key + '/' + m.src + '.webp" alt="' + T(m.alt) + '" loading="lazy" decoding="async" data-drift></figure>'; }).join('') + '</section>';
      },
      sig: function () { return SIG[F.key](c.sig, head, T); },
      stat: function () {   // the stationery the brief asked for, set live from the real logo; no invented contact details
        return '<section class="q-sec q-stat"><div class="q-stat__copy">' + head('stat') + '</div><div class="q-stat__set" data-stat>' +
          '<div class="q-letter"><div class="q-letter__top">' + use('full', F.forms[0][1]) + '</div><div class="q-letter__mark">' + use('left', F.left) + '</div><i></i></div>' +
          '<div class="q-folder">' + use('wreath', F.wreath, 'q-folder__w') + '<div>' + lockLight(F) + '</div></div>' +
          '<button type="button" class="q-card" data-card aria-label="' + T(c.stat.flip) + '"><span class="q-card__a">' + use('mark', '100 160 800 690') + '</span><span class="q-card__b">' + use('left', F.left) + lockLight(F) + '</span></button>' +
          '<div class="q-seal"><div>' + use('mark', '100 160 800 690') + '</div></div></div></section>';
      },
      family: function () {
        return '<section class="q-fam"><div class="q-fam__copy">' + head('family') + '</div><ul data-fam>' + ['qiyada', 'amin', 'udw', 'khabeer'].map(function (k) {
          var f = FAM[k], me = k === F.key, inner = '<span class="q-fam__m" data-fam-mark="' + k + '"></span><b>' + T(c.family.names[k]) + '</b>';
          return '<li style="background:' + f.tone.ground + ';color:' + f.tone.light + ';--go:' + f.tone.accent + '">' + (me ? '<div aria-current="page">' + inner + '</div>' : '<a href="#/identity/' + k + '-identity" data-link>' + inner + '</a>') + '</li>';
        }).join('') + '</ul></section>';
      },
      end: function () {
        return '<footer class="q-end"><div class="q-end__mark" data-mark="end" aria-hidden="true"></div><p class="q-end__line" lang="ar" dir="rtl" data-ir>' + esc(c.end) + '</p>' +
          '<dl>' + I.credits.map(function (k) { return '<div data-ir><dt>' + T(k.role) + '</dt><dd>' + T(k.name) + '</dd></div>'; }).join('') + '</dl>' + backHtml + '</footer>';
      }
    };
    var tone = Object.keys(K).map(function (k) { return '--' + k + ':' + K[k]; }).join(';');
    return '<article class="idn idn--s idn--q q-is-' + F.key + '" style="' + esc(vars + tone + ';--H:' + F.h) + '" data-idn data-q>' + F.order.map(function (k) { return S[k](); }).join('') + '</article>';
  }
  function lockLight(F) { return '<svg class="q-use q-ln" viewBox="' + [F.word[0] - 8, F.word[1] - 8, F.word[2] + 16, F.foot - F.word[1] + 16].join(' ') + '" aria-hidden="true"><use href="#q-word"/><use href="#q-tag"/></svg>'; }
  function groundCss(g) { return '--g:' + g.g + ';--mk:' + g.mk + ';color:' + g.tx; }

  /* ---------- one chapter that belongs to each office alone ---------- */
  var SIG = {
    // the expert: a magnifier over the four first directions
    khabeer: function (s, head, T) {
      return '<section class="q-sec q-sig q-ideas">' + head('sig') + '<div class="q-ideas__row" data-ideas role="img" aria-label="' + T(s.alt) + '"><div class="q-ideas__pic"></div><div class="q-ideas__lens" aria-hidden="true"><i></i></div></div>' +
        '<ul>' + s.items.map(function (x) { return '<li data-idea>' + T(x) + '</li>'; }).join('') + '</ul></section>';
    },
    // the managing director: turn one gear and the others follow
    udw: function (s, head, T) {
      return '<section class="q-sec q-sig q-train"><div>' + head('sig') + '</div><div class="q-train__set" data-train>' + s.items.map(function (x, i) {
        return '<div class="q-train__g is-' + i + '"><span data-gear="' + i + '"></span><p><b>' + T(x.name) + '</b>' + T(x.text) + '</p></div>'; }).join('') + '</div></section>';
    },
    // the secretary general: one file, every paper in its place
    amin: function (s, head, T) {
      return '<section class="q-sec q-sig q-file"><div>' + head('sig') + '</div><div class="q-file__box" data-file>' + s.items.map(function (x, i) {
        return '<button type="button" data-paper="' + i + '" aria-expanded="' + !i + '" style="--i:' + i + '"><b>' + T(x.name) + '</b><span>' + T(x.text) + '</span></button>'; }).join('') + '<div class="q-file__front" aria-hidden="true">' + use('icon', FAM.amin.forms[3][1]) + '</div></div></section>';
    }
  };

  /* ---------- the logo, alive ---------- */
  var files = {};
  function get(n) { return files[n] || (files[n] = fetch(ROOT + n + '.svg').then(function (r) { if (!r.ok) throw new Error(n + ' ' + r.status); return r.text(); }).catch(function (e) { delete files[n]; throw e; })); }
  function inner(s) { return s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, ''); }
  function bend(toks, f) {   // rebuild a path with every point passed through f(x, y)
    var o = '', i = 0, r;
    while (i < toks.length) { if (/[MLCZ]/.test(toks[i])) { o += toks[i++]; continue; } r = f(+toks[i++], +toks[i++]); o += r[0].toFixed(2) + ' ' + r[1].toFixed(2) + ' '; }
    return o;
  }

  function Mark(host, text, F) {
    F = F || FAM.qiyada;
    var id = 'qm' + (++uid), box = document.createElement('div'); box.innerHTML = text;
    var svg = box.firstChild, q = function (k) { return Array.prototype.slice.call(svg.querySelectorAll('[data-p="' + k + '"]')); };
    svg.setAttribute('aria-hidden', 'true');
    var defs = document.createElementNS(NS, 'defs'), wx = F.icon ? F.word[0] - 10 : 140, ww = F.icon ? F.word[2] + 24 : 730;
    // the wreath grows along its own ring, from the roots up both sides; the name is wiped in from the right, never letter by letter
    defs.innerHTML = '<clipPath id="' + id + 'b"><circle cx="500" cy="' + F.root + '" r="0"/></clipPath><clipPath id="' + id + 'w"><rect x="' + wx + '" y="850" width="' + ww + '" height="200"/></clipPath>' +
      ['l', 'r'].map(function (s) { return '<mask id="' + id + s + '" maskUnits="userSpaceOnUse" x="40" y="100" width="920" height="900"><path pathLength="1" d="M500 ' + (F.cy + 305) + 'A305 305 0 0 ' + (s === 'l' ? 1 : 0) + ' 500 ' + (F.cy - 305) + '" fill="none" stroke="#fff" stroke-width="' + (F.icon ? 330 : 290) + '" stroke-dasharray="1 1"/></mask>'; }).join('');
    svg.insertBefore(defs, svg.firstChild);
    host.textContent = ''; host.appendChild(svg);
    var one = function (k) { return q(k)[0]; };
    var el = { body: one('body') || one('shield'), heads: q('head'), bowl: one('bowl'), rim: one('rim'), flame: one('flame'), icon: one('icon'), left: one('left'), right: one('right'), crown: one('crown'), word: one('word'), tag: one('tag') };
    var clip = defs.querySelector('circle'), wipe = defs.querySelector('rect'), arcs = defs.querySelectorAll('mask path');
    var dots = Array.prototype.slice.call(svg.querySelectorAll('[data-dot]')).map(function (d) {
      var cx = +d.getAttribute('cx'), cy = +d.getAttribute('cy'); d.style.transformOrigin = cx + 'px ' + cy + 'px';
      return { el: d, at: Math.acos(clamp((cy - F.cy) / Math.hypot(cx - 500, cy - F.cy), -1, 1)) / Math.PI };
    });
    var me = { svg: svg, el: el, host: host, t: END, power: 1, lean: 0, spin: 0 };
    var masked = null, mask = function (on) {
      if (on === masked) return; masked = on;
      var set = function (e, a, v) { if (on) e.setAttribute(a, 'url(#' + id + v + ')'); else e.removeAttribute(a); };
      set(el.body, 'clip-path', 'b'); set(el.word, 'clip-path', 'w'); set(el.left, 'mask', 'l'); set(el.right, 'mask', 'r');
    };
    var put = function (e, y, o, s) { e.style.transform = y || s ? 'translateY(' + y.toFixed(2) + 'px)' + (s ? ' scale(' + s.toFixed(3) + ')' : '') : ''; e.style.opacity = o >= 1 ? '' : o.toFixed(3); };

    var bendy = F.live === 'flame' ? el.flame.firstChild : F.live === 'lens' ? null : el.icon.firstChild;
    var rest = bendy && bendy.getAttribute('d'), re = /[MLCZ]|-?[\d.]+/g, toks = rest && rest.match(re);
    var ox = F.icon ? F.icon[0] + F.icon[2] / 2 : 503, oy = F.icon ? F.icon[1] + F.icon[3] / 2 : 421;
    (el.icon || el.flame).style.transformOrigin = ox + 'px ' + oy + 'px';
    var hole = '', rim = null;
    if (F.live === 'gear') { var two = rest.split(/(?=M)/); hole = two[0]; rim = two[1].match(re); }   // the tick is cut out of the gear: the teeth turn, it stays

    // t in seconds, 0 to END. The same t always gives the same picture, so it can be scrubbed; END is the untouched logo.
    me.draw = function (t) {
      t = clamp(t, 0, END); me.t = t; mask(t < END);
      var f;
      clip.setAttribute('r', (F.icon ? 580 : 440) * out(t / .95));
      if (el.flame) {
        el.heads.forEach(function (h, i) { var k = (t - .42 - .07 * i) / .55; put(h, (1 - back(k)) * -46, clamp(k * 3, 0, 1)); });
        put(el.bowl, (1 - out((t - .5) / .5)) * 34, clamp((t - .5) * 5, 0, 1));
        put(el.rim, (1 - out((t - .58) / .5)) * 34, clamp((t - .58) * 5, 0, 1));
        f = (t - .92) / .6; me.power = clamp(f, 0, 1) + (f > 0 && f < 2.4 ? 1.6 * Math.sin(clamp(f / 2.4, 0, 1) * Math.PI) : 0);
        put(el.flame, 0, clamp(f * 5, 0, 1), f < 1 ? .4 + .6 * back(f) : 0);
      } else {
        f = (t - .5) / .85; me.power = out(f);
        if (F.live === 'gear') { me.spin = -200 * (1 - out(f)); put(el.icon, 0, clamp(f * 4, 0, 1), f < 1 ? .7 + .3 * out(f) : 0); }
        else if (F.live === 'file') put(el.icon, (1 - out(f)) * 90, clamp(f * 4, 0, 1));
        else { me.in = 1 - out(f); el.icon.style.opacity = f >= .3 ? '' : clamp(f * 3.4, 0, 1).toFixed(3); el.icon.lastChild.style.opacity = t < END ? clamp((f - .55) * 4, 0, 1).toFixed(3) : ''; }
        el.heads.forEach(function (h, i) { var k = (t - 1.15 - .08 * i) / .5; put(h, (1 - back(k)) * -46, clamp(k * 3, 0, 1)); });
        put(el.tag, 0, clamp((t - 2) * 2.4, 0, 1));
      }
      var g = inOut((t - .7) / 1.3);
      arcs.forEach(function (a) { a.setAttribute('stroke-dashoffset', 1 - g); });
      dots.forEach(function (d) { var k = (g - d.at * .95) / .12; put(d.el, 0, clamp(k * 2, 0, 1), k < 1 ? .5 + .5 * back(k) : 0); });
      put(el.crown, (1 - out((t - 1.7) / .5)) * -34, clamp((t - 1.7) * 5, 0, 1));
      wipe.setAttribute('x', wx + ww * (1 - out((t - 1.6) / .9)));
    };
    /* what stays alive once the logo has landed */
    me.burn = {
      // the fire: every point of the original curve sways more the higher it is; its base never moves
      flame: function (s) {
        var P = me.power; if (!P) return;
        bendy.setAttribute('d', bend(toks, function (x, y) {
          var k = clamp((421 - y) / 126, 0, 1);
          return [x + P * Math.pow(k, 1.4) * (4.6 * Math.sin(s * 2.7 - k * 3.4 + x * .012) + 2.4 * Math.sin(s * 5.9 - k * 6 + x * .03)) + me.lean * k * k * 15,
            y + P * k * (3.4 * Math.sin(s * 4.1 + x * .06) + 1.8 * Math.sin(s * 7.3 - x * .05))];
        }));
      },
      // the lens looks around the shield and keeps coming back to the tick
      lens: function (s) {
        var P = me.power, i = me.in || 0, a = P * (.5 - .5 * Math.cos(s * .9));
        el.icon.firstChild.style.transform = 'translate(' + (a * 15 * Math.sin(s * 1.7) + i * 190 + me.lean * 8 * P).toFixed(2) + 'px,' + (a * 12 * Math.sin(s * 2.3 + 1) - i * 150).toFixed(2) + 'px)';
        el.icon.lastChild.style.transform = a || me.lean ? 'translate(' + (a * -5 * Math.sin(s * 1.7)).toFixed(2) + 'px,' + (a * -4 * Math.sin(s * 2.3 + 1)).toFixed(2) + 'px)' : '';
      },
      // the gear makes one full turn, lands exactly where the artwork has it, rests, and turns again
      gear: function (s) {
        if (me.t < END) me.z = s; else if (me.z === undefined) me.z = s - 4.6;
        var r = (me.t < END ? me.spin : 360 * inOut(((s - me.z + 4.6) % 6.4) / 2.8)) * Math.PI / 180, co = Math.cos(r), si = Math.sin(r);
        if (me.r === r) return; me.r = r;
        bendy.setAttribute('d', hole + bend(rim, function (x, y) { x -= ox; y -= oy; return [ox + x * co - y * si, oy + x * si + y * co]; }));
      },
      // the seal's ribbon moves; the file itself keeps still
      file: function (s) {
        var P = me.power;
        bendy.setAttribute('d', bend(toks, function (x, y) {
          var k = x > 460 && x < 549 ? clamp((y - 586) / 60, 0, 1) : 0;
          return [x + P * k * (5.5 * Math.sin(s * 2.4 - k * 2 + x * .02) + 2 * Math.sin(s * 5.1)), y + P * k * 2.6 * Math.sin(s * 3.1 + x * .05)];
        }));
      }
    }[F.live];
    me.still = function () { if (bendy) bendy.setAttribute('d', rest); else [el.icon.firstChild, el.icon.lastChild].forEach(function (e) { e.style.transform = ''; }); };
    // the anatomy chapter's three groups: what moves, and which way
    var L = function (y) { return function (v) { return 'translateY(' + (y * v).toFixed(2) + 'px)'; }; }, H = function (x) { return function (v) { return 'translateX(' + (x * v).toFixed(2) + 'px)'; }; };
    me.groups = el.flame ? [[[el.flame, L(-34)], [el.rim, L(-34)], [el.bowl, L(-34)]], [[el.body, null]].concat(el.heads.map(function (h) { return [h, L(-14)]; })), [[el.left, H(-30)], [el.right, H(30)], [el.crown, L(-22)]]]
      : [[[el.icon, L(-16)]], [[el.body, null]], [[el.left, H(-30)], [el.right, H(30)], [el.crown, L(-22)], [el.heads[0], H(-30)], [el.heads[1], H(30)]]];
    me.names = [el.word, el.tag].filter(Boolean);
    return me;
  }

  function bind(art, p, lang) {
    var $ = function (s, c) { return (c || art).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || art).querySelectorAll(s)); };
    var rtl = lang === 'ar', dead = false, off = [], I = p.identity, F = FAM[I.office || 'qiyada'], small = function () { return innerWidth <= 900; };
    var on = function (t, e, f, o) { t.addEventListener(e, f, o); off.push(function () { t.removeEventListener(e, f, o); }); };
    var press = function (list, b) { list.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); };

    /* one real screen inside a scaled board (rule B): --sv is 1% of the window height in the board's own pixels */
    var vw = 0, bz = 1;
    var measure = function () {
      if (innerWidth === vw && small()) return;   // a phone's address bar must not resize the boards
      vw = innerWidth; bz = small() ? parseFloat(getComputedStyle(art).getPropertyValue('--bz')) || 1 : 1;
      art.style.setProperty('--sv', (innerHeight / bz / 100).toFixed(3) + 'px');
    };
    measure(); on(window, 'resize', measure);

    /* what is on screen */
    var seen = new Map(), io = new IntersectionObserver(function (en) { en.forEach(function (e) { seen.set(e.target, e.isIntersecting); }); }, { rootMargin: '4% 0px' });
    var watch = function (el) { io.observe(el); };
    var near = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio >= .4) { near.unobserve(e.target); e.target._near(); } }); }, { threshold: .4 });
    var arrive = function (el, f) { if (!el) return; el._near = f; near.observe(el); };
    var tracks = {}; $$('[data-track]').forEach(function (s) { tracks[s.getAttribute('data-track')] = s; watch(s); });
    var through = function (el, lead) { var r = el.getBoundingClientRect(), H = innerHeight; return lead ? clamp((H * .82 - r.top) / (r.height + H * .22), 0, 1) : clamp(-r.top / Math.max(1, r.height - H), 0, 1); };

    var marks = {}, plays = [], jobs = [], sayW = $$('.q-say span'), said = -1, step = -1, partW = [1, 1, 1], open = 0;
    var play = function (m, from) { m.from = from || 0; m.start = performance.now(); m.run = true; };
    var drift = $$('[data-drift]'); drift.forEach(watch);

    /* the cover's ground answers the pointer, and moves on its own when nobody touches it */
    var cover = $('.q-cover'), light = $('[data-light]'), field = $('[data-field]'), aim = null, pos = { x: 0, y: 0, a: 0 }, box = null;
    watch(cover);
    var room = function () { box = { w: cover.offsetWidth, h: cover.offsetHeight }; };
    room(); on(window, 'resize', room);
    on(cover, 'pointermove', function (e) { var r = cover.getBoundingClientRect(); aim = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, at: performance.now() }; });
    on(cover, 'pointerleave', function () { aim = null; });
    var ZOOM = 1.75, gears = [], tiles = [], turn = 0, speed = 0;
    function coverMove(s, dt) {
      var tx, ty; if (aim && performance.now() - aim.at < 4000) { tx = aim.x * box.w; ty = aim.y * box.h; } else { tx = box.w * (.5 + .34 * Math.sin(s * .42)); ty = box.h * (.46 + .26 * Math.sin(s * .67 + 1)); }
      var k = 1 - Math.exp(-dt * 5), px = pos.x; if (!pos.a) { pos.x = px = tx; pos.y = ty; pos.a = 1; } pos.x += (tx - pos.x) * k; pos.y += (ty - pos.y) * k;
      if (light) {
        var hw = light.offsetWidth / 2, x = pos.x - hw, y = pos.y - hw;
        light.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
        field.style.transform = F.cover === 'lens' ? 'translate3d(' + (hw - pos.x * ZOOM).toFixed(1) + 'px,' + (hw - pos.y * ZOOM).toFixed(1) + 'px,0) scale(' + ZOOM + ')' : 'translate3d(' + (-x).toFixed(1) + 'px,' + (-y).toFixed(1) + 'px,0)';
      }
      if (gears.length) {   // a steady drive; the pointer pushes it faster, or backwards
        speed += ((aim ? (pos.x - px) / Math.max(dt, .008) * .05 : 0) - speed) * Math.min(1, dt * 3); turn += (7 + clamp(speed, -60, 60)) * dt;
        gears.forEach(function (g) { g.el.style.transform = 'rotate(' + (g.d * turn + g.o).toFixed(2) + 'deg)'; });
      }
      tiles.forEach(function (t) { var o = !t.under && Math.hypot(t.x - pos.x, t.y - pos.y) < tiles.r; if (o !== t.on) { t.on = o; t.el.classList.toggle('is-on', o); } });
      if (marks.open) marks.open.lean += (clamp((pos.x / box.w - .5) * (F.live === 'lens' ? 2 : -2), -1, 1) - marks.open.lean) * k;
    }

    var weight = { v: 400, to: 400, hold: false }, wEl = $('[data-weight]'), wIn = $('[data-weight-range]'), wOut = $('[data-weight-out]'); watch(wEl);
    // the word always fits its line, even at its heaviest
    var fitWord = function () {
      if (dead) return; wEl.style.fontSize = ''; wEl.style.fontWeight = 900; var g = document.createRange(); g.selectNodeContents(wEl);
      var w = g.getBoundingClientRect().width, a = wEl.getBoundingClientRect().width * .98; if (w > a) wEl.style.fontSize = (parseFloat(getComputedStyle(wEl).fontSize) * a / w).toFixed(1) + 'px';
      wEl.style.fontWeight = Math.round(weight.v);
    };
    fitWord(); on(window, 'resize', fitWord); if (document.fonts) { document.fonts.load("900 40px Alexandria", 'القيادة').then(fitWord, function () {}); document.fonts.ready.then(fitWord); }
    on(wIn, 'input', function () { weight.hold = true; weight.to = +wIn.value; });
    on(wEl, 'pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = wEl.getBoundingClientRect(), k = clamp((e.clientX - r.left) / r.width, 0, 1); weight.hold = true; weight.to = 100 + 800 * (rtl ? 1 - k : k); });
    on(wEl, 'pointerleave', function () { weight.hold = false; });

    var raf = 0, last = 0;
    function frame(now) {
      raf = 0; if (dead) return;
      var s = now / 1000, dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      if (seen.get(cover) && box) coverMove(s, dt);
      plays.forEach(function (m) {
        if (!seen.get(m.host)) return;
        if (m.run) { var t = m.from + (now - m.start) / 1000; m.draw(t); if (m.on) m.on(m.t); if (t >= END) m.run = false; }
        m.burn(s + m.seed);
      });
      jobs.forEach(function (j) { if (seen.get(j.el)) j.run(s, dt); });
      if (seen.get(tracks.say)) {
        var n = Math.round(through(tracks.say, true) * sayW.length * 1.12);
        if (n !== said) { said = n; sayW.forEach(function (w, i) { w.classList.toggle('is-lit', i < n); }); }
      }
      if (seen.get(tracks.parts) && marks.parts) parts(through(tracks.parts), dt);
      if (seen.get(wEl)) {
        if (!weight.hold) weight.to = 500 + 400 * Math.sin(s * .8);
        weight.v += (weight.to - weight.v) * (1 - Math.exp(-dt * 9));
        var wv = Math.round(weight.v); if (wv !== weight.w) { weight.w = wv; wEl.style.fontWeight = wv; wOut.textContent = wv; if (document.activeElement !== wIn || !weight.hold) wIn.value = wv; }
      }
      drift.forEach(function (d) { if (!seen.get(d)) return; var r = d.parentNode.getBoundingClientRect(), k = clamp((r.top + r.height / 2) / innerHeight - .5, -1, 1); d.style.transform = 'translate3d(0,' + (k * -5).toFixed(2) + '%,0) scale(1.12)'; });
      raf = requestAnimationFrame(frame);
    }
    on(document, 'visibilitychange', function () { if (!document.hidden && !raf) raf = requestAnimationFrame(frame); });
    raf = requestAnimationFrame(frame);

    /* the anatomy: scrolling takes the logo apart, one idea at a time, and puts it back */
    var stepEls = $$('[data-step]');
    function parts(x, dt) {
      var m = marks.parts, n = stepEls.length, i = Math.min(n - 1, Math.floor(x * n)), k = 1 - Math.exp(-dt * 7), all = i === n - 1, o = function (v) { return (.13 + .87 * v).toFixed(3); };
      if (i !== step) { step = i; stepEls.forEach(function (e, j) { e.classList.toggle('is-on', j === i); }); }
      open += ((all ? 0 : 1) - open) * k;
      m.groups.forEach(function (g, j) {
        partW[j] += ((all || i === j ? 1 : 0) - partW[j]) * k;
        g.forEach(function (e) { e[0].style.opacity = o(partW[j]); if (e[1]) e[0].style.transform = e[1](open * partW[j]); });
      });
      m.names.forEach(function (e) { e.style.opacity = o(clamp(partW[0] + partW[1] + partW[2] - 2, 0, 1)); });
    }

    var D = F.key + '/';
    Promise.all([D + 'mark'].concat(F.icon ? [] : ['qiyada/torch', 'qiyada/family'], F.live === 'gear' ? ['udw/gear'] : []).map(get)).then(function (f) {
      if (dead) return;
      // one shared copy of the artwork for every still logo on the page
      var tmp = document.createElement('div'); tmp.innerHTML = f[0]; var src = tmp.firstChild;
      var pick = function (ks) { return Array.prototype.slice.call(src.children).filter(function (g) { return ks.indexOf(g.getAttribute('data-p')) !== -1; }).map(function (g) { return g.innerHTML; }).join(''); };
      var wr = ['left', 'right', 'crown'], core = F.icon ? ['shield', 'icon'] : ['body', 'head', 'bowl', 'rim', 'flame'];
      var ids = [['full', pick(core.concat(wr, 'head', 'word', 'tag'))], ['mark', pick(core.concat(wr, 'head'))], ['core', pick(core)], ['wreath', pick(wr)], ['left', pick(['left'])], ['word', pick(['word'])], ['tag', pick(['tag'])], ['icon', pick(['icon'])]];
      if (!F.icon) ids.push(['torch', inner(f[1])], ['family', inner(f[2])]);
      var sp = document.createElementNS(NS, 'svg'); sp.setAttribute('class', 'q-sprite'); sp.setAttribute('aria-hidden', 'true');
      sp.innerHTML = '<defs>' + ids.map(function (k) { return '<g id="q-' + k[0] + '">' + k[1] + '</g>'; }).join('') + '</defs>';
      art.insertBefore(sp, art.firstChild);
      ['family', 'torch'].forEach(function (k) { var s = $('.q-fit-' + k), b = s && s.getBBox(); if (b && b.width) s.setAttribute('viewBox', [b.x, b.y, b.width, b.height].join(' ')); });
      if (light) {
        var cells = ''; for (var y = 0; y < 8; y++) for (var x = 0; x < 14; x++) cells += '<svg x="' + (x * 300 - (y % 2 ? 150 : 0)) + '" y="' + y * 260 + '" width="230" height="201" viewBox="' + F.wreath + '"><use href="#q-wreath"/></svg>';
        var sheet = '<svg width="4000" height="2100" viewBox="0 0 4000 2100" aria-hidden="true">' + cells + '</svg>';
        field.innerHTML = sheet; if ($('[data-field2]')) $('[data-field2]').innerHTML = sheet;
      }
      if (F.cover === 'gears') {
        // an honest gear train: neighbours turn against each other, half a tooth apart
        var G = clamp(box.w / 7, 170, 300), P = G * .885, gh = $('[data-gears]'), h = '';
        for (var gy = 0; gy * P < box.h + G; gy++) for (var gx = 0; gx * P < box.w + G; gx++) h += '<i style="width:' + G + 'px;height:' + G + 'px;left:' + (gx * P - G / 2).toFixed(1) + 'px;top:' + (gy * P - G / 2).toFixed(1) + 'px" data-odd="' + (gx + gy) % 2 + '">' + f[1] + '</i>';
        gh.innerHTML = h; gears = $$('i', gh).map(function (e) { var odd = e.getAttribute('data-odd') === '1'; return { el: e, d: odd ? -1 : 1, o: odd ? 22.5 : 0 }; });
      }
      if (F.cover === 'tiles') {
        var W = box.w / Math.max(5, Math.round(box.w / 190)), th = $('[data-tiles]'), t = '', rows = Math.ceil(box.h / W);
        for (var ty = 0; ty < rows; ty++) for (var tx = 0; tx * W < box.w - 1; tx++) t += '<i style="left:' + (tx * W).toFixed(1) + 'px;top:' + (ty * W).toFixed(1) + 'px;width:' + W.toFixed(1) + 'px;height:' + W.toFixed(1) + 'px"><b><u></u><s>' + use('wreath', F.wreath) + '</s></b></i>';
        th.innerHTML = t; tiles = $$('i', th).map(function (e) { return { el: e, x: parseFloat(e.style.left) + W / 2, y: parseFloat(e.style.top) + W / 2, on: false }; }); tiles.r = W * 1.75;
        var lg = $('.q-cover__logo'), lw = lg.offsetWidth / 2, lt = lg.offsetTop; tiles.forEach(function (t) { t.under = Math.abs(t.x - box.w / 2) < lw + W * .3 && t.y > lt - W * .3 && t.y < lt + lg.offsetHeight + W * .3; });   // no tile turns behind the logo
      }
      $$('[data-mark]').forEach(function (h, i) { var k = h.getAttribute('data-mark'), m = marks[k] = Mark(h, f[0], F); m.seed = F.live === 'gear' ? i * 1.7 : i * 3.7; plays.push(m); watch(h); });
      marks.open.draw(0); play(marks.open, -.35);
      marks.motion.draw(0); marks.end.draw(0);
      arrive(marks.motion.host, function () { play(marks.motion); });
      arrive(marks.end.host, function () { play(marks.end); });
      var scrub = $('[data-scrub]'), M = marks.motion, ticks = $$('[data-at]');
      var lit = function (t) { ticks.forEach(function (b) { b.classList.toggle('is-past', t >= +b.getAttribute('data-at')); }); };
      M.on = function (t) { scrub.value = t; lit(t); };
      on(scrub, 'input', function () { M.run = false; M.draw(+scrub.value); lit(M.t); });
      on($('[data-play]'), 'click', function () { play(M); });
      ticks.forEach(function (b) { on(b, 'click', function () { play(M, +b.getAttribute('data-at')); }); });
      if (F.key === 'udw') train(f[1]);
      art.classList.add('is-ready');
    }).catch(function (e) { console.error('Guideline artwork', e); });

    /* the office's own chapter */
    function train(svg) {
      var set = $('[data-train]'), gs = $$('[data-gear]', set), a = 0, v = 14, grab = null; gs.forEach(function (g) { g.innerHTML = svg; }); watch(set);
      on(set, 'pointerdown', function (e) { grab = { x: e.clientX, d: e.target.closest('.is-1') ? 1 : -1 }; });
      on(window, 'pointermove', function (e) { if (!grab) return; var d = (e.clientX - grab.x) * grab.d / bz; grab.x = e.clientX; a += d * .35; v = clamp(d * 20, -420, 420); });
      ['pointerup', 'pointercancel'].forEach(function (k) { on(window, k, function () { grab = null; }); });
      jobs.push({ el: set, run: function (s, dt) { if (!grab) { v += ((v < 0 ? -14 : 14) - v) * Math.min(1, dt * 1.6); a += v * dt; } gs.forEach(function (g, i) { g.style.transform = 'rotate(' + (i === 1 ? a : -a + 22.5).toFixed(2) + 'deg)'; }); } });
    }
    var ideas = $('[data-ideas]');
    if (ideas) {
      var ln = $('.q-ideas__lens', ideas), it = $$('[data-idea]'), tgt = null, lx = 0, ly = 0, was = -1; watch(ideas);
      on(ideas, 'pointermove', function (e) { var r = ideas.getBoundingClientRect(); tgt = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, at: performance.now() }; });
      on(ideas, 'pointerleave', function () { tgt = null; });
      jobs.push({ el: ideas, run: function (s, dt) {
        var w = ideas.offsetWidth, h = ideas.offsetHeight, n = small() ? 2 : 4, R = ln.offsetWidth / 2, x, y, k = 1 - Math.exp(-dt * 4.5);
        if (tgt && performance.now() - tgt.at < 3500) { x = tgt.x * w; y = tgt.y * h; }
        else { var c = [0, 1, 2, 3, 3, 3][Math.floor(s / 1.9) % 6]; x = (c % n + .5) * w / n; y = (Math.floor(c / n) + .46) * h / (4 / n); }
        if (!lx) { lx = x; ly = y; } lx += (x - lx) * k; ly += (y - ly) * k;
        var Z = 1.8, cw = w / n, chh = h / (4 / n), col = clamp(Math.floor(lx / cw), 0, n - 1), row = clamp(Math.floor(ly / chh), 0, 4 / n - 1), i = row * n + col;
        ln.style.transform = 'translate3d(' + (lx - R).toFixed(1) + 'px,' + (ly - R).toFixed(1) + 'px,0)';
        // the strip is four pictures long: aim at the same spot of the same picture, 1.8 times larger
        ln.style.backgroundSize = (cw * 4 * Z).toFixed(1) + 'px ' + (chh * Z).toFixed(1) + 'px';
        ln.style.backgroundPosition = (R - (i * cw + (lx - col * cw)) * Z).toFixed(1) + 'px ' + (R - (ly - row * chh) * Z).toFixed(1) + 'px';
        if (i !== was) { was = i; it.forEach(function (e, j) { e.classList.toggle('is-on', j === i); }); }
      } });
    }
    var papers = $$('[data-paper]');
    if (papers.length) {
      var pull = function (i) { $('[data-file]').style.setProperty('--on', i); papers.forEach(function (b, j) { b.setAttribute('aria-expanded', String(i === j)); b.classList.toggle('is-after', j > i); }); };
      pull(0); papers.forEach(function (b, i) { on(b, 'click', function () { pull(i); }); });
      arrive($('[data-file]'), function () { $('[data-file]').classList.add('is-in'); });
    }
    var st = $('[data-stat]'), card = $('[data-card]');
    if (st) { arrive(st, function () { st.classList.add('is-in'); }); on(card, 'click', function () { card.classList.add('is-set'); card.classList.toggle('is-turned'); }); }

    /* the family: each member's own logo, fetched only when the row comes near */
    var fam = $('[data-fam]');
    if (fam) {
      var fio = new IntersectionObserver(function (en) { if (!en[0].isIntersecting) return; fio.disconnect();
        $$('[data-fam-mark]').forEach(function (h) { var k = h.getAttribute('data-fam-mark'); get(k + '/mark').then(function (t) { if (dead) return; h.innerHTML = t; h.firstChild.setAttribute('viewBox', '100 160 800 772'); $$('[data-p="word"],[data-p="tag"]', h).forEach(function (e) { e.remove(); }); }).catch(function () {}); }); }, { rootMargin: '60%' });
      fio.observe(fam); off.push(function () { fio.disconnect(); });
    }

    /* construction */
    var bs = $('[data-build]'), modes = $$('[data-mode]');
    modes.forEach(function (b) { on(b, 'click', function () { var k = b.getAttribute('data-mode'); bs.setAttribute('data-build', k); press(modes, b); $$('[data-note]').forEach(function (n) { n.classList.toggle('is-on', n.getAttribute('data-note') === k); }); }); });
    arrive(bs, function () { bs.classList.add('is-in'); });

    /* size: the logo sheds detail as it shrinks */
    var sr = $('[data-size-range]'), so = $('[data-size-out]'), stage = $('[data-size-stage]');
    var size = function () {
      var px = Math.round(16 * Math.pow((small() ? 280 : 420) / 16, sr.value / 100)), k = px >= 120 ? 0 : px >= 64 ? 1 : px >= 32 ? 2 : 3;
      stage.style.setProperty('--px', (px / bz).toFixed(1) + 'px'); so.textContent = px + ' px';
      $$('[data-form]').forEach(function (f, i) { f.classList.toggle('is-on', i === k); });
      $$('[data-size]').forEach(function (f, i) { f.classList.toggle('is-on', i === k); });
    };
    size(); on(sr, 'input', function () { sr._mine = true; size(); }); on(window, 'resize', size);
    arrive(stage, function () {   // shows what the slider does once, then leaves it to the visitor
      var t0 = performance.now(); (function go(n) { if (dead || sr._mine) return; var x = clamp((n - t0) / 4200, 0, 1); sr.value = 100 - 100 * Math.sin(x * Math.PI); size(); if (x < 1) requestAnimationFrame(go); })(t0);
    });

    /* grounds */
    var gs = $('[data-ground]'), wash = $('.q-ground__wash'), gb = $$('[data-g-to]');
    gb.forEach(function (b) { on(b, 'click', function () {
      var k = b.getAttribute('data-g-to'); if (k === gs.getAttribute('data-ground')) return;
      var r = b.getBoundingClientRect(), g = gs.getBoundingClientRect(), z = g.width / gs.offsetWidth, x = (r.left + r.width / 2 - g.left) / z, y = (r.top + r.height / 2 - g.top) / z, it = copyOf(I).ground.items[+k];
      gs.style.backgroundColor = getComputedStyle(wash).backgroundColor; gs.setAttribute('data-ground', k); gs.style.setProperty('--g', it.g); gs.style.setProperty('--mk', it.mk); gs.style.color = it.tx; press(gb, b);
      wash.getAnimations().forEach(function (a) { a.cancel(); });
      wash.animate([{ clipPath: 'circle(0px at ' + x + 'px ' + y + 'px)' }, { clipPath: 'circle(' + Math.hypot(gs.offsetWidth, gs.offsetHeight) + 'px at ' + x + 'px ' + y + 'px)' }], { duration: 700, easing: 'cubic-bezier(.23,1,.32,1)' });
    }); });

    var cr = $('[data-colours]'); arrive(cr, function () { cr.classList.add('is-in'); });
    $$('[data-dont]').forEach(function (d) { arrive(d, function () { d.classList.add('is-in'); }); });

    return function () { dead = true; cancelAnimationFrame(raf); io.disconnect(); near.disconnect(); off.forEach(function (f) { f(); }); };
  }

  window.QIYADA = { html: html, bind: bind, END: END, Mark: Mark, FAM: FAM, get: get };
})();
