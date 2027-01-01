/* The rig's robot in real 3D (owner, 2026-12-24). A small WebGL renderer of its own, no library: the whole character is a few
   kilobytes and stands on every page, so Three.js (about 700 KB) stays on the rig page only.
   Two meshes make everything: a rounded box and a rounded cylinder. Their half-sizes and corner radius are uniforms, so one
   part can turn into another without new geometry: that is the morph into the PC case, whose sizes, camera and turn are the
   ones in rig-3d.js (change them together).
   World units: the robot is about 5.3 tall and stands on y = GROUND; its drawing box (120 x 140 in buddy.js) is 4.8 x 5.6.
   Usage: var b = Bot3D.create(canvas) or null; b.draw(pose, view); Bot3D.pose() = a neutral pose;
          Bot3D.corner(w, h, sky) = the view of its corner canvas (sky = the canvas reaches SKY higher, for the parachute); Bot3D.flight(box, rel, t, W, H) = the view during the morph. */
(function () {
  'use strict';
  var GROUND = -2.68, CASE_TURN = .2;
  var RIG_CAM = [7.6, 2.2, 5.4], RIG_AT = [0, .15, -.2];

  /* ---------- matrices (column-major) ---------- */
  function I() { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  function mul(a, b) {
    var o = new Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  }
  function T(x, y, z) { var m = I(); m[12] = x; m[13] = y; m[14] = z; return m; }
  function RX(a) { var m = I(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; }
  function RY(a) { var m = I(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; }
  function RZ(a) { var m = I(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; }
  function SC(x, y, z) { var m = I(); m[0] = x; m[5] = y; m[10] = z; return m; }
  function chain() { var m = arguments[0]; for (var i = 1; i < arguments.length; i++) m = mul(m, arguments[i]); return m; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function len(a) { return Math.hypot(a[0], a[1], a[2]); }
  function norm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function look(eye, at) {
    var z = norm(sub(eye, at)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * eye[0] + x[1] * eye[1] + x[2] * eye[2]), -(y[0] * eye[0] + y[1] * eye[1] + y[2] * eye[2]), -(z[0] * eye[0] + z[1] * eye[1] + z[2] * eye[2]), 1];
  }
  function persp(tanHalf, aspect) { var n = 1, f = 60, k = 1 / tanHalf; return [k / aspect, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; }
  // rotation part of a matrix as a quaternion, and back
  function quat(m) {
    var t = m[0] + m[5] + m[10], s, q;
    if (t > 0) { s = Math.sqrt(t + 1) * 2; q = [(m[6] - m[9]) / s, (m[8] - m[2]) / s, (m[1] - m[4]) / s, s / 4]; }
    else if (m[0] > m[5] && m[0] > m[10]) { s = Math.sqrt(1 + m[0] - m[5] - m[10]) * 2; q = [s / 4, (m[1] + m[4]) / s, (m[8] + m[2]) / s, (m[6] - m[9]) / s]; }
    else if (m[5] > m[10]) { s = Math.sqrt(1 + m[5] - m[0] - m[10]) * 2; q = [(m[1] + m[4]) / s, s / 4, (m[6] + m[9]) / s, (m[8] - m[2]) / s]; }
    else { s = Math.sqrt(1 + m[10] - m[0] - m[5]) * 2; q = [(m[8] + m[2]) / s, (m[6] + m[9]) / s, s / 4, (m[1] - m[4]) / s]; }
    return q;
  }
  function blend(a, b, t) {   // position, turn and scale between two matrices
    var sa = [0, 4, 8].map(function (i) { return Math.hypot(a[i], a[i + 1], a[i + 2]) || 1; }), ra = a.slice();
    [0, 4, 8].forEach(function (i, k) { ra[i] /= sa[k]; ra[i + 1] /= sa[k]; ra[i + 2] /= sa[k]; });
    var p = quat(ra), q = quat(b), d = p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3], sg = d < 0 ? -1 : 1;
    var x = lerp(p[0], q[0] * sg, t), y = lerp(p[1], q[1] * sg, t), z = lerp(p[2], q[2] * sg, t), w = lerp(p[3], q[3] * sg, t), l = Math.hypot(x, y, z, w) || 1;
    x /= l; y /= l; z /= l; w /= l;
    var s = sa.map(function (v) { return lerp(v, 1, t); });
    return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0,
      2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, lerp(a[12], b[12], t), lerp(a[13], b[13], t), lerp(a[14], b[14], t), 1];
  }

  /* ---------- the two meshes: aS = which way a corner lies, aN = the normal on its rounding ---------- */
  function boxMesh() {
    var N = 5, v = [], ix = [], ax = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], steps = [], i, j;
    for (i = 0; i <= N; i++) steps.push([-1 + i / N, -1]);
    for (i = 0; i <= N; i++) steps.push([i / N, 1]);
    ax.forEach(function (a) { [1, -1].forEach(function (s) {
      var base = v.length / 6, M = steps.length;
      for (i = 0; i < M; i++) for (j = 0; j < M; j++) {
        var n = [0, 0, 0], c = [0, 0, 0];
        n[a[0]] = s; n[a[1]] = Math.tan(steps[i][0] * Math.PI / 4); n[a[2]] = Math.tan(steps[j][0] * Math.PI / 4); n = norm(n);
        c[a[0]] = s; c[a[1]] = steps[i][1]; c[a[2]] = steps[j][1];
        v.push(c[0], c[1], c[2], n[0], n[1], n[2]);
      }
      for (i = 0; i < M - 1; i++) for (j = 0; j < M - 1; j++) { var p = base + i * M + j, q = p + M; if (s > 0) ix.push(p, q, p + 1, p + 1, q, q + 1); else ix.push(p, p + 1, q, p + 1, q + 1, q); }
    }); });
    return { v: v, i: ix };
  }
  function cylMesh() {   // axis z
    var M = 32, P = [], v = [], ix = [], k, i;
    P.push([0, 0, 1, 1]);                                                               // cap centre
    for (k = 0; k <= 5; k++) P.push([1, Math.sin(k / 5 * Math.PI / 2), Math.cos(k / 5 * Math.PI / 2), 1]);
    for (k = 5; k >= 0; k--) P.push([1, Math.sin(k / 5 * Math.PI / 2), -Math.cos(k / 5 * Math.PI / 2), -1]);
    P.push([0, 0, -1, -1]);
    for (i = 0; i <= M; i++) { var a = i / M * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); P.forEach(function (p) { v.push(c * p[0], s * p[0], p[3], c * p[1], s * p[1], p[2]); }); }
    var L = P.length;
    for (i = 0; i < M; i++) for (k = 0; k < L - 1; k++) { var q = i * L + k; ix.push(q, q + 1, q + L, q + 1, q + L + 1, q + L); }
    return { v: v, i: ix };
  }

  /* one of the parachute's eight cloths: a slice of a dome of radius 1, round between its seams, its lower edge hanging */
  function goreMesh() {
    var A = 6, B = 9, v = [], ix = [], i, j;
    for (i = 0; i <= A; i++) for (j = 0; j <= B; j++) {
      var u = i / A, a = (u - .5) * Math.PI / 4, puff = Math.sin(Math.PI * u), b = j / B * 1.5, q = j / B, rad = Math.sin(b) * (1 + .07 * puff * q), na = a + (u - .5) * .75 * q;
      v.push(Math.sin(a) * rad, Math.cos(b) - .13 * puff * Math.pow(q, 6), Math.cos(a) * rad);
      var n = norm([Math.sin(na) * Math.sin(b), Math.cos(b) + .12, Math.cos(na) * Math.sin(b)]); v.push(n[0], n[1], n[2]);
    }
    for (i = 0; i < A; i++) for (j = 0; j < B; j++) { var p = i * (B + 1) + j, k = p + B + 1; ix.push(p, p + 1, k, k, p + 1, k + 1); }
    return { v: v, i: ix };
  }

  /* ---------- colours ---------- */
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  var SHELL = hex('#0B8468'), DEEP = hex('#0E5A44'), DARK = hex('#0C1210'), JOINT = hex('#1B2A25'), GOLD = hex('#FCD26C'), LIGHT = hex('#3FD9B0'), SNOW = hex('#F3F8F6'), LINE = hex('#8FA79D');
  // the case on the dark and on the light rig page (bindRig in app.js)
  var CASE = [
    { shell: hex('#1A2420'), inner: hex('#26322D'), board: hex('#0F1714'), part: hex('#3A4742'), metal: hex('#566660'), accent: hex('#3FD9B0') },
    { shell: hex('#DAD7CD'), inner: hex('#CBC7BA'), board: hex('#1C2320'), part: hex('#565C57'), metal: hex('#8E928A'), accent: hex('#00AA83') }
  ];
  Object.keys(CASE[1]).forEach(function (k) { if (k !== 'accent') CASE[1][k] = CASE[1][k].map(function (v) { return v * .86; }); });   // this light is stronger than the rig page's
  // what each part of the robot becomes: centre, half-size, colour, light of its own
  var BECOMES = {
    head: [[-1.05, 0, 0], [.04, 2.3, 2.2], 'shell'], cap: [[0, 2.3, 0], [1.05, .04, 2.2], 'shell'], body: [[.05, -1.75, 0], [.95, .475, 2.1], 'inner'], pack: [[0, 0, -2.2], [1.05, 2.3, .04], 'shell'],
    visor: [[-.93, .5, -.55], [.03, 1.55, 1.25], 'board'], neck: [[0, -2.3, 0], [1.05, .04, 2.2], 'shell'], chest: [[0, 0, 2.2], [1.05, 2.3, .04], 'shell'],
    earL: [[1.05, 0, 2.2], [.03, 2.3, .03], 'metal'], earR: [[1.05, 0, -2.2], [.03, 2.3, .03], 'metal'], mast: [[1.05, 2.3, 0], [.03, .03, 2.2], 'metal'], tip: [[1.05, -2.3, 0], [.03, .03, 2.2], 'metal'],
    fan: [[-.28, 1.25, -.6], [.475, .6, .32], 'part'], eyeL: [[-.53, 1.2, .285], [.04, .65, .19], 'accent', 1], eyeR: [[.54, -.42, -.3], [.03, .25, 1.3], 'accent', 1],
    armL: [[-.71, 1.2, .285], [.16, .65, .19], 'board'], armR: [[-.15, -.42, -.35], [.675, .31, 1.52], 'board'], foreL: [[-.8, .32, -.6], [.05, .1, .42], 'metal'], foreR: [[-.15, -.08, -.35], [.68, .05, 1.53], 'metal'],
    thighL: [[-.88, 1.75, -1.6], [.05, .25, .17], 'metal'], thighR: [[-.88, -.8, -.4], [.05, .17, .6], 'metal'], shinL: [[-.88, -.05, -.3], [.04, .03, .85], 'accent', 1], shinR: [[-.85, 1.25, -.6], [.04, .25, .25], 'metal'],
    footL: [[0, 1.6, 2.05], [.5, .5, .06], 'accent', 1], footR: [[0, .35, 2.05], [.5, .5, .06], 'accent', 1], hub: [[0, -.9, 2.05], [.5, .5, .06], 'accent', 1]
  };

  function pose() {
    return { yaw: 0, pitch: 0, roll: 0, bob: 0, air: 0, crouch: 0, headYaw: 0, headPitch: 0, headRoll: 0, blink: 0, fan: 0, happy: 0,
      armL: [.05, .16, .22], armR: [.05, .16, .22],              // swing forward, lift to the side, elbow
      footL: [0, 0, 0, 0], footR: [0, 0, 0, 0],                  // forward, up, toe pitch, out to the side
      tilt: 0, hang: 0,                                          // leaning over in the plane of the screen: about its feet, or (hang 1) about its head
      scream: 0, daze: 0, chute: 0, sway: 0,                     // open mouth and wide eyes; crossed eyes; the parachute out of its pack
      cap: 0, ball: 0, t: 0, light: 0, shadow: 1 };
  }

  /* ---------- the character: a list of parts for a pose ---------- */
  function parts(p) {
    // leaning over: whichever corner of it is lowest rests on the ground, and the feet slip the other way, so it lies where it stood
    var out = [], sn = Math.sin(Math.abs(p.tilt)), cs0 = Math.cos(p.tilt), low = Math.max(0, .85 * sn, 1.35 * sn - 1.5 * cs0, 1.72 * sn - 3.15 * cs0) * (1 - p.hang), piv = 4.4 * p.hang;
    var root = chain(T(Math.sin(p.tilt) * 1.5 * (1 - p.hang), GROUND + p.air + low + piv, 0), RZ(p.tilt), T(0, -piv, 0), RY(p.yaw)), hip = 1.2 - p.crouch * .52 + p.bob;
    function put(key, cyl, m, h, r, c, gloss, glow) { out.push({ key: key, cyl: cyl, m: m, h: h, r: r, c: c, g: gloss, e: glow || 0 }); }
    function limb(key, frame, a, b, rad, c) {   // a capsule between two points of a frame's y-z plane
      var dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dy, dz);
      put(key, 0, chain(frame, T((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), RX(Math.atan2(dz, dy))), [rad, l / 2 + rad, rad], rad * .98, c, .25);
    }
    // legs: the foot is where the step put it, the knee follows
    [['L', -1, p.footL], ['R', 1, p.footR]].forEach(function (s) {
      var f = s[2], x = s[1] * .46, H = [x, hip, 0], A = [x + s[1] * f[3], .31 + f[1], f[0]], U = .5, W = .5;
      var dy = A[1] - H[1], dz = A[2] - H[2], d = Math.min(.985, Math.hypot(dy, dz)), dir = Math.atan2(dz, -dy);
      A = [A[0], H[1] - Math.cos(dir) * d, H[2] + Math.sin(dir) * d];
      var k = Math.acos(Math.max(-1, Math.min(1, (U * U + d * d - W * W) / (2 * U * d)))), a = dir + k, K = [(H[0] + A[0]) / 2, H[1] - Math.cos(a) * U, H[2] + Math.sin(a) * U];
      limb('thigh' + s[0], root, H, K, .2, JOINT); limb('shin' + s[0], root, K, A, .185, DEEP);
      put('foot' + s[0], 0, chain(root, T(A[0], A[1] - .11, A[2]), RX(f[2]), T(0, 0, .13)), [.33, .2, .48], .17, SHELL, .35);
      put('', 0, chain(root, T(A[0], A[1] - .11, A[2]), RX(f[2]), T(0, -.15, .13)), [.34, .055, .49], .05, JOINT, .1);
    });
    // body
    var body = chain(root, T(0, hip, 0), RZ(p.roll), RX(p.pitch));
    put('body', 0, chain(body, T(0, .56, 0)), [1, .74, .74], .42, SHELL, .5);
    put('', 0, chain(body, T(0, .02, 0)), [.72, .2, .56], .18, JOINT, .2);
    put('pack', 0, chain(body, T(0, .66, -.8)), [.62, .52, .26], .16, DEEP, .3);
    put('', 0, chain(body, T(0, .86, -1.05)), [.4, .05, .04], .035, LIGHT, 0, .9);
    put('', 0, chain(body, T(0, .66, -1.05)), [.4, .05, .04], .035, GOLD, 0, .75);
    put('', 0, chain(body, T(0, .46, -1.05)), [.4, .05, .04], .035, LIGHT, 0, .9);
    // chest fan
    put('chest', 1, chain(body, T(0, .58, .7)), [.5, .5, .1], .06, LIGHT, .4, .35);
    put('fan', 1, chain(body, T(0, .58, .74)), [.42, .42, .09], .04, DARK, .5);
    for (var b = 0; b < 4; b++) put('', 0, chain(body, T(0, .58, .845), RZ(p.fan + b * Math.PI / 2), T(.2, .035, 0), RX(.5)), [.17, .075, .018], .017, LIGHT, .3, .3);
    put('hub', 1, chain(body, T(0, .58, .87)), [.09, .09, .05], .04, GOLD, .4, .5);
    // arms
    [['L', -1, p.armL], ['R', 1, p.armR]].forEach(function (s) {
      var a = s[2], sh = chain(body, T(s[1] * 1.07, .86, 0), RZ(s[1] * a[1]), RX(-a[0]));
      put('', 0, sh, [.25, .25, .25], .245, DEEP, .4);
      limb('arm' + s[0], sh, [s[1] * .06, 0, 0], [s[1] * .06, -.5, 0], .165, JOINT);
      var el = chain(sh, T(s[1] * .06, -.52, 0), RX(-a[2]));
      limb('fore' + s[0], el, [0, 0, 0], [0, -.34, 0], .2, DEEP);
      put('', 1, chain(el, T(0, -.47, 0), RX(Math.PI / 2)), [.23, .23, .06], .04, GOLD, .4, .1);
      put('', 0, chain(el, T(0, -.66, 0)), [.215, .2, .215], .195, SHELL, .4);
      put('', 0, chain(el, T(s[1] * -.17, -.62, .1), RZ(s[1] * -.5)), [.075, .15, .08], .07, SHELL, .4);
    });
    // head
    put('neck', 1, chain(body, T(0, 1.34, 0), RX(Math.PI / 2)), [.36, .36, .22], .06, JOINT, .3);
    var head = chain(body, T(0, 1.4, 0), RY(p.headYaw), RX(p.headPitch), RZ(p.headRoll), T(0, 1.02, 0));
    put('head', 0, head, [1.5, 1.0, 1.14], .56, SHELL, .6);
    put('', 0, chain(head, T(0, .02, .94)), [1.24, .78, .26], .25, DEEP, .3);
    put('visor', 0, chain(head, T(0, .02, 1.0)), [1.14, .68, .28], .26, DARK, 1);
    [-1, 1].forEach(function (s) {
      put('ear' + (s < 0 ? 'L' : 'R'), 1, chain(head, T(s * 1.55, -.02, 0), RY(Math.PI / 2)), [.44, .44, .15], .08, DEEP, .4);
      put('', 1, chain(head, T(s * 1.7, -.02, 0), RY(Math.PI / 2)), [.2, .2, .05], .04, GOLD, .4, .35);
      var open = 1 - p.daze, smile = 1 - p.scream;
      if (open > .02) put('eye' + (s < 0 ? 'L' : 'R'), 0, chain(head, T(s * (.46 + .05 * p.scream), .1 + p.happy * .05 + p.scream * .09, 1.265), SC(open * (1 + .12 * p.scream), (1 - .88 * p.blink * (1 - p.scream)) * (1 - p.happy * .45) * (1 + .1 * p.scream) * open, .3)), [.165, .27, .165], .16, GOLD, 0, 1);
      if (p.daze > .02) [-1, 1].forEach(function (d) { put('', 0, chain(head, T(s * .46, .1, 1.27), RZ(d * Math.PI / 4), SC(p.daze, p.daze, .4)), [.24, .05, .05], .045, GOLD, 0, 1); });
      if (smile > .02) put('', 0, chain(head, T(s * .115, -.375 + p.happy * .012, 1.27), RZ(s * (.2 + p.happy * .16) * (1 - 2 * p.daze)), SC(smile, smile, .4)), [.15 + p.happy * .04, .04, .04], .038, GOLD, 0, 1);
    });
    if (p.scream > .02) {
      put('', 0, chain(head, T(0, -.37, 1.265), SC(.55 + .45 * p.scream, p.scream, .3)), [.24, .235, .2], .19, GOLD, 0, 1);
      put('', 0, chain(head, T(0, -.385, 1.31), SC(.55 + .45 * p.scream, p.scream, .2)), [.16, .155, .15], .14, DARK, 0, 1);
    }
    put('mast', 0, chain(head, T(0, 1.12, 0)), [.065, .24, .065], .06, JOINT, .3);
    put('tip', 0, chain(head, T(0, 1.42, 0)), [.17, .17, .17], .168, GOLD, .5, .55);
    if (p.cap > .01) {   // the season's snow on its head
      var cs = SC(1, p.cap, 1);
      put('cap', 0, chain(head, T(0, .9, -.02), cs), [1.36, .24, 1.0], .23, SNOW, .05, .12);
      put('', 0, chain(head, T(-.55, 1.06, .1), cs), [.55, .2, .55], .195, SNOW, .05, .12);
      put('', 0, chain(head, T(.5, 1.08, -.1), cs), [.62, .22, .6], .215, SNOW, .05, .12);
      put('', 0, chain(head, T(-.85, .8, .86), cs), [.24, .2, .16], .15, SNOW, .05, .12);
      put('', 0, chain(head, T(.35, .82, .9), cs), [.34, .15, .15], .145, SNOW, .05, .12);
      put('', 0, chain(head, T(1.05, .74, .7), cs), [.2, .24, .2], .18, SNOW, .05, .12);
    }
    if (p.ball > .01) {   // a handful of snow, held between the hands
      var hl = chain(body, T(0, .86, 0), RX(-(p.armL[0] + p.armR[0]) / 2), T(0, -.52, 0), RX(-(p.armL[2] + p.armR[2]) / 2), T(0, -.74, .16));
      put('', 0, hl, [.42 * p.ball, .36 * p.ball, .38 * p.ball], .34 * p.ball, SNOW, .05, .14);
    }
    if (p.chute > .01) {   // it leaves the pack as a thin bundle, rises, and only then fills with air
      var c = p.chute, rise = clamp(c * 1.7), fill = Math.max(.1, c < .35 ? .1 + c * .3 : .205 + (c - .35) * 1.223), R = 3.35 * fill, hi = 2.25 * (fill < 1 ? lerp(.55, 1, fill) : 2 - fill);
      var dome = chain(root, T(0, lerp(hip + .8, 6.25, rise), lerp(-.9, -.35, rise)), RZ(p.sway), RY(.32)), small = Math.min(1, rise * 1.5);
      for (var n = 0; n < 8; n++) put('', 2, chain(dome, RY(n * Math.PI / 4)), [R, hi * small, R], 0, n % 2 ? SNOW : n % 4 ? SHELL : GOLD, .05, .62);
      for (n = 0; n < 8; n++) {   // the lines: from the seams to its shoulders
        var an = (n + .5) * Math.PI / 4, e = mul(dome, T(Math.sin(an) * R * .995, Math.cos(1.5) * hi, Math.cos(an) * R * .995)), side = Math.sin(an + .32) < 0 ? -1 : 1, st = mul(body, T(side * 1.05, 1.02, -.72));
        cord([e[12], e[13], e[14]], [st[12], st[13], st[14]]);
      }
    }
    function cord(a, b) {
      var d = sub(a, b), l = len(d), y = norm(d), x = norm(cross(y, [0, 0, 1])), z = cross(x, y);
      put('', 0, [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 1], [.028, l / 2, .028], .02, LINE, 0, .6);
    }
    return out;
  }

  var VS = 'attribute vec3 aS, aN; uniform mat4 uM, uVP; uniform vec3 uH; uniform float uR; varying vec3 vN, vP, vL;' +
    'void main() { vec3 p = aS * (uH - uR) + aN * uR; vec4 w = uM * vec4(p, 1.0); vN = mat3(uM[0].xyz, uM[1].xyz, uM[2].xyz) * aN; vP = w.xyz; vL = aS; gl_Position = uVP * w; }';
  var FS = 'precision mediump float; varying vec3 vN, vP, vL; uniform vec3 uC, uEye; uniform float uG, uE, uA, uFlat, uCase;' +
    'void main() {' +
    ' if (uFlat > 0.5) { float d = length(vL.xz); float a = uA * smoothstep(1.0, 0.1, d); gl_FragColor = vec4(uC * a, a); return; }' +
    ' vec3 n = normalize(vN), v = normalize(uEye - vP), l = normalize(vec3(-0.48, 0.80, 0.62)), h = normalize(l + v);' +
    ' float d = max(dot(n, l) * 0.86 + 0.14, 0.0), up = n.y * 0.5 + 0.5, f = pow(1.0 - max(dot(n, v), 0.0), 3.0);' +
    ' float s = pow(max(dot(n, h), 0.0), mix(14.0, 70.0, uG)) * uG;' +
    ' float low = mix(0.70, 1.0, smoothstep(0.0, 1.7, vP.y + 2.68));' +
    ' vec3 c = uC * (mix(vec3(0.34, 0.42, 0.40), vec3(0.66, 0.70, 0.68), up) + vec3(1.02, 0.98, 0.90) * d * 0.74) * mix(low, 1.0, uCase);' +
    ' c += vec3(1.0, 0.97, 0.88) * s * 0.55 + mix(vec3(0.25, 0.85, 0.69), vec3(0.99, 0.82, 0.42), smoothstep(-0.2, 0.9, n.x)) * f * (0.34 + 0.25 * uG) * (1.0 - uE) * (1.0 - uCase);' +
    ' c = mix(c, uC * (0.94 + 0.12 * up), uE); gl_FragColor = vec4(c * uA, uA); }';

  function create(canvas) {
    var gl = null;
    try { gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' }); } catch (e) {}
    if (!gl) return null;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var pr, U = {}, M, api = { lost: false };
    function init() {
      pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(pr, 0, 'aS'); gl.bindAttribLocation(pr, 1, 'aN'); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      ['uM', 'uVP', 'uH', 'uR', 'uC', 'uEye', 'uG', 'uE', 'uA', 'uFlat', 'uCase'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
      M = [boxMesh(), cylMesh(), goreMesh()].map(function (g) {
        var a = gl.createBuffer(), b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, a); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.i), gl.STATIC_DRAW);
        return { a: a, b: b, n: g.i.length };
      });
      gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    try { init(); } catch (e) { if (window.console) console.warn('Bot3D:', e.message); return null; }
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); api.lost = true; });
    canvas.addEventListener('webglcontextrestored', function () { try { init(); api.lost = false; } catch (e) {} });

    // view: { eye, at, tan (half the field of view), vp: [x, y, w, h] in canvas pixels from the top left }
    api.draw = function (p, view) {
      if (api.lost) return;
      var vp = view.vp, cur = -1, u = clamp(p.t), pal = CASE[p.light ? 1 : 0], turn = RY(CASE_TURN);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.viewport(Math.round(vp[0]), Math.round(canvas.height - vp[1] - vp[3]), Math.round(vp[2]), Math.round(vp[3]));
      gl.uniformMatrix4fv(U.uVP, false, new Float32Array(mul(persp(view.tan, vp[2] / vp[3]), look(view.eye, view.at))));
      gl.uniform3fv(U.uEye, view.eye);
      function mesh(k) {
        if (cur === k) return; cur = k;
        gl.bindBuffer(gl.ARRAY_BUFFER, M[k].a); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, M[k].b);
      }
      function one(k, m, h, r, c, g, e, a, flat, cs) {
        mesh(k);
        gl.uniformMatrix4fv(U.uM, false, new Float32Array(m)); gl.uniform3fv(U.uH, h); gl.uniform1f(U.uR, r); gl.uniform3fv(U.uC, c);
        gl.uniform1f(U.uG, g); gl.uniform1f(U.uE, e); gl.uniform1f(U.uA, a); gl.uniform1f(U.uFlat, flat); gl.uniform1f(U.uCase, cs || 0);
        gl.drawElements(gl.TRIANGLES, M[k].n, gl.UNSIGNED_SHORT, 0);
      }
      var sa = p.shadow * (1 - u) * .42 / (1 + p.air * 1.6);
      if (sa > .01) { gl.depthMask(false); one(0, T(-Math.sin(p.tilt) * 1.1, GROUND + .01, 0), [1.5 + p.air * .3 + Math.abs(Math.sin(p.tilt)) * 1.3, .001, 1.05 + p.air * .2], 0, [0, .03, .02], 0, 0, sa, 1); gl.depthMask(true); }
      parts(p).forEach(function (d, i) {
        var to = d.key && BECOMES[d.key];
        if (!u) { one(d.cyl, d.m, d.h, d.r, d.c, d.g, d.e, 1, 0); return; }
        // the parts leave one after the other and all arrive together
        var k = clamp((u - (i % 7) * .035) / (1 - (i % 7) * .035)); k = k * k * (3 - 2 * k);
        if (!to) { var s = clamp(1 - u * 2.6); if (s > .02) one(d.cyl, chain(d.m, SC(s, s, s)), d.h, d.r, d.c, d.g, d.e, 1, 0); return; }
        var h = mix3(d.h, to[1], k), box = !d.cyl || k > .5;
        var m = blend(d.m, chain(turn, T(to[0][0], to[0][1], to[0][2])), k);
        one(box ? 0 : 1, m, h, Math.min(lerp(d.r, .012, k), h[0], h[1], h[2]) * .99, mix3(d.c, pal[to[2]], k), lerp(d.g, .08, k), lerp(d.e, to[3] ? .8 : 0, k), 1, 0, k);
      });
    };
    api.free = function () { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
    return api;
  }

  /* ---------- views ----------
     The robot's box is 4.8 x 5.6 units. In its corner the canvas is WIN times that box, seen a little from above. */
  var WIN = { l: -.62, r: 1.62, t: -.36, b: 1.08 }, TAN = Math.tan(12 * Math.PI / 180), TILT = .16, SKY = .46;
  var midY = 2.8 - (WIN.t + WIN.b) / 2 * 5.6;
  function cornerCam() { var D = (WIN.b - WIN.t) * 5.6 / 2 / TAN; return { eye: [0, midY + Math.sin(TILT) * D, Math.cos(TILT) * D], at: [0, midY, 0], D: D }; }
  // the taller canvas keeps the same camera: its view is opened evenly up and down, and the lower half of that falls outside
  function corner(w, h, sky) {
    var c = cornerCam(), H = WIN.b - WIN.t; if (!sky) return { eye: c.eye, at: c.at, tan: TAN, vp: [0, 0, w, h] };
    var k = (H + 2 * SKY) / H; return { eye: c.eye, at: c.at, tan: TAN * k, vp: [0, 0, w, h * (H + 2 * SKY) / (H + SKY)] };
  }
  // during the morph: box = where the robot's box is now (css px), rel = where the 3D case's view lies against that box
  // when it has landed ({ cx, cy, ppu, tan } in box widths / heights), t = 0 robot .. 1 case
  function flight(box, rel, t, dpr) {
    var c = cornerCam(), u = clamp(t), e = u * u * (3 - 2 * u), R = rel || { cx: .5, cy: (WIN.t + WIN.b) / 2, ppu: 1 / 5.6, tan: TAN };
    var dirA = norm(sub(c.eye, c.at)), rv = sub(RIG_CAM, RIG_AT), dirB = norm(rv), D = lerp(c.D, len(rv), e), dir = norm(mix3(dirA, dirB, e)), at = mix3(c.at, RIG_AT, e);
    var tan = lerp(TAN, R.tan, e), ppu = lerp(1 / 5.6, R.ppu, e) * box.height, grow = 2.6, h = ppu * 2 * D * tan * grow, w = h * 1.5;
    var cx = box.left + lerp(.5, R.cx, e) * box.width, cy = box.top + lerp((WIN.t + WIN.b) / 2, R.cy, e) * box.height;
    return { eye: [at[0] + dir[0] * D, at[1] + dir[1] * D, at[2] + dir[2] * D], at: at, tan: tan * grow, vp: [(cx - w / 2) * dpr, (cy - h / 2) * dpr, w * dpr, h * dpr] };
  }
  // the rig page's 3D view (its rectangle) against the box the robot lands in
  function landing(view, box) {
    var tan = Math.tan((view.width / view.height < .9 ? 40 : 30) * Math.PI / 360);
    return { cx: (view.left + view.width / 2 - box.left) / box.width, cy: (view.top + view.height / 2 - box.top) / box.height, ppu: view.height / (2 * len(sub(RIG_CAM, RIG_AT)) * tan) / box.height, tan: tan };
  }
  window.Bot3D = { create: create, pose: pose, corner: corner, flight: flight, landing: landing, WIN: WIN, SKY: SKY };
})();
