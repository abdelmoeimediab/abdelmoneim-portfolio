/* Portrait renderer (WebGL, no library).
   Draws the cut-out portrait on a fixed, full-viewport canvas over its layout slots. The image is never
   warped, zoomed or displaced: every effect keeps the face exactly as photographed.
   - at rest in the hero it is an empty, body-shaped hologram (owner, 2026-12-23, final): the exact outline of the cut-out
     drawn in points of light, with contour rings and scan lines inside that give it volume. It is built from the
     picture's alpha channel only, so no face, glasses or any other likeness can appear before the pointer reveals it
   - pointer / finger: where it passes the real photo comes through, only there; it drains back in about 1.5 s, so a fast
     scribble uncovers the whole portrait and stillness brings the hologram back. A tap sends a ripple. Outline and photo
     share one transform, so they always meet 1:1
   - travel between slots (scroll): the hologram glides rigidly from the hero into the About frame and gathers into the
     real photo on arrival
   - mist: the lower torso always dissolves into the page (no bottom or side cut); api.fadeHero = [start, end] is moved by
     fitName so the hero copy stands on clear canvas; while it travels the mist climbs and the figure thins out
     behind the name and the hero copy it stays on at a share of its strength (topHero, fadeHero[2]), so text and
     hologram read as one projection
   - load: the hologram is scanned in bottom-up
   - depth: a slight perspective tilt that follows the pointer (a few degrees, no scaling)
   - it runs for as long as the hologram is on screen (owner: no idle cut-offs); once it is the photo in About it draws
     only when something changes, and it stops when the sections it lives in (opts.watch) are off screen
   Usage: var p = PortraitGL.create({ src, from: el, to: el, watch: [el, ...], dark, colorA, colorB, fade });
          p.onWake = start calling p.render() every frame, until it returns false;
          p.state.progress / reveal / offsetX / offsetY / tiltX / tiltY; p.destroy().
   Returns null when WebGL is unavailable, so the caller keeps the plain <img>. */
(function () {
  'use strict';

  var VERT = [
    'attribute vec2 aPos;',
    'uniform vec4 uRect;',     // x, y, w, h in CSS px (viewport)
    'uniform vec2 uRes;',      // viewport size in CSS px
    'uniform vec2 uTilt;',     // rotation around x / y axes in radians (small)
    'varying vec2 vUv;',
    'void main() {',
    '  vUv = aPos;',
    '  vec2 c = aPos - 0.5;',
    '  vec2 size = uRect.zw;',
    '  float z = c.x * size.x * sin(uTilt.y) + c.y * size.y * sin(uTilt.x);',
    '  float persp = 1600.0 / (1600.0 - z);',
    '  vec2 p = uRect.xy + size * 0.5 + c * size * persp;',
    '  vec2 clip = p / uRes * 2.0 - 1.0;',
    '  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);',
    '}'
  ].join('\n');

  var FRAG = [
    'precision highp float;',
    'uniform sampler2D uTex;',
    'uniform sampler2D uMask;',  // where the real photo shows: painted by the pointer, fades by itself
    'uniform float uTime;',
    'uniform float uReveal;',   // 0..1 bottom-up appearance
    'uniform float uHolo;',     // 1 = hologram at rest, 0 = the photo (the About frame)
    'uniform vec2 uSize;',      // plane size in device px
    'uniform float uCell;',     // dot pitch in device px
    'uniform float uMist;',     // 0 at rest .. 1 mid-travel
    'uniform vec3 uTop;',       // behind the name: from, to, how much is left there
    'uniform vec4 uFade;',      // bottom fade at rest: starts, ends, how much is left behind the hero copy, where that is gone too
    'varying vec2 vUv;',
    'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float noise(vec2 p) {',
    '  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);',
    '}',
    'float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }',
    // how much of the portrait is left at a point: the bottom fades out on a slightly uneven line, and the sides of the
    // lower half are feathered too, because the photo itself is cropped there
    'float mist(vec2 p) {',
    '  float wob = (fbm(p * vec2(3.0, 2.0)) - 0.5) * 0.10;',
    '  float lo = mix(uFade.x, 0.28, uMist), hi = mix(uFade.y, 0.82, uMist);',
    '  float left = uFade.z * (1.0 - uMist), v = 1.0 - (1.0 - left) * smoothstep(lo, hi, p.y + wob * smoothstep(lo - 0.1, lo + 0.1, p.y) * (1.0 - smoothstep(hi - 0.1, hi, p.y)));',
    '  v *= 1.0 - smoothstep(hi, max(uFade.w, hi + 0.02), p.y) * step(0.001, left);',
    '  if (uTop.y > uTop.x) v *= mix(uTop.z, 1.0, smoothstep(uTop.x, uTop.y, p.y));',
    '  float side = smoothstep(0.0, 0.10, min(p.x, 1.0 - p.x));',
    '  return v * mix(1.0, side, smoothstep(0.45, 0.72, p.y));',
    '}',
    'void main() {',
    '  vec2 uv = vUv;',
    '  vec4 photo = texture2D(uTex, uv);',
    '  float keep = mist(uv);',
    // the photo comes through where the pointer passed; its edge breaks up instead of drawing a circle
    '  float m = texture2D(uMask, uv).r;',
    '  vec2 id = floor(uv * uSize / uCell * 2.4);',
    '  float edgeN = (hash(id) - 0.5) * 0.22 + (fbm(uv * 14.0) - 0.5) * 0.30;',
    '  float open = smoothstep(0.18, 0.62, m + edgeN * smoothstep(0.02, 0.25, m) * (1.0 - smoothstep(0.7, 1.0, m)));',
    '  open = max(open, 1.0 - uHolo);',
    '  vec4 c = photo * open;',
    // organic bottom-up reveal, led by a bright line
    '  float edge = (1.0 - uv.y) + (fbm(uv * 5.0 + uTime * 0.2) - 0.5) * 0.30;',
    '  float mm = uReveal >= 0.999 ? 1.0 : 1.0 - smoothstep(uReveal * 1.3 - 0.18, uReveal * 1.3, edge);',
    '  gl_FragColor = c * mm * keep * (1.0 - 0.65 * uMist);',
    '}'
  ].join('\n');

  /* The hologram: dotted contours of the body's outline (built by figure() below). The outline takes exactly the photo's
     own transform; what lies inside is pushed sideways and up by its depth, so the shape reads as a volume while its edge
     never leaves the edge of the photo. Kinds: 0 outline, 1 its soft light, 2 near rings, 3 far rings, 4 scan lines. */
  var PVERT = [
    'attribute vec3 aP;',      // x, y as shares of the picture, z in picture widths (0 on the outline)
    'attribute vec4 aK;',      // kind, a random number, way along its line (picture widths), how deep inside (0 edge .. 1)
    'uniform vec4 uRect, uFade; uniform vec2 uRes, uTilt, uTurn; uniform vec3 uTop; uniform sampler2D uMask;',
    'uniform float uTime, uReveal, uHolo, uMist, uDot, uDark; uniform vec3 uA, uB, uC;',
    'varying vec4 vC; varying float vSoft;',
    'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'void main() {',
    '  float kind = aK.x, seed = aK.y, way = aK.z, deep = aK.w;',
    '  float edge = 1.0 - step(0.5, kind), halo = step(0.5, kind) * (1.0 - step(1.5, kind)), scan = step(3.5, kind), far = step(2.5, kind) * (1.0 - scan), ring = 1.0 - edge - halo - scan - far;',
    '  vec2 size = uRect.zw, c = aP.xy - 0.5;',
    '  float z = c.x * size.x * sin(uTilt.y) + c.y * size.y * sin(uTilt.x), persp = 1600.0 / (1600.0 - z);',
    '  vec2 p = uRect.xy + size * 0.5 + c * size * persp + vec2(sin(uTurn.y), -sin(uTurn.x)) * aP.z * size.x * uHolo;',
    '  vec2 clip = p / uRes * 2.0 - 1.0;',
    '  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);',
    // a scan band that climbs, a light that runs along the outline, waves that travel round the rings, a slow twinkle
    '  float dy = (1.0 - aP.y) - (fract(uTime * 0.11) * 1.5 - 0.25);',
    '  float band = exp(-dy * dy * 700.0) + 0.35 * exp(-max(-dy, 0.0) * 9.0) * step(dy, 0.0);',
    '  float run = pow(fract(way * 0.42 - uTime * 0.085), 7.0);',
    '  float wave = 0.5 + 0.5 * sin(way * 15.0 - uTime * 1.1 + deep * 11.0);',
    '  float tw = 0.5 + 0.5 * sin(uTime * (0.8 + 2.0 * seed) + seed * 60.0);',
    '  float live = step(0.34, hash(vec2(floor(aP.y * 90.0), floor(way * 5.0 + uTime * 0.35))));',   // stretches of a scan line drop out
    '  float a = edge * (0.86 + 0.14 * tw);',
    '  a += halo * (uDark > 0.5 ? 0.11 + 0.07 * run : 0.04);',
    '  a += ring * (mix(0.80, 0.40, deep) * (0.42 + 0.58 * wave) + 0.30 * band);',
    '  a += far * (0.30 * (0.4 + 0.6 * wave) + 0.10 * band);',
    '  float lit = uDark > 0.5 ? deep : 1.0 - deep;',   // light dots draw the lit side on dark, ink dots the shaded side on light
    '  a += scan * live * (0.20 + 0.80 * lit * lit + 0.08 * tw + 0.45 * band);',
    // gone where the photo shows, under the hero copy, and before it has been scanned in
    '  float m = texture2D(uMask, clamp(aP.xy, 0.0, 1.0)).r;',
    '  a *= 1.0 - smoothstep(0.16, 0.50, m + (seed - 0.5) * 0.25 * step(0.02, m));',
    '  float lo = mix(uFade.x, 0.28, uMist), hi = mix(uFade.y, 0.82, uMist);',
    '  float left = uFade.z * (1.0 - uMist);',
    '  a *= 1.0 - (1.0 - left) * smoothstep(lo - 0.03, hi - 0.02, aP.y + (seed - 0.5) * 0.07 * (1.0 - edge));',
    '  a *= 1.0 - smoothstep(hi, max(uFade.w, hi + 0.02), aP.y) * step(0.001, left);',
    '  a *= mix(1.0, mix(uTop.z, 1.0, smoothstep(uTop.x, uTop.y, aP.y)), step(uTop.x, uTop.y));',   // quieter behind the name's letters
    '  a *= mix(1.0, smoothstep(0.0, 0.12, min(aP.x, 1.0 - aP.x)), smoothstep(0.36, 0.52, aP.y));',
    '  a *= smoothstep(0.0, 0.12, uReveal * 1.25 - (1.0 - aP.y) - (seed - 0.5) * 0.12) * uHolo * uHolo * (1.0 - 0.5 * uMist);',
    '  float warm = clamp((edge + halo) * run + (ring + scan) * (0.45 * band + step(0.965, seed) * tw), 0.0, 1.0) * (uDark > 0.5 ? 1.0 : 0.8);',
    '  vC = vec4(mix(mix(uA, uC, clamp((ring * deep * 0.45 + far * 0.7) * (uDark > 0.5 ? 1.0 : 1.4) + scan * (1.0 - lit) * 0.7, 0.0, 1.0)), uB, warm), clamp(a, 0.0, 1.0));',
    '  vSoft = halo;',
    '  gl_PointSize = max(1.0, uDot * (edge * (1.12 + 0.75 * run) + halo * 11.0 + ring * mix(0.95, 0.72, deep) + far * 0.62 + scan * (0.56 + 0.42 * lit + 0.30 * band)));',
    '}'
  ].join('\n');
  var PFRAG = [
    'precision mediump float;',
    'varying vec4 vC; varying float vSoft;',
    'void main() {',
    '  float d = length(gl_PointCoord - 0.5), s = max(0.0, 1.0 - 2.0 * d);',
    '  float a = vC.a * mix(1.0 - smoothstep(0.34, 0.5, d), s * s, vSoft);',
    '  gl_FragColor = vec4(vC.rgb * a, a);',
    '}'
  ].join('\n');

  function shader(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function ease(p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }

  /* Every line on which a field crosses a level, as chains of points (marching squares, joined end to end). */
  function lines(f, w, h, level, minLen) {
    var pts = {}, near = {}, add = function (a, b) { (near[a] = near[a] || []).push(b); (near[b] = near[b] || []).push(a); };
    var cross = function (i, j, key, x, y, dx, dy) {
      var a = f[i] - level, b = f[j] - level;
      if (a > 0 === b > 0) return -1;
      var t = a / (a - b); pts[key] = [x + dx * t, y + dy * t]; return key;
    };
    for (var y = 0; y < h - 1; y++) for (var x = 0; x < w - 1; x++) {
      var i = y * w + x, c = [cross(i, i + 1, 2 * i, x, y, 1, 0), cross(i + 1, i + 1 + w, 2 * (i + 1) + 1, x + 1, y, 0, 1),
        cross(i + w, i + w + 1, 2 * (i + w), x, y + 1, 1, 0), cross(i, i + w, 2 * i + 1, x, y, 0, 1)].filter(function (k) { return k >= 0; });
      for (var n = 0; n + 1 < c.length; n += 2) add(c[n], c[n + 1]);
    }
    var used = {}, out = [], walk = function (k) {
      var chain = [], next = k;
      while (next !== undefined) { k = next; used[k] = 1; chain.push(pts[k]); next = near[k].filter(function (q) { return !used[q]; })[0]; }
      if (near[k].length > 1 && chain.length > 2) chain.push(chain[0]);   // closed
      return chain;
    };
    var keys = Object.keys(near), take = function (k) { if (!used[k]) { var c = walk(k); if (c.length * .7 > minLen) out.push(c); } };
    keys.forEach(function (k) { if (near[k].length === 1) take(k); });   // open lines from their ends
    keys.forEach(take);
    return out;
  }

  /* The figure the hologram shows (owner, 2026-12-23): his body's outline and nothing else of him. It reads only the
     alpha channel of the picture; the volume and the light on it come from how far a point lies from the outline, never from the photo.
     Returns points: x, y, z, kind, random number, way along the line, depth inside (scan lines: the light on the volume there). */
  function figure(img, small) {
    var w = 300, h = Math.round(w * img.naturalHeight / img.naturalWidth), n = w * h, i, x, y;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
    var px = g.getImageData(0, 0, w, h).data, a = new Float32Array(n), dist = new Float32Array(n);
    var at = function (X, Y) { return Math.max(0, Math.min(h - 1, Y)) * w + Math.max(0, Math.min(w - 1, X)); };
    for (i = 0; i < n; i++) { a[i] = px[i * 4 + 3] / 255; dist[i] = a[i] > .5 ? 1e4 : 0; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; dist[i] = Math.min(dist[i], dist[at(x - 1, y)] + 1, dist[at(x, y - 1)] + 1, dist[at(x - 1, y - 1)] + 1.41, dist[at(x + 1, y - 1)] + 1.41); }
    for (y = h - 1; y >= 0; y--) for (x = w - 1; x >= 0; x--) { i = y * w + x; dist[i] = Math.min(dist[i], dist[at(x + 1, y)] + 1, dist[at(x, y + 1)] + 1, dist[at(x + 1, y + 1)] + 1.41, dist[at(x - 1, y + 1)] + 1.41); }
    // the rings follow a smoothed distance, so they flow instead of creasing
    var blur = function (f, r) {
      var pass = function (src, dx, dy) { var o = new Float32Array(n); for (var Y = 0; Y < h; Y++) for (var X = 0; X < w; X++) { var s = 0; for (var k = -r; k <= r; k++) s += src[at(X + dx * k, Y + dy * k)]; o[Y * w + X] = s / (2 * r + 1); } return o; };
      return pass(pass(f, 1, 0), 0, 1);
    };
    var soft = blur(blur(dist, 4), 4), R = w * .27, Z = .25;
    var dome = function (d) { var q = 1 - Math.min(1, d / R); return (1 - q * q) * Z; };
    var val = function (f, X, Y) { var x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0; return (f[at(x0, y0)] * (1 - fx) + f[at(x0 + 1, y0)] * fx) * (1 - fy) + (f[at(x0, y0 + 1)] * (1 - fx) + f[at(x0 + 1, y0 + 1)] * fx) * fy; };
    var rnd = function (p, r) { var v = Math.sin(p * 127.1 + r * 311.7) * 43758.5453; return v - Math.floor(v); };
    var kinds = [[], [], [], [], []];
    var put = function (kind, X, Y, z, way, deep) { kinds[kind].push((X + .5) / w, (Y + .5) / h, z, kind, rnd(X, Y), way, deep); };
    // points at an even pitch along a chain
    var along = function (chain, pitch, fn) {
      var left = 0, way = 0;
      for (var k = 1; k < chain.length; k++) {
        var p = chain[k - 1], q = chain[k], len = Math.hypot(q[0] - p[0], q[1] - p[1]);
        while (left <= len) { var t = len ? left / len : 0; fn(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, (way + left) / w); left += pitch; }
        left -= len; way += len;
      }
    };
    lines(a, w, h, .5, w * .2).forEach(function (chain) {
      var k = 0;
      along(chain, w * (small ? .0105 : .0078), function (X, Y, way) { put(0, X, Y, 0, way, 0); if (k++ % 3 === 0) put(1, X, Y, 0, way, 0); });
    });
    [.030, .066, .110, .160, .215].forEach(function (share, o) {
      var level = share * w, z = dome(level), deep = (o + 1) / 5;
      lines(soft, w, h, level, w * .25).forEach(function (chain) {
        along(chain, w * (.0105 + o * .0016) * (small ? 1.25 : 1), function (X, Y, way) { put(2, X, Y, z, way, deep); });
        if (o % 2 === 0) along(chain, w * .018, function (X, Y, way) { put(3, X, Y, -z * .7, way, deep); });
      });
    });
    // scan lines: they arch over the volume, because the figure is seen from slightly above
    var rows = small ? 46 : 64;
    for (var r = 0; r < rows; r++) {
      y = (r + .5) / rows * (h - 1);
      for (x = (r % 2) * w * .006; x < w; x += w * (small ? .015 : .012)) {
        var d = val(soft, x, y);
        if (val(a, x, y) < .5 || d < w * .022) continue;
        var e = 3, nx = -(dome(val(soft, x + e, y)) - dome(val(soft, x - e, y))) * w / (2 * e), ny = -(dome(val(soft, x, y + e)) - dome(val(soft, x, y - e))) * w / (2 * e), m = Math.sqrt(nx * nx + ny * ny + 1);
        put(4, x, y, dome(d), x / w + r * 3.7, Math.max(0, Math.min(1, (nx * .62 - ny * .50 + .42) / m)));
      }
    }
    return new Float32Array(kinds[1].concat(kinds[3], kinds[4], kinds[2], kinds[0]));   // back to front
  }

  function create(opts) {
    var canvas = document.createElement('canvas');
    canvas.className = 'portrait-gl';
    canvas.setAttribute('aria-hidden', 'true');
    var gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: true, alpha: true });
    if (!gl) return null;

    var prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) { if (window.console) console.warn('PortraitGL:', e.message); return null; }
    var dots;
    try {
      dots = gl.createProgram();
      gl.attachShader(dots, shader(gl, gl.VERTEX_SHADER, PVERT));
      gl.attachShader(dots, shader(gl, gl.FRAGMENT_SHADER, PFRAG));
      gl.linkProgram(dots);
      if (!gl.getProgramParameter(dots, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(dots));
    } catch (e) { if (window.console) console.warn('PortraitGL:', e.message); return null; }
    var small = window.innerWidth < 700;
    var cloud = gl.createBuffer(), count = 0, dA = {}, dU = {};
    ['aP', 'aK'].forEach(function (k) { dA[k] = gl.getAttribLocation(dots, k); });
    ['uRect', 'uRes', 'uTilt', 'uTurn', 'uFade', 'uTop', 'uMask', 'uTime', 'uReveal', 'uHolo', 'uMist', 'uDot', 'uDark', 'uA', 'uB', 'uC'].forEach(function (k) { dU[k] = gl.getUniformLocation(dots, k); });
    gl.useProgram(prog);

    // Subdivided plane so the perspective tilt stays smooth.
    var SEG = 16, verts = [], idx = [];
    for (var y = 0; y <= SEG; y++) for (var x = 0; x <= SEG; x++) verts.push(x / SEG, y / SEG);
    for (y = 0; y < SEG; y++) for (x = 0; x < SEG; x++) {
      var a = y * (SEG + 1) + x, b = a + 1, c = a + SEG + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
    var plane = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, plane);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    var U = {};
    ['uRect', 'uRes', 'uTilt', 'uTex', 'uMask', 'uTime', 'uReveal', 'uHolo', 'uSize', 'uCell', 'uMist', 'uFade', 'uTop']
      .forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    var rgb = function (hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; }); };
    var colA = rgb(opts.colorA || '#00AA83'), colB = rgb(opts.colorB || '#FCD26C'), colC = rgb(opts.colorC || '#0E5A44');
    var tex = gl.createTexture(), ready = false;
    var api = {
      canvas: canvas,
      state: {},
      fadeHero: [0.54, 0.96, 0, 1],    // [starts, ends, share left behind the copy, end of that]
                                 // bottom fade in the hero (fitName moves it so the copy stands on clear canvas)
      fadeRest: [opts.fade || 0.54, 0.96, 0, 1],
      topHero: null,             // [from, to] of the part that stands behind the name (fitName)
      onWake: null,
      onReady: null,
      onError: null
    };
    // awake: render() is being called every frame; seen: one of the watched sections is on screen; blank: the canvas
    // is already clear; drawn: the values of the last frame drawn (null = draw the next one whatever they are)
    var awake = false, seen = true, blank = true, quiet = 0, drawn = null, QUIET = 8;
    function wake() {
      quiet = 0;
      if (awake || !ready || !seen) return;
      awake = true;
      if (api.onWake) api.onWake();
    }
    function redraw() { drawn = null; wake(); }
    // every tween writes here, so a value that changes wakes the renderer by itself
    var vals = { progress: 0, reveal: 0, offsetX: 0, offsetY: 0, tiltX: 0, tiltY: 0 };
    Object.keys(vals).forEach(function (k) {
      Object.defineProperty(api.state, k, {
        enumerable: true,
        get: function () { return vals[k]; },
        set: function (v) { if (v !== vals[k]) { vals[k] = v; wake(); } }
      });
    });

    var img = new Image();
    img.decoding = 'async';
    // a photo uploaded from the admin dashboard lives on Supabase Storage: ask for it with CORS so WebGL may use it
    if (/^https?:/.test(opts.src) && opts.src.indexOf(location.origin) !== 0) img.crossOrigin = 'anonymous';
    img.onload = build;
    function build() {
      var pts;
      try { pts = figure(img, small); } catch (e) { if (api.onError) api.onError(); return; }   // a picture the browser will not let us read
      gl.bindBuffer(gl.ARRAY_BUFFER, cloud);
      gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
      count = pts.length / 7;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true;
      if (api.onReady) api.onReady();
      wake();
    }
    img.onerror = function () { if (api.onError) api.onError(); };
    img.src = opts.src;

    /* What the pointer uncovered: a small grid of "how much photo is left" (1 = fully uncovered), drawn into a texture.
       Each pass of the pointer sets a soft disc to 1; everything drains back to 0 in LIFE seconds (the last of the photo is out of sight at a little over half of that), so one pass shows a
       trail, scribbling over the whole figure adds up to the whole photo, and stillness brings the hologram back. */
    var MW = 72, MH = 105, LIFE = 2.7, cells = new Float32Array(MW * MH), bytes = new Uint8Array(MW * MH), live = false;
    var maskTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, maskTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
      .forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, MW, MH, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes);
    var lastRect = null, last = null, lastT = 0, ripples = [];
    // a soft disc at u, v; r is a share of the figure's height
    function stamp(u, v, r, peak) {
      var asp = lastRect.w / lastRect.h, rx = r / asp;
      var x0 = Math.max(0, Math.floor((u - rx) * MW)), x1 = Math.min(MW - 1, Math.ceil((u + rx) * MW));
      var y0 = Math.max(0, Math.floor((v - r) * MH)), y1 = Math.min(MH - 1, Math.ceil((v + r) * MH));
      for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
        var dx = ((x + .5) / MW - u) / rx, dy = ((y + .5) / MH - v) / r, d = Math.sqrt(dx * dx + dy * dy);
        if (d >= 1) continue;
        var k = peak * (1 - smooth(.45, 1, d)), i = y * MW + x;
        if (k > cells[i]) cells[i] = k;
      }
      live = true;
    }
    function drain(dt) {
      if (!live) return;
      var any = false, step = dt / LIFE;
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        if (c > 0) { c = c > step ? c - step : 0; cells[i] = c; if (c > 0) any = true; }
        bytes[i] = c * 255;
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, maskTex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MW, MH, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes);
      live = any;
    }
    var BRUSH = .115;
    function feed(cx, cy, fresh) {
      if (!lastRect || !seen || vals.progress > .6) { last = null; return; }
      var u = (cx - lastRect.x) / lastRect.w, v = (cy - lastRect.y) / lastRect.h, now = performance.now();
      if (fresh || !last || now - lastT > 160) last = [u, v];
      lastT = now;
      // fill the path between two events, so a fast sweep leaves a continuous stroke
      var asp = lastRect.w / lastRect.h, dist = Math.hypot((u - last[0]) * asp, v - last[1]), n = Math.min(40, Math.ceil(dist / (BRUSH * .35)) || 1);
      for (var i = 1; i <= n; i++) {
        var uu = last[0] + (u - last[0]) * i / n, vv = last[1] + (v - last[1]) * i / n;
        if (uu > -.2 && uu < 1.2 && vv > -.15 && vv < 1.15) stamp(uu, vv, BRUSH, 1);
      }
      last = [u, v];
      wake();
    }
    function onPointer(e) { if (e.pointerType !== 'touch') feed(e.clientX, e.clientY); }
    // fingers: a drag uncovers along its path (the page still scrolls: these listeners never block it), a tap sends a ripple
    function onTouch(e) { var t = e.touches && e.touches[0]; if (t) feed(t.clientX, t.clientY, e.type === 'touchstart'); }
    var tap = null;
    function onTapStart(e) { var t = e.touches && e.touches[0]; tap = t ? [t.clientX, t.clientY, performance.now()] : null; onTouch(e); }
    function onTapEnd(e) {
      var t = e.changedTouches && e.changedTouches[0];
      if (tap && t && lastRect && performance.now() - tap[2] < 350 && Math.hypot(t.clientX - tap[0], t.clientY - tap[1]) < 12) {
        var u = (t.clientX - lastRect.x) / lastRect.w, v = (t.clientY - lastRect.y) / lastRect.h;
        if (u > 0 && u < 1 && v > 0 && v < 1) { ripples.push([u, v, performance.now()]); wake(); }
      }
      tap = null;
    }
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchstart', onTapStart, { passive: true });
    window.addEventListener('touchend', onTapEnd, { passive: true });

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      var w = window.innerWidth, h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      gl.viewport(0, 0, canvas.width, canvas.height);
      redraw();   // a resized canvas is an empty one
    }
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', wake, { passive: true });
    document.addEventListener('visibilitychange', redraw);
    var io = null, ro = null;
    if (opts.watch && 'IntersectionObserver' in window) {
      var inside = opts.watch.map(function () { return true; });
      io = new IntersectionObserver(function (en) {
        en.forEach(function (x) { inside[opts.watch.indexOf(x.target)] = x.isIntersecting; });
        var was = seen;
        seen = inside.some(Boolean);
        if (seen !== was) { if (seen) redraw(); else render(); }   // leaving: clear once, then sleep
      });
      opts.watch.forEach(function (el) { io.observe(el); });
    }
    // the slots can change size without a window resize (fonts arriving, the name being fitted)
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(wake);
      ro.observe(opts.from); ro.observe(opts.to);
    }

    var t0 = performance.now();
    var prevT = t0;
    function wipe() {
      if (blank) return;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      blank = true;
    }
    // Draws a frame if anything changed since the last one. Returns false once there is nothing left to do: stop
    // calling it until onWake.
    function render() {
      if (!ready) return false;
      if (!seen) { wipe(); drawn = null; awake = false; return false; }
      var s = vals, W = window.innerWidth, H = window.innerHeight;
      var A = opts.from.getBoundingClientRect(), B = opts.to.getBoundingClientRect();
      var pr = Math.max(0, Math.min(1, s.progress)), e = ease(pr);
      var r = { x: lerp(A.left, B.left, e) + s.offsetX, y: lerp(A.top, B.top, e) + s.offsetY, w: lerp(A.width, B.width, e), h: lerp(A.height, B.height, e) };
      lastRect = r;
      var clock = performance.now(), dt = Math.min(.1, (clock - prevT) / 1000);
      prevT = clock;
      ripples = ripples.filter(function (q) {
        var k = (clock - q[2]) / 620;
        stamp(q[0], q[1], .08 + .34 * (1 - Math.pow(1 - Math.min(1, k), 3)), 1);
        return k < 1;
      });
      drain(dt);
      // the hologram gathers into the real photo as it lands in the About frame, and there the picture can rest
      var holo = 1 - smooth(.5, .98, pr), moving = holo > 0 || live;
      var now = [r.x, r.y, r.w, r.h, pr, s.reveal, s.tiltX, s.tiltY];
      var same = !!drawn && !moving && now.every(function (v, k) { return v === drawn[k]; });
      drawn = now;
      if (same) {
        if (++quiet > QUIET) awake = false;
        return awake;
      }
      quiet = 0;
      if (r.y > H || r.y + r.h < 0 || r.w < 2) { wipe(); return true; }
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      blank = false;
      var travel = Math.sin(Math.PI * pr), fh = api.fadeHero, fr = api.fadeRest;
      var th = api.topHero, top = th && pr < .35 ? [th[0], th[1], lerp(opts.dark ? .46 : .30, 1, smooth(0, .35, pr))] : [1, 0, 1];
      var secs = ((clock - t0) / 1000) % 3600, f0 = lerp(fh[0], fr[0], e), f1 = lerp(fh[1], fr[1], e), f2 = lerp(fh[2] || 0, 0, smooth(0, .4, pr)), f3 = lerp(fh[3] || 1, 1, e);
      if (holo > .01 && count) {   // the outline moves with the photo; the volume inside sways and leans to the pointer
        gl.useProgram(dots);
        gl.bindBuffer(gl.ARRAY_BUFFER, cloud);
        gl.enableVertexAttribArray(dA.aP); gl.vertexAttribPointer(dA.aP, 3, gl.FLOAT, false, 28, 0);
        gl.enableVertexAttribArray(dA.aK); gl.vertexAttribPointer(dA.aK, 4, gl.FLOAT, false, 28, 12);
        gl.uniform4f(dU.uRect, r.x, r.y, r.w, r.h);
        gl.uniform2f(dU.uRes, W, H);
        gl.uniform2f(dU.uTilt, s.tiltX, s.tiltY);
        gl.uniform2f(dU.uTurn, .30 + .04 * Math.sin(secs * .37) - s.tiltX, .16 * Math.sin(secs * .46) - s.tiltY * 1.6);
        gl.uniform3f(dU.uTop, top[0], top[1], top[2]);
        gl.uniform4f(dU.uFade, f0, f1, f2, f3);
        gl.uniform1f(dU.uTime, secs); gl.uniform1f(dU.uReveal, s.reveal); gl.uniform1f(dU.uHolo, holo); gl.uniform1f(dU.uMist, smooth(0, 1, travel));
        gl.uniform1f(dU.uDot, Math.max(1.75, r.w * .0064) * dpr); gl.uniform1f(dU.uDark, opts.dark ? 1 : 0);
        gl.uniform3f(dU.uA, colA[0], colA[1], colA[2]); gl.uniform3f(dU.uB, colB[0], colB[1], colB[2]); gl.uniform3f(dU.uC, colC[0], colC[1], colC[2]);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, maskTex); gl.uniform1i(dU.uMask, 1);
        gl.drawArrays(gl.POINTS, 0, count);
        [dA.aP, dA.aK].forEach(function (k) { gl.disableVertexAttribArray(k); });
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, plane);
        gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      }
      gl.uniform4f(U.uRect, r.x, r.y, r.w, r.h);
      gl.uniform2f(U.uRes, W, H);
      gl.uniform2f(U.uTilt, s.tiltX, s.tiltY);
      gl.uniform1f(U.uTime, secs);
      gl.uniform1f(U.uReveal, s.reveal);
      gl.uniform1f(U.uHolo, holo);
      gl.uniform1f(U.uMist, smooth(0, 1, travel));
      gl.uniform4f(U.uFade, f0, f1, f2, f3);
      gl.uniform3f(U.uTop, top[0], top[1], top[2]);
      gl.uniform2f(U.uSize, r.w * dpr, r.h * dpr);
      gl.uniform1f(U.uCell, Math.max(3.3, r.w / 118) * dpr);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, maskTex);
      gl.uniform1i(U.uMask, 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(U.uTex, 0);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      return true;
    }
    api.render = render;

    api.destroy = function () {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchstart', onTapStart);
      window.removeEventListener('touchend', onTapEnd);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', wake);
      document.removeEventListener('visibilitychange', redraw);
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      ready = false;
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
    return api;
  }

  window.PortraitGL = { create: create };
})();
