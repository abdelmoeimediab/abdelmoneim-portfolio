/* LOUVRE PARFUMS: a live brand guideline (#/identity/louvre-identity). app.js calls LOUVRE.html(...) for the page and
   LOUVRE.bind(article, p, lang) for its life; bind returns the clean-up. One idea runs through it: the atomiser inside the
   logo works. Press it and a gold mist lights the sculpture. The logo is the owner's own artwork (mark.svg: same curves, parts
   grouped by data-p); everything that moves ends on the exact logo. One clock drives it all and skips what is off screen. */
(function () {
  'use strict';
  var DIR = 'assets/identity/louvre/', GOLD = '#C89630', IVORY = '#CBC4AB';
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var mix = function (a, b, k) { return a + (b - a) * k; };
  var ease = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var src = function (n) { return DIR + n + '.webp'; };

  var C = {
    en: {
      press: 'Press the bottle', title: 'Perfume, carved like marble', intro: 'The visual identity of LOUVRE PARFUMS, a luxury perfume brand inspired by the timeless elegance of French art.',
      say: 'Classic artistry meets modern fragrance craftsmanship, to bring the sophistication of Parisian heritage into every drop of perfume.',
      parts: [['A baroque crown', 'Acanthus leaves, the ornament of French palaces, open above the bottle.'], ['A bottle that is also an O', 'The flacon in the middle is drawn as the letter O, and its atomiser is already spraying.'], ['One mark', 'Crown, bottle and name close into a single shape, on a label, a cap or a box.']],
      forms: 'One logo, four forms', formsText: 'Each form has its place, and each ground has its colours.', form: ['Primary', 'Secondary', 'Monogram', 'Wordmark'], ground: ['Black', 'Gold', 'Ivory', 'White'], fl: 'Logo form', gl: 'Ground',
      size: 'It knows when to let go', sizeText: 'The full logo holds down to 300 px, or 3 cm in print. Below that the bottle speaks for it.', sizeRange: 'Logo width',
      colour: 'Gold on the dark', copy: 'Press a colour to copy its code.', colours: ['Luxury Gold', 'Black', 'Dark Charcoal', 'Ivory Beige'],
      type: 'Three voices', faces: [['Playfair Display', 'Headings'], ['Montserrat', 'Running text'], ['Alexandria', 'Arabic']],
      cloth: 'The crown becomes cloth', clothText: 'The curls of the logo fold into one damask motif, and the motif covers paper, glass and boxes. Move over it.',
      pack: 'In the hand', packText: 'A matte black wrap, a thin gold frame, and the name of the scent running down the side.', box: 'Turn the box', boxText: 'Drag it. The logo faces you and the damask waits on the sides.',
      scents: 'Seven fragrances', art: 'Marble for the brand, oil painting for the stories', egypt: 'Made it for you', card: 'The card in the box', cardText: 'All seven scents, with codes for Instagram and TikTok. Press it to turn it.', cardLabel: 'Turn the card', by: 'Identity design by', name: 'Abdelmoneim Diab'
    },
    ar: {
      press: 'دوس على الإزازة', title: 'عطر منحوت زي الرخام', intro: 'الهوية البصرية لـ <bdi dir="ltr">LOUVRE PARFUMS</bdi>، براند عطور فاخر مستوحى من أناقة الفن الفرنسي.',
      say: 'فن كلاسيكي وصناعة عطور حديثة، عشان رقي التراث الباريسي يوصل في كل نقطة عطر.',
      parts: [['تاج باروك', 'ورق الأكانتس، زخرفة القصور الفرنسية، بيفتح فوق الإزازة.'], ['إزازة وهي كمان حرف <bdi dir="ltr">O</bdi>', 'الإزازة اللي في النص مرسومة على شكل حرف، والبخاخة بترش فعلًا.'], ['علامة واحدة', 'التاج والإزازة والاسم بيقفلوا في شكل واحد، على الليبل أو الغطا أو العلبة.']],
      forms: 'لوجو واحد بأربع أشكال', formsText: 'كل شكل ليه مكانه، وكل خلفية ليها ألوانها.', form: ['الأساسي', 'الثانوي', 'الرمز', 'الاسم'], ground: ['أسود', 'دهبي', 'عاجي', 'أبيض'], fl: 'شكل اللوجو', gl: 'الخلفية',
      size: 'عارف إمتى يختصر', sizeText: 'اللوجو الكامل بيفضل واضح لحد 300 بكسل، أو 3 سم في الطباعة. أصغر من كده الإزازة بتتكلم عنه.', sizeRange: 'عرض اللوجو',
      colour: 'دهبي على ضلمة', copy: 'دوس على اللون عشان تنسخ الكود.', colours: ['دهبي فاخر', 'أسود', 'فحمي غامق', 'بيج عاجي'],
      type: 'تلات أصوات', faces: [['Playfair Display', 'العناوين الإنجليزي'], ['Montserrat', 'النصوص الإنجليزي'], ['Alexandria', 'العربي']],
      cloth: 'التاج بقى قماش', clothText: 'لفّات اللوجو بتتجمع في زخرفة دمشقية واحدة، والزخرفة بتغطي الورق والإزاز والعلب. حرّك عليها.',
      pack: 'في الإيد', packText: 'ليبل أسود مطفي، بإطار دهبي رفيع، واسم العطر نازل على الجنب.', box: 'لفّ العلبة', boxText: 'اسحبها. اللوجو قدامك، والزخرفة مستنية على الجوانب.',
      scents: 'سبع عطور', art: 'رخام للبراند، ولوحات زيتية للحكايات', egypt: 'معمول عشانك', card: 'الكارت اللي جوه العلبة', cardText: 'السبع عطور، وأكواد إنستجرام وتيك توك. دوس عليه عشان يتقلب.', cardLabel: 'اقلب الكارت', by: 'تصميم الهوية:', name: 'عبد المنعم دياب'
    }
  };
  // names stay in Latin as printed; Arabic lines are the client's own card, English ones translate them. o = where the bottle stands in the picture
  var SCENTS = [
    { k: 'night', n: 'Sexy Night', o: '50% 72%', en: 'Mysterious and bold. A night scent of soft seduction and daring warmth, for someone sure of themselves, with a secret.', ar: 'غامض، جريء، وسكسي. عطر ليلي بإغراء ناعم ودفء مغامر، مثالي لشخص واثق وعنده سر.' },
    { k: 'date', n: 'First Date', o: '53% 60%', en: 'Warm, magnetic and refined. Confidence and calm at a first meeting, and a soft trace that stays.', ar: 'دافئ، جذاب، وراقي ومغري. يوحي بالثقة والهدوء في أول لقاء. عطر يترك بصمة ناعمة لا تُنسى.' },
    { k: 'girl', n: 'Sexy Girl', o: '50% 64%', en: 'Playful and full of life. It turns heads and shines in a crowd, innocent, but not always.', ar: 'بناتي، مغري، مليان حيوية ودلع. عطر يلفت الانتباه ويلمع وسط الناس، بريء بس مش دايمًا بريء.' },
    { k: 'heaven', n: 'The Heaven', o: '51% 60%', en: 'Pure, simple and calm. A clear morning and a breeze from paradise.', ar: 'نقي، بسيط، هادي. إحساس صباح صافي ونسيم من الجنة. يوحي بالأناقة والراحة.' },
    { k: 'kiss', n: 'Sweet Kiss', o: '50% 78%', en: 'Romantic, soft and sweet. Warm and feminine, like the touch of a rose in a tropical breeze.', ar: 'رومانسي، ناعم، حلو ومغري. يوصل إحساس أنثوي دافي وجذاب، زي لمسة وردة في نسيم استوائي.' },
    { k: 'sea', n: 'Sea Waves', o: '51% 46%', en: 'Freedom and freshness. The middle of the sea and a breath of clean air, light and easy.', ar: 'حرية وانتعاش. كأنك وسط البحر وتتنفس هواء نقي. مثالي للباحثين عن إحساس خفيف وحيوي ومريح.' },
    { k: 'motion', n: 'Pure Motion', o: '49% 48%', en: 'Active, fresh and clean. Just out of the gym, or walking through a summer morning.', ar: 'نشيط، منعش، نظيف. بيعكس روح رياضية وحيوية، كأنك لسه خارج من الجيم أو ماشي في نسمة صباح صيفي.' }
  ];
  var BOX = { full: '258 155 595 712', second: '258 155 595 575', bottle: '478 364 172 210', word: '258 580 595 287' };
  var GROUNDS = [['#000000', GOLD, IVORY], [GOLD, '#000000', '#000000'], [IVORY, '#000000', '#000000'], ['#FFFFFF', '#000000', '#000000']];

  function pic(n, cls, o) { return '<img class="' + (cls || '') + '" src="' + src(n) + '" alt="' + ((o && o.alt) || '') + '"' + ((o && o.at) || '') + (o && o.now ? '' : ' loading="lazy"') + ' decoding="async">'; }
  function back(n, cls, k) { return '<div class="l-back ' + cls + '" data-depth="' + k + '" aria-hidden="true">' + pic(n) + '</div>'; }
  function letters(s, ar) { return (ar ? s.split(' ') : s.split('')).map(function (x) { return x === ' ' ? ' ' : '<i>' + x + '</i>'; }).join(ar ? ' ' : ''); }

  function html(p, lang, vars, backHtml) {
    var c = C[lang] || C.en, ar = lang === 'ar';
    var H = function (t, x) { return '<h2 class="l-h" data-ir>' + t + '</h2>' + (x ? '<p class="l-p" data-ir>' + x + '</p>' : ''); };
    var tabs = function (list, attr, label) { return '<div class="l-tabs" role="group" aria-label="' + label + '">' + list.map(function (n, i) { return '<button type="button" ' + attr + '="' + i + '" aria-pressed="' + !i + '">' + n + '</button>'; }).join('') + '</div>'; };
    var logo = '<div class="l-logo" data-logo role="img" aria-label="LOUVRE PARFUMS, Luxury French Perfume"></div>';
    var hex = [GOLD, '#000000', '#010101', IVORY], rgb = ['200 150 48', '0 0 0', '1 1 1', '203 196 171'], ink = ['#000', GOLD, GOLD, '#000'];
    return '<article class="idn idn--s idn--l" style="' + vars.replace(/"/g, '&quot;') + '" data-idn><div class="l-grain" aria-hidden="true"></div>' +

      '<header class="l-cover" data-seen="cover"><div class="l-cover__glow" data-glow aria-hidden="true"></div>' +
        '<div class="l-cover__art" data-hero aria-hidden="true">' + pic('hero', '', { now: 1 }) + pic('hero', 'l-lit', { now: 1 }) + '</div>' +
        '<canvas class="l-mist" data-mist aria-hidden="true"></canvas>' +
        '<div class="l-cover__mark">' + logo + '<button type="button" class="l-spray" data-spray aria-label="' + c.press + '"></button></div>' +
        '<div class="l-cover__foot"><h1>' + c.title + '</h1><p>' + c.intro + '</p></div><p class="l-press" aria-hidden="true">' + c.press + '</p></header>' +

      '<section class="l-say" data-seen="say">' + back('pt4', 'l-back--say', .14) + '<p>' + c.say.split(' ').map(function (w) { return '<span>' + w + '</span>'; }).join(' ') + '</p></section>' +

      '<section class="l-parts" data-seen="parts"><div class="l-stick">' + back('couple', 'l-back--parts', 0) + back('col', 'l-back--col', .3) +
        '<div class="l-parts__stage" data-parts aria-hidden="true"></div><div class="l-parts__copy">' + c.parts.map(function (x, i) { return '<div data-step class="' + (i ? '' : 'is-on') + '"><h2 class="l-h">' + x[0] + '</h2><p class="l-p">' + x[1] + '</p></div>'; }).join('') + '</div></div></section>' +

      '<section class="l-forms" data-forms style="--g:#000000;--a:' + GOLD + ';--b:' + IVORY + '"><i class="l-wash" aria-hidden="true"></i><div class="l-forms__copy">' + H(c.forms, c.formsText) + tabs(c.form, 'data-form', c.fl) + tabs(c.ground, 'data-ground', c.gl) + '</div>' +
        '<div class="l-forms__stage" data-tilt>' + Object.keys(BOX).map(function (k, i) { return '<div data-shape="' + k + '" class="' + (i ? '' : 'is-on') + '"></div>'; }).join('') + '</div></section>' +

      '<section class="l-size">' + back('hand', 'l-back--hand', .1) + '<div class="l-size__copy">' + H(c.size, c.sizeText) + '</div><div class="l-size__stage" data-size><div data-shape="full"></div><div data-shape="bottle"></div></div>' +
        '<div class="l-size__bar"><input type="range" min="0" max="100" value="100" data-size-range aria-label="' + c.sizeRange + '"><output dir="ltr" data-size-out></output></div></section>' +

      '<section class="l-colour"><div class="l-colour__head">' + H(c.colour, c.copy) + '</div><div class="l-tones" data-come>' + hex.map(function (h, i) {
        return '<button type="button" class="l-tone" style="background:' + h + ';color:' + ink[i] + '" data-chip data-hex="' + h + '">' + (i ? '' : '<span class="l-tone__art" data-depth=".08" aria-hidden="true">' + pic('angel') + '</span>') + '<b>' + c.colours[i] + '</b><span class="l-tone__hex" dir="ltr" data-hexout>' + h + '</span><span dir="ltr">RGB ' + rgb[i] + '</span></button>';
      }).join('') + '</div></section>' +

      '<section class="l-type" data-seen="type">' + back('pt6', 'l-back--type', .12) + H(c.type) + c.faces.map(function (f, i) {
        return '<div class="l-face l-face--' + i + '"><p class="l-face__say" data-wave="' + i + '" lang="' + (i === 2 ? 'ar' : 'en') + '" dir="' + (i === 2 ? 'rtl' : 'ltr') + '">' + letters(['LOUVRE PARFUMS', 'Luxury French Perfume', 'بصمة ناعمة لا تُنسى'][i], i === 2) + '</p><p class="l-face__name"><bdi dir="ltr">' + f[0] + '</bdi><span>' + f[1] + '</span></p></div>';
      }).join('') + '</section>' +

      '<section class="l-cloth" data-seen="cloth"><canvas data-cloth aria-hidden="true"></canvas><div class="l-cloth__art" data-depth="-.1" aria-hidden="true">' + pic('psyche') + '</div><div class="l-cloth__copy">' + H(c.cloth, c.clothText) + '</div></section>' +

      '<section class="l-pack"><div class="l-pack__copy">' + H(c.pack, c.packText) + '</div><figure class="l-pack__a" data-iclip>' + pic('label', '', { at: ' data-drift' }) + '</figure><figure class="l-pack__b" data-depth=".1">' + pic('side') + '</figure><figure class="l-pack__c" data-depth="-.08">' + pic('front') + '</figure></section>' +

      '<section class="l-box" data-seen="box">' + back('angel', 'l-back--box', .1) + '<div class="l-box__copy">' + H(c.box, c.boxText) + '</div><div class="l-box__room" data-box><div class="l-cube" data-cube dir="ltr">' +
        '<div class="l-f l-f--front"><i></i><div data-shape="full"></div><b>Sexy Night</b><small>50 ML</small></div><div class="l-f l-f--back"><i></i><div data-shape="full"></div><b>Sexy Night</b><small>50 ML</small></div><div class="l-f l-f--l"></div><div class="l-f l-f--r"></div><div class="l-f l-f--t"></div><div class="l-f l-f--b"></div></div><div class="l-box__floor"></div></div></section>' +

      '<section class="l-scents" data-seen="scents" style="--n:' + SCENTS.length + '"><div class="l-stick">' + SCENTS.map(function (s, i) { return '<div class="l-scene' + (i ? '' : ' is-on') + '" data-scene>' + '<img src="' + src(s.k) + '" alt="" style="object-position:' + s.o + '"' + (i ? ' loading="lazy"' : '') + ' decoding="async"></div>'; }).join('') + '<i class="l-scents__shade" aria-hidden="true"></i>' +
        '<h2 class="l-scents__h">' + c.scents + '</h2><div class="l-scents__copy">' + SCENTS.map(function (s, i) { return '<div data-scent class="' + (i ? '' : 'is-on') + '"><h3 dir="ltr" lang="en">' + s.n + '</h3><p>' + (ar ? s.ar : s.en) + '</p></div>'; }).join('') + '</div>' +
        '<nav class="l-scents__nav" aria-label="' + c.scents + '">' + SCENTS.map(function (s, i) { return '<button type="button" data-go="' + i + '" lang="en" dir="ltr"' + (i ? '' : ' aria-current="true"') + '>' + s.n + '</button>'; }).join('') + '</nav></div></section>' +

      '<section class="l-art"><h2 class="l-h" data-ir>' + c.art + '</h2>' + [['angel', .16], ['couple', -.1], ['pt3', .1], ['pt4', -.06], ['pt5', .14], ['pt1', -.12]].map(function (a, i) { return '<figure class="l-art__' + i + '" data-depth="' + a[1] + '">' + pic(a[0]) + '</figure>'; }).join('') + '</section>' +

      '<section class="l-egypt"><div class="l-egypt__in" data-drift>' + pic('pyramid') + '</div><h2 data-ir>' + c.egypt + '</h2></section>' +

      '<section class="l-card">' + '<div class="l-card__copy">' + H(c.card, c.cardText) + '</div><button type="button" class="l-flip" data-flip aria-label="' + c.cardLabel + '"><span class="l-flip__in"><img src="' + src('card-front') + '" alt="" loading="lazy" decoding="async"><img src="' + src('card-back') + '" alt="" loading="lazy" decoding="async"></span></button></section>' +

      '<footer class="l-end" data-seen="end"><div class="l-end__pat" aria-hidden="true"></div><div class="l-end__logo" data-end>' + '</div><p>' + c.by + ' <b>' + c.name + '</b></p>' + backHtml + '</footer></article>';
  }

  /* ---------- the damask as cloth: one quad, the tile bent by travelling folds and by the pointer, lit from its own slope ---------- */
  var FS = 'precision highp float;uniform sampler2D u;uniform vec2 r;uniform float t,z;uniform vec3 m;varying vec2 v;' +
    'float h(vec2 p){float a=sin(p.x*3.1+p.y*1.2+t*.55)*.5+sin(p.x*5.3-p.y*2.1-t*.4)*.24+sin(p.x*1.7+p.y*3.3+t*.3)*.3;vec2 d=p-m.xy;float l=length(d);return a+m.z*sin(l*9.-t*4.)*exp(-l*2.4)*smoothstep(0.,.34,l)*.34;}' +
    'void main(){vec2 p=vec2(v.x*r.x/r.y,v.y);float e=.004;float a=h(p);vec2 g=vec2(h(p+vec2(e,0.))-a,h(p+vec2(0.,e))-a)/e;vec4 c=texture2D(u,(p+g*.012)*z);' +
    'float s=clamp(.62-g.x*.13-g.y*.07,.16,1.25);float w=pow(clamp(.5-g.x*.17,0.,1.),5.);vec3 base=vec3(.028,.024,.017)*(.4+s);vec3 gold=vec3(.784,.588,.188)*s*1.15+vec3(1.,.86,.6)*w*.5;' +
    'gl_FragColor=vec4(mix(base,gold,c.a)*smoothstep(1.25,.25,length(v-.5)*1.1),1.);}';
  function cloth(cv, dead) {
    var gl = cv.getContext('webgl', { antialias: false, alpha: false }); if (!gl) { cv.classList.add('is-flat'); return null; }
    var sh = function (k, s) { var o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, P = gl.createProgram();
    gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { cv.classList.add('is-flat'); return null; }
    gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'a'), 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['r', 't', 'm', 'z'].forEach(function (k) { U[k] = gl.getUniformLocation(P, k); });
    var ok = false, im = new Image();
    im.onload = function () {
      if (dead()) return; var c = document.createElement('canvas'); c.width = c.height = 1024; c.getContext('2d').drawImage(im, 0, 0, 1024, 1024);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); ok = true;
    };
    im.src = DIR + 'tile.svg';
    return { draw: function (t, m, z) { if (!ok) return; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.r, cv.width, cv.height); gl.uniform1f(U.t, t); gl.uniform1f(U.z, z); gl.uniform3f(U.m, m.x, m.y, m.k); gl.drawArrays(gl.TRIANGLES, 0, 3); },
      free: function () { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
  }

  var cache = null;
  function mark() { return cache || (cache = fetch(DIR + 'mark.svg').then(function (r) { if (!r.ok) throw new Error('mark.svg ' + r.status); return r.text(); })); }

  function bind(art, p, lang) {
    var $ = function (s, c) { return (c || art).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || art).querySelectorAll(s)); };
    var dead = false, off = [], small = function () { return innerWidth <= 900; };
    var on = function (t, e, f, o) { if (!t) return; t.addEventListener(e, f, o); off.push(function () { t.removeEventListener(e, f, o); }); };
    var press = function (list, b) { list.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); };
    var vw = 0, bz = 1;
    var measure = function () { if (innerWidth === vw && small()) return; vw = innerWidth; bz = small() ? parseFloat(getComputedStyle(art).getPropertyValue('--bz')) || 1 : 1; art.style.setProperty('--sv', (innerHeight / bz / 100).toFixed(3) + 'px'); };
    measure(); on(window, 'resize', measure);

    var seen = new Map(), io = new IntersectionObserver(function (en) { en.forEach(function (e) { seen.set(e.target, e.isIntersecting); }); }, { rootMargin: '6% 0px' });
    var near = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { near.unobserve(e.target); e.target._near(); } }); }, { threshold: .3 });
    var arrive = function (el, f) { if (!el) return; el._near = f; near.observe(el); };
    var sec = {}; $$('[data-seen]').forEach(function (s) { sec[s.getAttribute('data-seen')] = s; io.observe(s); });
    var deep = $$('[data-depth]').map(function (el) { io.observe(el.parentNode); return { el: el, k: +el.getAttribute('data-depth'), host: el.parentNode }; });
    var drift = $$('[data-drift]'); drift.forEach(function (d) { io.observe(d); });
    var through = function (el) { var r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1); };

    /* the logo, wherever it stands */
    mark().then(function (t) {
      if (dead) return;
      var put = function (el, vb, hide) { el.innerHTML = t.replace(/viewBox="[^"]+"/, 'viewBox="' + vb + '"'); (hide || []).forEach(function (k) { var g = $('[data-p="' + k + '"]', el); if (g) g.remove(); }); };
      var ORN = ['crown', 'left', 'right'], TXT = ['word', 'sub', 'tag'];
      $$('[data-logo],[data-parts],[data-end]').forEach(function (e) { put(e, BOX.full); });
      $$('[data-shape]').forEach(function (e) { var k = e.getAttribute('data-shape'); put(e, BOX[k], k === 'second' ? ['sub', 'tag'] : k === 'bottle' ? ORN.concat(TXT) : k === 'word' ? ORN.concat(['bottle', 'dots']) : []); });
      var cov = $('[data-logo]'); cov.classList.add('is-in'); setTimeout(function () { if (!dead) spray(); }, 1900);
      arrive($('[data-end]'), function () { $('[data-end]').classList.add('is-in'); });
      pg = {}; ORN.concat(TXT, ['bottle', 'dots']).forEach(function (k) { pg[k] = $('[data-parts] [data-p="' + k + '"]'); });
    }).catch(function () {});

    /* ---------- the atomiser ---------- */
    var cover = sec.cover, cv = $('[data-mist]'), cx = cv.getContext('2d'), hero = $('[data-hero]'), lit = $('.l-lit'), glow = $('[data-glow]'), bits = [], light = 0, lightTo = 0, last = 0, next = 0, jet = 0;
    var ptr = { x: 0, y: 0, tx: 0, ty: 0 }, dpr = 1;
    var fit = function () { dpr = Math.min(devicePixelRatio || 1, 1.5); var r = cover.getBoundingClientRect(); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); };
    fit(); on(window, 'resize', fit);
    var dot = document.createElement('canvas'); dot.width = dot.height = 64; (function (g) { var q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(236,206,140,.9)'); q.addColorStop(.35, 'rgba(214,170,84,.32)'); q.addColorStop(1, 'rgba(200,150,48,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); })(dot.getContext('2d'));
    function nozzle() { var n = $('[data-logo] [data-p="dots"]'); if (!n) return null; var a = n.getBoundingClientRect(), b = cover.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top + a.height / 2, s: a.width }; }
    function spray() { jet = .55; lightTo = 1; next = 7; var b = $('[data-logo]'); b.classList.remove('is-spray'); void b.offsetWidth; b.classList.add('is-spray'); }
    on($('[data-spray]'), 'click', function () { spray(); cover.classList.add('is-used'); });
    on(cover, 'pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = cover.getBoundingClientRect(); ptr.tx = (e.clientX - r.left) / r.width - .5; ptr.ty = (e.clientY - r.top) / r.height - .5; });
    function mist(dt, s) {
      if (jet > 0) {
        jet -= dt; var n = nozzle(); if (n) for (var i = 0, m = small() ? 7 : 13; i < m; i++) {
          var big = Math.random() < .14, a = (Math.random() - .5) * (big ? .5 : .95) - .06, v = (big ? 5 + Math.random() * 13 : 4 + Math.pow(Math.random(), .7) * 24) * n.s;
          bits.push({ x: n.x, y: n.y + (Math.random() - .5) * n.s * .3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0, d: 2.4 + Math.random() * 3.6, r: big ? 40 + Math.random() * 70 : .8 + Math.random() * 1.9, p: Math.random() * 6.3 });
        }
      }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.globalCompositeOperation = 'lighter';
      bits = bits.filter(function (b) {
        b.l += dt; if (b.l > b.d) return false; var k = Math.exp(-dt * 1.7); b.vx *= k; b.vy *= k; b.vx += Math.sin(b.y * .012 + s + b.p) * 13 * dt; b.vy += (Math.cos(b.x * .011 + s * .8 + b.p) * 16 - 7) * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        var q = b.l / b.d, r = b.r * (b.r > 10 ? 1 + q * 2.2 : 1); cx.globalAlpha = Math.min(1, b.l * 6) * Math.pow(1 - q, 1.6) * (b.r > 10 ? .05 : .9); cx.drawImage(dot, b.x - r, b.y - r, r * 2, r * 2); return true;
      });
      cx.globalAlpha = 1;
    }

    /* ---------- pieces that answer the hand ---------- */
    var forms = $('[data-forms]'), fb = $$('[data-form]'), gb = $$('[data-ground]'), shapes = $$('.l-forms__stage [data-shape]'), wash = $('.l-wash');
    fb.forEach(function (b, i) { on(b, 'click', function () { press(fb, b); shapes.forEach(function (s, j) { s.classList.toggle('is-on', i === j); }); }); });
    gb.forEach(function (b, i) { on(b, 'click', function () {
      if (b.getAttribute('aria-pressed') === 'true') return; var g = GROUNDS[i], r = b.getBoundingClientRect(), q = forms.getBoundingClientRect(), z = q.width / forms.offsetWidth, x = (r.left + r.width / 2 - q.left) / z, y = (r.top + r.height / 2 - q.top) / z;
      forms.style.backgroundColor = getComputedStyle(wash).backgroundColor; press(gb, b); forms.style.setProperty('--g', g[0]); forms.style.setProperty('--a', g[1]); forms.style.setProperty('--b', g[2]);
      wash.getAnimations().forEach(function (a) { a.cancel(); }); wash.animate([{ clipPath: 'circle(0px at ' + x + 'px ' + y + 'px)' }, { clipPath: 'circle(' + Math.hypot(forms.offsetWidth, forms.offsetHeight) + 'px at ' + x + 'px ' + y + 'px)' }], { duration: 800, easing: 'cubic-bezier(.23,1,.32,1)' });
    }); });
    var tilt = $('[data-tilt]'); on(tilt, 'pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = tilt.getBoundingClientRect(); tilt.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 16).toFixed(1) + 'deg'); tilt.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 20).toFixed(1) + 'deg'); });
    on(tilt, 'pointerleave', function () { tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg'); });

    var sr = $('[data-size-range]'), so = $('[data-size-out]'), ss = $('[data-size]');
    var size = function () { var px = Math.round(24 * Math.pow((small() ? 330 : 520) / 24, sr.value / 100)); ss.style.setProperty('--px', (px / bz).toFixed(1) + 'px'); so.textContent = px + ' px'; ss.classList.toggle('is-small', px < (small() ? 200 : 300)); };
    size(); on(sr, 'input', function () { sr._mine = true; size(); }); on(window, 'resize', size);
    arrive(ss, function () { var t0 = performance.now(); (function go(n) { if (dead || sr._mine) return; var x = clamp((n - t0) / 4600, 0, 1); sr.value = 100 - 92 * Math.sin(x * Math.PI); size(); if (x < 1) requestAnimationFrame(go); })(t0); });
    arrive($('[data-come]'), function () { $('[data-come]').classList.add('is-in'); });

    var wave = $$('[data-wave]').map(function (el) { return { el: el, i: $$('i', el), lo: [400, 200, 200][+el.getAttribute('data-wave')], hi: 900, rtl: el.dir === 'rtl', at: null, w: [] }; });
    wave.forEach(function (w) { on(w.el, 'pointermove', function (e) { var r = w.el.getBoundingClientRect(); w.at = { x: clamp((e.clientX - r.left) / r.width, 0, 1), t: performance.now() }; }); });

    var clothCv = $('[data-cloth]'), fab = cloth(clothCv, function () { return dead; }), cm = { x: 1, y: .5, k: 0, tx: 1, ty: .5, to: 0 };
    var cfit = function () { var r = clothCv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); clothCv.width = Math.max(2, Math.round(r.width * d)); clothCv.height = Math.max(2, Math.round(r.height * d)); };
    cfit(); on(window, 'resize', cfit); setTimeout(function () { if (!dead) cfit(); }, 600);
    on(sec.cloth, 'pointermove', function (e) { var r = clothCv.getBoundingClientRect(); cm.tx = (e.clientX - r.left) / r.height; cm.ty = 1 - (e.clientY - r.top) / r.height; cm.to = 1; clearTimeout(cm.h); cm.h = setTimeout(function () { cm.to = 0; }, 900); });

    var room = $('[data-box]'), cube = $('[data-cube]'), ry = -32, vy = 0, rx = -8, grab = null;
    on(room, 'pointerdown', function (e) { grab = { x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' }; if (!grab.touch) room.setPointerCapture(e.pointerId); room.classList.add('is-held'); });
    on(room, 'pointermove', function (e) { if (!grab) return; var d = (e.clientX - grab.x) * .45; ry += d; vy = d * 60; if (!grab.touch) rx = clamp(rx - (e.clientY - grab.y) * .2, -32, 24); grab.x = e.clientX; grab.y = e.clientY; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { on(room, k, function () { grab = null; room.classList.remove('is-held'); }); });
    var flip = $('[data-flip]'); on(flip, 'click', function () { flip.classList.toggle('is-back'); });
    arrive(flip, function () { flip.classList.add('is-in'); });

    /* ---------- the scents: each one opens from the bottle of the one before ---------- */
    var scenes = $$('[data-scene]'), words = $$('[data-scent]'), navs = $$('[data-go]'), sat = -1, N = SCENTS.length;
    navs.forEach(function (b, i) { on(b, 'click', function () { var r = sec.scents.getBoundingClientRect(), y = scrollY + r.top + (r.height - innerHeight) * ((i + .08) / (N - .35)); window.scrollTo({ top: y, behavior: 'smooth' }); }); });
    function scents() {
      var x = through(sec.scents) * (N - .35), at = clamp(Math.floor(x + .32), 0, N - 1);
      scenes.forEach(function (e, i) {
        var k = i ? ease((x - (i - .42)) / .5) : 1, z = clamp(x - i, -1, 1); e.style.visibility = k > 0 && x < i + 1.2 ? 'visible' : 'hidden';
        if (i) e.style.clipPath = k >= 1 ? 'none' : 'circle(' + (k * 78).toFixed(2) + '% at ' + SCENTS[i].o + ')';
        e.firstChild.style.transform = 'scale(' + (1.14 - .1 * (z + 1) / 2 + (i && k < 1 ? .1 * (1 - k) : 0)).toFixed(4) + ')';
      });
      if (at !== sat) { sat = at; words.forEach(function (e, i) { e.classList.toggle('is-on', i === at); }); navs.forEach(function (b, i) { if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
    }

    /* ---------- the logo taken apart by the scroll ---------- */
    var pg = null, steps = $$('[data-step]'), step = -1, say = $$('.l-say span'), said = -1;
    function parts(x) {
      if (!pg) return; var a = ease(x / .28), c = ease((x - .62) / .24), o = a * (1 - c), b = ease((x - .3) / .14) * (1 - c), i = x < .34 ? 0 : x < .68 ? 1 : 2;
      var tr = function (e, x2, y, r, s) { e.setAttribute('transform', 'translate(' + x2.toFixed(1) + ' ' + y.toFixed(1) + ')' + (r ? ' rotate(' + r.toFixed(2) + ' ' + (r < 0 ? '470 565' : '640 565') + ')' : '') + (s ? ' translate(555 470) scale(' + s.toFixed(3) + ') translate(-555 -470)' : '')); };
      tr(pg.crown, 0, -46 * o, 0); tr(pg.left, -34 * o, 0, -9 * o); tr(pg.right, 34 * o, 0, 9 * o); tr(pg.bottle, 0, 22 * b, 0, 1 + .5 * b); tr(pg.dots, 26 * b, 6 * b, 0, 1 + .5 * b); tr(pg.word, 0, 50 * o, 0); tr(pg.sub, 0, 62 * o, 0); tr(pg.tag, 0, 74 * o, 0);
      var orn = 1 - .82 * b, txt = 1 - .86 * o; [pg.crown, pg.left, pg.right].forEach(function (e) { e.style.opacity = orn.toFixed(3); }); [pg.word, pg.sub, pg.tag].forEach(function (e) { e.style.opacity = txt.toFixed(3); }); var bt = 1 - .8 * a * (1 - b) * (1 - c); pg.bottle.style.opacity = pg.dots.style.opacity = bt.toFixed(3);
      if (i !== step) { step = i; steps.forEach(function (e, j) { e.classList.toggle('is-on', i === j); }); }
    }

    var raf = 0;
    function frame(now) {
      raf = 0; if (dead) return; var s = now / 1000, dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      if (seen.get(cover)) {
        ptr.x += ((ptr.tx + .12 * Math.sin(s * .5)) - ptr.x) * (1 - Math.exp(-dt * 4)); ptr.y += ((ptr.ty + .08 * Math.cos(s * .4)) - ptr.y) * (1 - Math.exp(-dt * 4));
        var y = clamp(-cover.getBoundingClientRect().top / innerHeight, 0, 1); hero.style.transform = 'translate3d(' + (-ptr.x * 34).toFixed(1) + 'px,' + (-ptr.y * 22 + y * 90).toFixed(1) + 'px,0) scale(' + (1.04 + y * .05).toFixed(4) + ')'; glow.style.transform = 'translate3d(' + (ptr.x * 90).toFixed(1) + 'px,' + (ptr.y * 60).toFixed(1) + 'px,0)';
        light += (lightTo - light) * (1 - Math.exp(-dt * (lightTo > light ? 2.2 : .35))); if (lightTo > .9 && light > .96) lightTo = .3; lit.style.opacity = light.toFixed(3); glow.style.opacity = (.35 + .65 * light).toFixed(3);
        if (next > 0 && (next -= dt) <= 0) spray();
        mist(dt, s);
      }
      if (seen.get(sec.say)) { var q = sec.say.getBoundingClientRect(), n = Math.round(clamp((innerHeight * .8 - q.top) / (q.height * .92), 0, 1) * say.length); if (n !== said) { said = n; say.forEach(function (w, i) { w.classList.toggle('is-lit', i < n); }); } }
      if (seen.get(sec.parts)) parts(through(sec.parts));
      if (seen.get(sec.scents)) scents();
      if (seen.get(sec.type)) wave.forEach(function (w) {
        var live = w.at && now - w.at.t < 1600, c = live ? w.at.x : .5 + .62 * Math.sin(s * .7 + w.lo); if (w.rtl && live) c = 1 - c;
        w.i.forEach(function (e, j) { var d = (j + .5) / w.i.length - c, v = mix(w.lo, w.hi, Math.exp(-d * d * (w.rtl ? 14 : 26))); w.w[j] = mix(w.w[j] || w.lo, v, 1 - Math.exp(-dt * 8)); var r = Math.round(w.w[j] / 5) * 5; if (e._w !== r) { e._w = r; e.style.fontWeight = r; } });
      });
      if (seen.get(sec.cloth) && fab) { var k2 = 1 - Math.exp(-dt * 5); cm.x += (cm.tx - cm.x) * k2; cm.y += (cm.ty - cm.y) * k2; cm.k += (cm.to - cm.k) * (1 - Math.exp(-dt * 2.4)); fab.draw(s, cm, small() ? 1.35 : 1.9); }
      if (seen.get(sec.box)) { if (!grab) { vy *= Math.exp(-dt * 1.8); ry += (vy + 16) * dt; rx += (-8 - rx) * (1 - Math.exp(-dt * 1.5)); } cube.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)'; }
      deep.forEach(function (d) { if (!d.k || !seen.get(d.host)) return; var r = d.host.getBoundingClientRect(); d.el.style.transform = 'translate3d(0,' + (clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1.4, 1.4) * d.k * 460).toFixed(1) + 'px,0)'; });
      drift.forEach(function (d) { if (!seen.get(d)) return; var r = d.parentNode.getBoundingClientRect(); d.style.transform = 'translate3d(0,' + (clamp((r.top + r.height / 2) / innerHeight - .5, -1, 1) * -6).toFixed(2) + '%,0) scale(1.14)'; });
      raf = requestAnimationFrame(frame);
    }
    on(document, 'visibilitychange', function () { if (!document.hidden && !raf) raf = requestAnimationFrame(frame); });
    raf = requestAnimationFrame(frame);
    return function () { dead = true; cancelAnimationFrame(raf); io.disconnect(); near.disconnect(); clearTimeout(cm.h); if (fab) fab.free(); off.forEach(function (f) { f(); }); };
  }
  window.LOUVRE = { html: html, bind: bind };
})();
