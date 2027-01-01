/* The rig's robot (owner, 2026-12-23): a small companion that replaces "The rig" in the navigation.
   Drawn as one SVG whose parts have two poses, robot and open PC case: pose(svg, t) places every part between them
   (0 = robot, 1 = workstation), which is what the page change to /rig animates.
   It looks at the pointer (or where the page is scrolling), blinks, breathes, turns its chest fan and waves now and
   then; a small bubble says what it is for.
   2026-12-24: on screen it is a real 3D character (bot3d.js) with weight: it turns, walks on planted feet, and after 15
   seconds without a click on it goes down to the snow, kicks it and throws it (a stroll once the season is over). The
   drawing below is what shows without WebGL.
   2027-01-01 (owner): it answers the mouse like a real thing. A quick pass over its chest knocks it over, a pass under its
   feet trips it, and it gets up again; snow thrown at it comes back at the visitor's screen; dragged, it hangs from the
   pointer screaming, and let go high up it falls, opens a parachute and glides down. A slow pointer and a click still
   open the rig. Needs the 3D body; fingers can carry and drop it, the rest is for a mouse.
   Usage: Buddy.svg() -> markup; Buddy.pose(svg, t); var b = Buddy.mount({ onClick }); b.say(text), b.place(slot | null),
          b.show(bool), b.el. */
(function () {
  'use strict';

  var SHELL = '#0B8468', SHADE = '#075643', DARK = '#0C1210', GOLD = '#FCD26C', LIGHT = '#3FD9B0';

  /* Every part is a four-cornered shape with rounded corners. bot: [x, y, w, h, corner radius] on the robot; rig: the four
     corners of the piece of the workstation it becomes, measured from the 3D scene's opening view, so the last frame lies
     exactly over the real thing. c: colour on the robot, on the dark rig, on the light rig. 120 x 140 box. */
  var PARTS = {
    footL: { bot: [40, 120, 15, 9, 4], rig: [[10, 128], [22, 128], [22, 132], [10, 132]], r: 1, c: [SHADE, '#151B19', '#8E8B80'] },
    footR: { bot: [65, 120, 15, 9, 4], rig: [[38, 128], [50, 128], [50, 132], [38, 132]], r: 1, c: [SHADE, '#151B19', '#8E8B80'] },
    neck: { bot: [51, 72, 18, 12, 2], rig: [[20, 60], [48, 60], [48, 80], [20, 80]], r: 1, c: [SHADE, '#151B19', '#8E8B80'] },
    body: { bot: [31, 81, 58, 41, 13], rig: [[0, 10.2], [50.8, 8], [53, 131.7], [7.7, 131.7]], r: .6, c: [SHELL, '#171E1B', '#96938A'] },
    mast: { bot: [58.2, 9, 3.6, 14, 1.8], rig: [[84, 9.6], [88, 9.7], [88, 11], [84, 11]], r: .4, c: [SHADE, '#3A4743', '#C9C5B9'] },
    earL: { bot: [14, 40, 9, 19, 4], rig: [[50.6, 40], [54, 40], [54, 62], [50.6, 62]], r: .4, c: [SHADE, '#3A4743', '#C9C5B9'] },
    earR: { bot: [97, 40, 9, 19, 4], rig: [[113, 40], [117, 40], [116.4, 62], [112.6, 62]], r: .4, c: [SHADE, '#3A4743', '#C9C5B9'] },
    head: { bot: [20, 21, 80, 55, 18], rig: [[50.5, 8.6], [120, 10.5], [115.4, 113.8], [52.9, 131.7]], r: .6, c: [SHELL, '#3A4743', '#C9C5B9'] },
    face: { bot: [28, 29, 64, 39, 12], rig: [[53, 11.4], [117.4, 13], [113, 111.6], [54.8, 127.8]], r: .4, c: [DARK, '#101614', '#CBC6B8'] },
    armR: { bot: [93, 86, 10, 27, 5], rig: [[54.8, 98], [113, 92.6], [112.8, 111.6], [55, 127.6]], r: .4, c: [SHADE, '#24473B', '#A9A395'] },
    armL: { bot: [17, 86, 10, 27, 5], rig: [[54.4, 76.3], [102.8, 65.9], [102.8, 84.9], [54.4, 99.4]], r: .5, c: [SHADE, '#1C2421', '#2B322E'] },
    eyeR: { bot: [69, 41, 9, 15, 4.5], rig: [[63, 82.8], [100.3, 68.9], [100.3, 83], [63, 97.2]], r: .4, c: [GOLD, LIGHT, '#00AA83'] },
    eyeL: { bot: [42, 41, 9, 15, 4.5], rig: [[53, 22.8], [55.8, 22.8], [55.8, 56.3], [53, 56.3]], r: .3, c: [GOLD, LIGHT, '#00AA83'] }
  };
  var FAN = { y: [101.5, 37.8], x: [60, 64], rx: [13, 9], ry: [13, 11.4], c: [DARK, LIGHT, '#00AA83'] };

  function mix(a, b, t) { return a + (b - a) * t; }
  function tint(a, b, t) {
    var h = function (c, i) { return parseInt(c.substr(1 + i * 2, 2), 16); }, u = Math.max(0, Math.min(1, t));
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(mix(h(a, i), h(b, i), u)); }).join(',') + ')';
  }
  function part(k) { return '<path data-p="' + k + '" stroke-linejoin="round"/>'; }
  function svg() {
    var blades = [0, 90, 180, 270].map(function (a) { return '<path d="M0 0C2-3 7-4 9-1.5C6 1 3 2 0 0Z" fill="' + LIGHT + '" transform="rotate(' + a + ')"/>'; }).join('');
    var s = '<svg class="bot__svg" viewBox="0 0 120 140" aria-hidden="true" focusable="false"><g data-g="all">' +
      part('footL') + part('footR') + part('neck') + part('body') +
      '<g data-g="head">' + part('mast') + '<circle data-p="tip" cx="60" cy="8" r="5" fill="' + GOLD + '"/>' + part('earL') + part('earR') + part('head') + part('face') +
        '<path data-p="smile" d="M54 60.5Q60 65 66 60.5" fill="none" stroke="' + GOLD + '" stroke-width="2.4" stroke-linecap="round"/><g data-g="extra"></g></g>' +
      part('armR') + part('armL') +
      '<g data-g="fan"><circle data-p="disc" r="13"/><g data-g="blades">' + blades + '</g><circle data-p="hub" r="2.2" fill="' + GOLD + '"/></g>' +
      '<g data-g="eyes">' + part('eyeR') + part('eyeL') + '</g></g></svg>';
    var d = document.createElement('div');
    d.innerHTML = s;
    pose(d.firstChild, 0);
    return d.innerHTML;
  }
  // t: 0 = robot .. 1 = workstation (a little past either end is fine: that is the overshoot); light: the light theme's rig
  function pose(el, t, light) {
    var q = function (k) { return el.querySelector('[data-p="' + k + '"]'); }, u = Math.max(0, Math.min(1, t)), to = light ? 2 : 1;
    Object.keys(PARTS).forEach(function (k) {
      var p = PARTS[k], b = p.bot, i = b[4], r = Math.max(.2, mix(b[4], p.r, u)), n = q(k), col = tint(p.c[0], p.c[to], t);
      var from = [[b[0] + i, b[1] + i], [b[0] + b[2] - i, b[1] + i], [b[0] + b[2] - i, b[1] + b[3] - i], [b[0] + i, b[1] + b[3] - i]];
      n.setAttribute('d', 'M' + from.map(function (c, j) { return mix(c[0], p.rig[j][0], t).toFixed(2) + ' ' + mix(c[1], p.rig[j][1], t).toFixed(2); }).join('L') + 'Z');
      n.setAttribute('stroke-width', (2 * r).toFixed(2)); n.setAttribute('stroke', col); n.setAttribute('fill', col);
    });
    el.querySelector('[data-g="fan"]').setAttribute('transform', 'translate(' + mix(FAN.x[0], FAN.x[1], t).toFixed(2) + ' ' + mix(FAN.y[0], FAN.y[1], t).toFixed(2) + ') scale(' +
      (mix(FAN.rx[0], FAN.rx[1], t) / 13).toFixed(3) + ' ' + (mix(FAN.ry[0], FAN.ry[1], t) / 13).toFixed(3) + ')');
    q('disc').setAttribute('fill', tint(FAN.c[0], FAN.c[to], t * 1.4 - .4));
    var soft = Math.max(0, 1 - u * 1.6).toFixed(3);
    el.querySelector('[data-g="blades"]').setAttribute('opacity', soft); q('hub').setAttribute('opacity', soft);
    q('smile').setAttribute('opacity', Math.max(0, 1 - u * 4).toFixed(3));
    q('tip').setAttribute('cy', mix(8, 12, u).toFixed(2)); q('tip').setAttribute('cx', mix(60, 86, u).toFixed(2)); q('tip').setAttribute('r', mix(5, 1, u).toFixed(2));
    var x = el.querySelector('[data-g="extra"]');   // the snow cap slides off as the head opens
    x.setAttribute('opacity', Math.max(0, 1 - u * 2.6).toFixed(3)); x.setAttribute('transform', 'translate(0 ' + (-26 * u).toFixed(2) + ')');
    if (t !== 0) ['head', 'eyes', 'all'].forEach(function (g) { el.querySelector('[data-g="' + g + '"]').removeAttribute('transform'); });
  }

  function mount(opts) {
    var el = document.createElement('a');
    el.className = 'buddy';
    el.href = '#/rig'; el.draggable = false;
    el.innerHTML = '<span class="buddy__say"><span></span></span><span class="buddy__bot"><span class="bot">' + svg() + '</span></span>';
    document.body.appendChild(el);
    var bot = el.querySelector('.bot'), draw2 = el.querySelector('.bot__svg'), cv = null, gl = null;
    if (window.Bot3D) {   // real 3D wherever WebGL runs; the drawing stays underneath as the plan B
      cv = document.createElement('canvas'); cv.className = 'bot__gl'; cv.setAttribute('aria-hidden', 'true');
      var W3 = window.Bot3D.WIN; cv.style.cssText = 'left:' + W3.l * 100 + '%;top:' + W3.t * 100 + '%;width:' + (W3.r - W3.l) * 100 + '%;height:' + (W3.b - W3.t) * 100 + '%';
      gl = window.Bot3D.create(cv);
      if (gl) { bot.appendChild(cv); el.classList.add('is-3d'); }
    }
    var g = function (n) { return draw2.querySelector('[data-g="' + n + '"]'); };
    var head = g('head'), eyes = g('eyes'), all = g('all'), blades = g('blades'), armR = draw2.querySelector('[data-p="armR"]');
    var eyeL = draw2.querySelector('[data-p="eyeL"]'), eyeR = draw2.querySelector('[data-p="eyeR"]');
    var say = el.querySelector('.buddy__say'), sayT = 0, shown = false, hover = false, hush = false, line = '', tell = false;
    // springs: value, velocity, target
    var S = { gx: [0, 0, 0], gy: [0, 0, 0], lean: [0, 0, 0], lift: [0, 0, 0] };
    function spring(s, dt, k, c) { s[1] += ((s[2] - s[0]) * k - s[1] * c) * dt; s[0] += s[1] * dt; }
    var mx = null, my = null, seenMouse = 0, lastY = window.scrollY, blinkAt = 1.6, blink = 0, waveAt = 4, wave = 0, fan = 0, t = 0, prev = 0, raf = 0;

    window.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; seenMouse = t; feel(e); }, { passive: true });
    window.addEventListener('pointerdown', function (e) { mx = e.clientX; my = e.clientY; seenMouse = t; }, { passive: true });
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; if (!act && !phys) speak(0); wave = 1; } });
    el.addEventListener('pointerleave', function () { hover = false; if (!act && !phys) speak(2600); });
    el.addEventListener('focus', function () { if (!act) speak(0); });
    el.addEventListener('blur', function () { if (!act) speak(1200); });
    el.addEventListener('click', function (e) {
      if (dragged) { dragged = false; e.preventDefault(); e.stopPropagation(); return; }   // that was carrying it, not a click
      quietFor = 0;   // the visitor played with it: the 15 seconds start again
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      opts.onClick(el);
    });

    // the bubble opens for a while and folds back, so it never sits on the page's content for good
    function speak(ms) {
      clearTimeout(sayT);
      say.firstChild.textContent = line;
      el.classList.add('is-saying');
      // between two turns of its own line it lets people know it can be picked up
      if (ms) sayT = setTimeout(function () { if (!hover) { el.classList.remove('is-saying'); sayT = setTimeout(function () { if (act || phys) return; speak(5200); tell = !tell; if (tell && gl && opts.words && !el.classList.contains('is-host')) say.firstChild.textContent = opts.words().hint; }, 16000); } }, ms);
    }
    // a short word in the middle of the play; never cut by the edge of the screen
    function quip(key, ms) {
      if (!opts.words || hush) return;
      fold(); say.firstChild.textContent = opts.words()[key];
      var r = say.getBoundingClientRect(); if (r.left < 4 || r.right > window.innerWidth - 4 || r.top < 4) return;
      el.classList.add('is-saying'); sayT = setTimeout(function () { el.classList.remove('is-saying'); }, ms);
    }
    function fold() { clearTimeout(sayT); el.classList.remove('is-saying'); }

    /* ---------- the 3D body ----------
       P is the pose on screen. Every frame a wanted pose W is written (gaze and breath, or a scene of the snow play) and P
       runs after it, so any change, an interruption too, is a movement and never a cut. */
    var P = window.Bot3D ? window.Bot3D.pose() : null, W = window.Bot3D ? window.Bot3D.pose() : null, KEYS = ['pitch', 'roll', 'crouch', 'headYaw', 'headPitch', 'headRoll', 'happy', 'ball', 'cap', 'tilt', 'hang', 'scream', 'daze', 'sway'];
    var yaw = [0, 0, 0], pos = { x: 0, y: 0, v: 0, air: 0 }, gait = 0, going = 0, act = null, quietFor = 0, IDLE = 15, snowOn = false, turnAt = 9, look = 0, lastFoot = -1;
    function unit() { return (bot.offsetHeight || 98) / 5.6; }   // css px per world unit
    function near(k, to, dt, rate) { P[k] += (to - P[k]) * (1 - Math.exp(-dt * rate)); }
    function rest(o) {
      o.pitch = o.roll = o.crouch = o.headYaw = o.headPitch = o.headRoll = o.happy = o.ball = o.tilt = o.hang = o.scream = o.daze = o.sway = 0;
      o.armL = [.05, .16, .22]; o.armR = [.05, .16, .22]; o.footL = [0, 0, 0, 0]; o.footR = [0, 0, 0, 0];
    }
    /* Steps. A foot on the ground moves back exactly as fast as the body moves forward, so it stays where it was put: in one
       round (two steps) the body travels 2 x stride. Turning on the spot lifts the feet without moving them. */
    function legs(dt) {
      var v = Math.abs(pos.v) / unit(), far = Math.min(1, v / 3.4), stride = .42 + .62 * far, turning = Math.min(1, Math.abs(yaw[1]) * .55);
      going += ((v > .15 ? 1 : turning > .25 ? .55 : 0) - going) * (1 - Math.exp(-dt * 12));
      if (going < .02) { gait = 0; lastFoot = -1; return; }
      gait += dt * (v > .15 ? v / (2 * stride) : 1.7);
      var still = v > .15 ? 1 : 0;
      ['footL', 'footR'].forEach(function (k, i) {
        var ph = (gait + i * .5) % 1, z, up = 0, toe = 0;
        if (ph < .5) z = stride / 2 - stride * ph * 2;
        else { var s = (ph - .5) * 2, e = s * s * (3 - 2 * s); z = -stride / 2 + stride * e; up = Math.sin(Math.PI * s) * (.2 + .16 * far); toe = Math.sin(Math.PI * s * 1.15) * .5 * (1 - s) - .25 * Math.sin(Math.PI * s) * s; }
        var a = W[k]; a[0] += z * going * still; a[1] += up * going; a[2] += toe * going * still;
        if (ph < .06 && lastFoot !== i && still) { lastFoot = i; if (opts.onStep && act && act.snow) opts.onStep(footX(z)); }
      });
      var sw = Math.sin(gait * Math.PI * 2);
      W.roll += sw * .055 * going; W.pitch += .10 * far * still;
      W.armL[0] -= sw * .62 * going * still * (.4 + .6 * far); W.armR[0] += sw * .62 * going * still * (.4 + .6 * far); W.armL[2] += .35 * going * still; W.armR[2] += .35 * going * still;
      W.crouch += .10 * going; pos.bob = Math.abs(Math.cos(gait * Math.PI * 2)) * .07 * going;
    }
    function footX(z) { var r = bot.getBoundingClientRect(); return r.left + r.width / 2 + Math.sin(yaw[0]) * (z || 0) * unit(); }

    /* ---------- a scene: a list of beats, each { d: seconds } or { until: fn }, with on(k, dt) writing into W ---------- */
    function scene(beats, snow) { act = { beats: beats, i: -1, at: 0, snow: snow }; el.classList.add('is-out'); fold(); next(); }
    function next() {
      act.i++; act.at = 0;
      var b = act.beats[act.i];
      if (!b) { finish(); return; }
      act.fired = {}; if (b.start) b.start();
    }
    function finish() { act = null; quietFor = 0; pos.v = 0; el.classList.remove('is-out'); yaw[2] = 0; waveAt = t + .5; if (opts.onScene) opts.onScene(false); }
    function home() { act = null; drop(); ch[0] = ch[1] = ch[2] = 0; sky(false); if (P) P.tilt = P.hang = P.scream = P.daze = P.chute = 0; bare = 0; pos.x = pos.y = pos.v = pos.air = 0; quietFor = 0; yaw[0] = yaw[1] = yaw[2] = 0; el.classList.remove('is-out'); el.style.transform = ''; if (opts.onScene) opts.onScene(false); }
    function once(k, when, id, fn) { if (k >= when && !act.fired[id]) { act.fired[id] = 1; fn(); } }
    function ez(k) { return k * k * (3 - 2 * k); }
    function bell(k, a, b) { return k <= a || k >= b ? 0 : Math.sin(Math.PI * (k - a) / (b - a)); }
    function walkTo(x, speed) {   // turns to where it is going, walks, slows down before it stops
      return { start: function () { yaw[2] = (x > pos.x ? 1 : -1) * 1.32; }, on: function (k, dt) {
        var left = x - pos.x, dir = left > 0 ? 1 : -1, facing = Math.min(1, Math.max(0, Math.sin(yaw[0]) * dir)), top = (speed || 3.3) * unit();
        var want = dir * top * facing * Math.min(1, Math.abs(left) / (unit() * 1.1) + .16);
        pos.v += (want - pos.v) * (1 - Math.exp(-dt * 7)); var go = pos.v * dt;
        if (Math.abs(go) >= Math.abs(left)) { pos.x = x; pos.v = 0; return true; }
        pos.x += go; W.headPitch = .08; return false;
      } };
    }
    function hop(x, y) {   // off its spot and onto the ground (or back up)
      var x0, y0;
      return { d: .62, start: function () { x0 = pos.x; y0 = pos.y; }, on: function (k) {
        var j = Math.min(1, Math.max(0, (k - .28) / .5)); W.crouch = k < .28 ? .85 * ez(k / .28) : k > .78 ? .75 * (1 - ez((k - .78) / .22)) : 0;
        pos.x = x0 + (x - x0) * j; pos.y = y0 + (y - y0) * j; pos.air = Math.sin(Math.PI * j) * .85;
        W.armL[1] = W.armR[1] = .16 + 1.1 * Math.sin(Math.PI * j);
        once(k, .78, 'land', function () { if (opts.onLand && act.snow) opts.onLand(footX(0)); });
      } };
    }
    // the snow play: down to the bank, two kicks, a handful thrown in the air, and home again
    function snowScene() {
      var way = opts.away(), dir = way.dir, x = way.x, y = way.y;
      var kick = function (n) { return { d: .82, start: function () { yaw[2] = dir * .95; }, on: function (k) {
        var back = bell(k, .04, .46), fwd = k > .36 ? Math.sin(Math.PI * Math.min(1, (k - .36) / .6)) : 0, f = n % 2 ? W.footL : W.footR;
        f[0] = -.62 * back + 1.02 * fwd; f[1] = .22 * back + .52 * fwd; f[2] = .5 * back - .5 * fwd;
        W.pitch = .16 * back - .24 * fwd; W.crouch = .28 * back + .12; W.armL[1] = W.armR[1] = .16 + .95 * Math.max(back, fwd); W.headPitch = .3; W.happy = fwd;
        once(k, .5, 'hit', function () { if (opts.onKick) opts.onKick(footX(.7), dir, 1); });
      } }; };
      scene([
        { d: .9, on: function (k) { W.headPitch = .42 * bell(k, 0, 1.6); W.headYaw = dir * .5 * ez(Math.min(1, k * 2)); W.headRoll = dir * .1; } },
        hop(dir * 18, y), walkTo(x, 4), kick(0), { d: .3 }, kick(1), { d: .25 },
        { d: 1.25, start: function () { yaw[2] = dir * .55; }, on: function (k) {   // both hands into the snow
          var q = ez(Math.min(1, k / .42)), up = k > .72 ? ez((k - .72) / .28) : 0, z = q - up * .8;
          W.pitch = .52 * z; W.crouch = .95 * z; W.headPitch = .12 * z; W.armL = [.95 * q, .02, .55 * q + .3 * up]; W.armR = [.95 * q, .02, .55 * q + .3 * up];
          once(k, .46, 'dig', function () { if (opts.onKick) opts.onKick(footX(.8), dir, .45); }); W.ball = k > .48 ? 1 : 0;
        } },
        { d: .78, on: function (k) {   // and up it goes
          var a = k < .3 ? .95 - .5 * ez(k / .3) : .45 + 2.35 * ez(Math.min(1, (k - .3) / .26));
          W.crouch = k < .3 ? .5 : 0; W.pitch = k < .3 ? .25 : -.14; W.armL = k > .36 ? [.25, 2.35, .1] : [a, .05, .5]; W.armR = k > .36 ? [.25, 2.35, .1] : [a, .05, .5]; W.headPitch = k > .4 ? -.4 : .1; W.happy = 1;
          W.ball = k < .44 ? 1 : 0; pos.air = .5 * bell(k, .4, .92);
          once(k, .46, 'toss', function () { P.ball = 0; if (opts.onToss) { var r = bot.getBoundingClientRect(); opts.onToss(r.left + r.width / 2 + dir * 10, r.top + r.height * .12); } });
        } },
        { d: 1.9, start: function () { yaw[2] = 0; }, on: function (k) {   // it stands under its own snowfall
          W.headPitch = -.38 * (1 - ez(k)); W.happy = 1; W.headRoll = Math.sin(k * 9) * .09; W.armL = [.2, 1.5 + Math.sin(k * 26) * .28, .7]; W.armR = [.2, 1.5 - Math.sin(k * 26) * .28, .7]; pos.air = .22 * Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k);
        } },
        kick(0), walkTo(dir * 18, 4), hop(0, 0), { d: .5, start: function () { yaw[2] = 0; } }
      ], true);
      if (opts.onScene) opts.onScene(true, way);
    }
    // the rest of the year: a short stroll, a look around, and back
    function strollScene() {
      var way = opts.away(), dir = way.dir, x = way.x * .55;
      scene([
        walkTo(x), { d: 1.5, start: function () { yaw[2] = -dir * .5; }, on: function (k) { W.headYaw = Math.sin(k * 6.3) * .7; W.headPitch = -.15; } },
        { d: 1.1, start: function () { yaw[2] = 0; }, on: function (k) { var s = bell(k, 0, 1); W.armL = [.2, 2.35 * s, .2]; W.armR = [.2, 2.3 * s, .2]; W.pitch = -.16 * s; W.happy = s; } },
        walkTo(0), { d: .4, start: function () { yaw[2] = 0; } }
      ], false);
    }

    /* ---------- played with (owner, 2027-01-01) ----------
       phys: in the visitor's hand or in the air { mode: 'held' | 'air' | 'chute' }; pos is then the robot itself, so in the
       hand it follows the pointer 1:1 and on letting go it keeps the speed it had. Everything on the ground is a scene. */
    var phys = null, grab = null, dragged = false, swing = [0, 0, 0], ch = [0, 0, 0], isSky = false, bare = 0, ptr = { x: 0, y: 0, at: 0, vx: 0, vy: 0 };
    function tall() { return bot.offsetHeight || 98; }
    function floor() { return el.classList.contains('is-host') || !opts.away ? 0 : Math.max(0, opts.away().y + pos.y); }
    function sky(on) {   // the parachute needs more canvas above its head
      if (isSky === on || !cv) return; isSky = on;
      var w = window.Bot3D.WIN, k = on ? window.Bot3D.SKY : 0; cv.style.top = (w.t - k) * 100 + '%'; cv.style.height = (w.b - w.t + k) * 100 + '%';
    }
    function drop() { phys = null; grab = null; el.classList.remove('is-held'); }
    function play(beats) { if (act && act.snow && opts.onScene) opts.onScene(false); scene(beats, true); }
    function homeward() {   // wherever that left it: back to its own spot
      var far = Math.abs(pos.x), side = pos.x > 0 ? 18 : -18, out = [];
      if (far > 26) out.push(walkTo(side, Math.max(4, Math.min(11, far / unit() / 2.6))));
      if (far > 1 || Math.abs(pos.y) > 1) out.push(hop(0, 0));
      out.push({ d: .3, start: function () { yaw[2] = 0; } });
      return out;
    }
    var thenHome = { d: .05, start: function () { act.beats = act.beats.slice(0, act.i + 1).concat(homeward()); } };

    /* Down it goes: way = which side of the screen it falls to (1 right), force 0..1. trip = its feet were swept away, so it
       fights for its balance first and then falls against the sweep. Hard hits make it slide. */
    function fall(way, force, trip) {
      var x0 = pos.x, y0 = pos.y, off = Math.abs(pos.x) > 1 || Math.abs(pos.y) > 1, slide = (trip ? 10 : 18) + 70 * force, low = off ? floor() : pos.y, flat = -way * 1.52;
      var r = bot.getBoundingClientRect(), room = way > 0 ? window.innerWidth - r.right - tall() * .55 : r.left - tall() * .55; slide = way * Math.max(-tall() * .7, Math.min(slide, room));
      var beats = [];
      if (trip) beats.push({ d: .36, start: function () { yaw[2] = way * .5; }, on: function (k) {
        var s = Math.sin(k * 15), q = ez(Math.min(1, k * 1.6));
        W.footL[3] = way * .34 * q; W.footR[3] = -way * .34 * q; W.footL[1] = .34 * bell(k, 0, .8); W.footR[1] = .5 * bell(k, .2, 1); W.footR[0] = .5 * q;
        W.tilt = way * .2 * bell(k, 0, .7); W.armL = [s * 1.1, 1.7, .2]; W.armR = [-s * 1.1, 1.7, .2]; W.scream = .8; W.headPitch = .3;
      } });
      beats.push({ d: trip ? .34 : .4, start: function () { yaw[2] = way * .45; x0 = pos.x; }, on: function (k) {
        var g = k * k; W.tilt = flat * g; W.scream = 1; W.headRoll = way * .25 * (1 - k); W.armL = [.9, 1.5 + .7 * k, .4]; W.armR = [.9, 1.5 + .7 * k, .4];
        W.footL[0] = .45 * k; W.footR[0] = -.3 * k; W.footL[1] = .22 * k; pos.x = x0 + slide * .55 * k; pos.y = y0 + (low - y0) * g;
      } });
      beats.push({ d: .42, start: function () {   // the ground
        pos.y = low; x0 = pos.x; P.tilt = flat; bare = t + 7; quip('hit', 1900);
        if (opts.onLand) opts.onLand(footX(0) + way * unit() * 2.4);
      }, on: function (k) { limp(1); W.tilt = flat * (1 - .15 * Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k)); W.scream = .6 * (1 - k); pos.x = x0 + slide * .45 * (1 - (1 - k) * (1 - k)); } });
      beats.push({ d: .95, on: function (k) { limp(1); W.tilt = flat; W.footL[1] = .2 * bell(k, .25, .45) + .14 * bell(k, .5, .68); W.headRoll = way * .1 * Math.sin(k * 8); } });
      beats.push({ d: .85, open: 1, start: function () { yaw[2] = way * .7; }, on: function (k) {   // hands down, knees under it, up
        var q = ez(Math.min(1, k / .72)); W.daze = k < .3 ? 1 : 0; W.tilt = flat * (1 - q); W.crouch = .95 * bell(k, .1, 1.05); W.armL = [.7 * (1 - q), .5, .6]; W.armR = [.7 * (1 - q), .5, .6]; W.pitch = .3 * bell(k, .3, 1);
      } });
      beats.push({ d: .8, open: 1, start: function () { yaw[2] = 0; }, on: function (k) {   // shakes it off
        var s = Math.sin(k * 24) * (1 - k); W.headYaw = s * .55; W.headRoll = s * .1; W.roll = -s * .07; W.armL[1] = W.armR[1] = .16 + .5 * bell(k, 0, .8); W.crouch = .12 * (1 - k);
      } }, thenHome);
      play(beats);
      function limp(d) { W.daze = d; W.armL = [.3, .85, .1]; W.armR = [.15, 1.0, .1]; W.footL[0] = .25; W.footR[0] = -.12; W.footL[3] = .08; W.footR[3] = .12; }
    }
    function bonk(way) {   // a tap on the head: a step to keep its balance, no more
      play([{ d: .7, open: 1, on: function (k) { var s = bell(k, 0, .9); W.tilt = -way * .16 * s; W.headRoll = -way * .3 * Math.sin(k * 11) * (1 - k); W.scream = .5 * bell(k, 0, .5); W.footL[1] = .22 * bell(k, .1, .45); W.footR[1] = .22 * bell(k, .45, .8); W.armL[1] = W.armR[1] = .16 + 1.1 * s; } }, thenHome]);
    }
    // snow in its face: it takes it, scoops a handful and throws it at the glass of the visitor's screen
    function revenge(dir) {
      play([
        { d: .5, open: 1, on: function (k) { var s = bell(k, 0, 1.1); W.tilt = -dir * .13 * s; W.headRoll = -dir * .2 * s; W.headPitch = .2 * s; W.scream = .45 * bell(k, 0, .6); W.armL = [2.0 * s, .1, 1.1 * s]; W.armR = [2.0 * s, .1, 1.1 * s]; } },
        { d: .32, open: 1, start: function () { yaw[2] = 0; quip('snow', 1500); }, on: function (k) { W.headPitch = -.12; W.headRoll = .16 * Math.sin(k * 6); } },
        { d: .62, open: 1, on: function (k) {
          var q = ez(Math.min(1, k / .5)), up = k > .65 ? ez((k - .65) / .35) : 0, z = q - up * .7;
          W.pitch = .5 * z; W.crouch = .95 * z; W.armL = [.95 * q + 1.1 * up, .02, .55 * q]; W.armR = [.95 * q + 1.1 * up, .02, .55 * q]; W.ball = k > .5 ? 1 : 0;
          once(k, .48, 'dig', function () { if (opts.onKick) opts.onKick(footX(0), 0, .5); });
        } },
        { d: .55, open: 1, on: function (k) {
          var b = ez(Math.min(1, k / .42)), f = k > .42 ? ez(Math.min(1, (k - .42) / .2)) : 0, a = 2.05 + .8 * b - 1.5 * f;
          W.armL = [a, .05, .3]; W.armR = [a, .05, .3]; W.pitch = -.22 * b + .5 * f; W.crouch = .3 * b * (1 - f); W.happy = f; W.ball = k < .52 ? 1 : 0; pos.air = .2 * bell(k, .4, .9);
          once(k, .53, 'throw', function () { P.ball = 0; if (opts.onSplat) { var r = bot.getBoundingClientRect(); opts.onSplat(r.left + r.width / 2, r.top + r.height * .4); } });
        } },
        { d: 1.5, open: 1, on: function (k) { W.happy = 1; W.pitch = -.1; W.headPitch = -.12; W.headRoll = Math.sin(k * 12) * .1; W.armL = [.5, .5, 1.5]; W.armR = [.5, .5, 1.5]; pos.air = .16 * Math.abs(Math.sin(k * Math.PI * 4)) * (1 - k); W.crouch = .12 * Math.abs(Math.cos(k * Math.PI * 4)); } }, thenHome]);
    }
    function touchdown(soft) {
      pos.y = floor(); phys = null; ch[2] = 0;
      if (opts.onLand) opts.onLand(footX(0));
      play([{ d: soft ? .8 : .5, open: 1, start: function () { yaw[2] = 0; if (soft) quip('safe', 2200); }, on: function (k) {
        W.crouch = .95 * bell(k, -.35, .75); W.pitch = .2 * bell(k, -.3, .7); W.armL = [.3, .16 + 1.3 * bell(k, -.3, .9), .3]; W.armR = [.3, .16 + 1.3 * bell(k, -.3, .9), .3]; W.happy = soft ? ez(k) : 0;
      } }].concat(soft ? [{ d: .8, open: 1, on: function (k) { var s = bell(k, 0, 1); W.armR = [.2, 2.35 * s, .2]; W.armL = [.2, 2.3 * s, .2]; W.happy = 1; pos.air = .3 * Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k); } }] : [], [thenHome]));
    }
    function fly(dt) {
      var ph = phys; ph.t += dt; quietFor = 0;
      var fl = floor(), h = fl - pos.y, r = bot.getBoundingClientRect(), L = pos.x - r.left + 2, R = pos.x + window.innerWidth - r.right - 2, top = pos.y - r.top + 2, s1 = Math.sin(t * 17), s2 = Math.sin(t * 14 + 1);
      W.hang = 1; yaw[2] = 0;
      if (ph.mode === 'held') {
        ph.vx *= Math.exp(-dt * 9); swing[2] = Math.max(-.7, Math.min(.7, -ph.vx / 1100));
      } else if (ph.mode === 'air') {
        ph.vy += 1900 * dt; pos.x += ph.vx * dt; pos.y += ph.vy * dt; swing[2] = Math.max(-.7, Math.min(.7, -ph.vx / 1400));
        if (pos.y >= fl) { var v = ph.vy, side = ph.vx || Math.random() - .5; pos.y = fl; if (v < 560 && Math.abs(ph.vx) < 420) touchdown(false); else { phys = null; fall(side > 0 ? 1 : -1, Math.min(1, Math.abs(ph.vx) / 1100), false); } return; }
        if (ph.vy > 190 && ph.t > .3 && h > tall() * 1.15) { ph.mode = 'chute'; ph.t = 0; ch[2] = 1; }
      } else {
        var sink = 105 + Math.min(110, h * .16); ph.vy += (sink - ph.vy) * (1 - Math.exp(-dt * (1.5 + 6 * Math.min(1, Math.max(0, ch[0])))));
        var want = Math.max(-250, Math.min(250, -pos.x / Math.max(.6, h / sink))) + Math.sin(ph.t * 2.1) * 34;   // it steers for its own corner
        ph.vx += (want - ph.vx) * (1 - Math.exp(-dt * 2)); pos.x += ph.vx * dt; pos.y += ph.vy * dt;
        swing[2] = Math.sin(ph.t * 2.1 + .6) * .13 - ph.vx / 1500;
        if (pos.y >= fl) { touchdown(true); return; }
      }
      if (ph.mode !== 'held') { if (pos.x < L) { pos.x = L; ph.vx = Math.abs(ph.vx) * .45; } else if (pos.x > R) { pos.x = R; ph.vx = -Math.abs(ph.vx) * .45; } if (pos.y < top) { pos.y = top; ph.vy = Math.max(0, ph.vy); } }
      spring(swing, dt, ph.mode === 'chute' ? 30 : 70, ph.mode === 'chute' ? 6 : 5.5);
      W.tilt = swing[0]; W.sway = -swing[0] * .45;
      if (ph.mode === 'chute' && ch[0] > .75) {   // saved: it holds the lines and enjoys the view
        W.armL = [.15, 2.45, .1]; W.armR = [.15, 2.45, .1]; W.happy = Math.min(1, Math.max(0, ph.t - .9)); W.scream = Math.max(0, 1 - Math.max(0, ph.t - .45) * 3); W.headYaw = Math.sin(ph.t * 1.3) * .5; W.headPitch = .16;
        W.footL[0] = Math.sin(ph.t * 3) * .2; W.footR[0] = -Math.sin(ph.t * 3) * .2;
      } else {
        W.scream = .9 + .1 * s1; W.armL = [s1 * .6, 2.1 + s2 * .5, .3]; W.armR = [-s1 * .6, 2.1 - s2 * .5, .3]; W.headRoll = s2 * .08; W.headPitch = ph.mode === 'air' && ph.vy > 0 ? .3 : .1;
        W.footL[0] = s2 * .42; W.footR[0] = -s2 * .42; W.footL[1] = .12 + .12 * s2; W.footR[1] = .12 - .12 * s2;
      }
    }
    // what the pointer does to it
    function visible() { return shown && gl && !gl.lost && !hush && getComputedStyle(el).visibility !== 'hidden'; }
    function feel(e) {
      var x0 = ptr.x, y0 = ptr.y, gap = e.timeStamp - ptr.at;
      if (gap > 120) { ptr.vx = ptr.vy = 0; } else { var d = Math.max(4, gap); ptr.vx += ((e.clientX - x0) / d * 1000 - ptr.vx) * .5; ptr.vy += ((e.clientY - y0) / d * 1000 - ptr.vy) * .5; }
      ptr.x = e.clientX; ptr.y = e.clientY; ptr.at = e.timeStamp;
      if (grab && e.pointerId === grab.id) { carry(e); return; }
      if (gap > 120 || e.pointerType !== 'mouse' || e.buttons || phys || !visible()) return;
      var b = act && act.beats[act.i]; if (act && act.hit && !(b && b.open)) return;   // lying down already
      var r = bot.getBoundingClientRect(), mid = r.left + r.width / 2;
      if ((x0 - mid) * (ptr.x - mid) > 0 && !(y0 < r.top && ptr.y >= r.top)) return;   // only a pass right through it counts, so a pointer that comes to click is safe
      var at = ptr.x === x0 ? 1 : Math.max(0, Math.min(1, (mid - x0) / (ptr.x - x0))), y = (y0 + (ptr.y - y0) * at - r.top) / r.height, way = ptr.vx > 0 ? 1 : -1, v = Math.abs(ptr.vx);
      if ((x0 - mid) * (ptr.x - mid) > 0) { if (Math.abs(ptr.x - mid) < r.width * .35 && ptr.vy > 700) { bonk(way); act.hit = 1; } return; }
      if (y > .82 && y < 1.1 && v > 170) fall(-way, Math.min(1, v / 2600), true);
      else if (y > .48 && y <= .82 && v > 380) fall(way, Math.min(1, v / 2600), false);
      else if (y > .02 && y <= .48 && v > 560) { if (v > 1500) fall(way, Math.min(1, v / 3200), false); else bonk(way); }
      else return;
      act.hit = 1; quietFor = 0;
    }
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('pointerdown', function (e) {
      dragged = false;
      if (e.button || !e.isPrimary || !gl || gl.lost || hush || !e.target.closest('.buddy__bot')) return;
      grab = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
    });
    function carry(e) {
      if (!grab.on) {
        if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 7) return;
        grab.on = dragged = true; grab.x = e.clientX; grab.y = e.clientY; grab.px = pos.x; grab.py = pos.y;
        try { el.setPointerCapture(e.pointerId); } catch (x) {}
        if (act && opts.onScene) opts.onScene(false);
        act = null; pos.v = pos.air = 0; ch[2] = 0; phys = { mode: 'held', t: 0, vx: 0, vy: 0 }; swing[1] = 0; swing[0] = P.tilt * P.hang; sky(true);
        el.classList.add('is-out', 'is-held'); quip('yell', 1600);
      }
      var fl = floor(), r = bot.getBoundingClientRect();
      pos.x = Math.max(pos.x - r.left - r.width * .3, Math.min(pos.x + window.innerWidth - r.right + r.width * .3, grab.px + e.clientX - grab.x));
      pos.y = Math.max(pos.y - r.top, Math.min(fl, grab.py + e.clientY - grab.y));
      el.style.transform = 'translate(' + pos.x.toFixed(2) + 'px,' + pos.y.toFixed(2) + 'px)';
      phys.vx = ptr.vx; phys.vy = ptr.vy;
    }
    function letGo(e) {
      if (!grab || e.pointerId !== grab.id) return;
      var on = grab.on; grab = null; if (!on || !phys) return;
      el.classList.remove('is-held'); setTimeout(function () { dragged = false; }, 60);
      var still = e.timeStamp - ptr.at > 90;   // held still before letting go: it simply drops
      phys = { mode: 'air', t: 0, vx: still ? 0 : Math.max(-1300, Math.min(1300, ptr.vx)), vy: still ? 0 : Math.max(-1500, Math.min(900, ptr.vy)) };
      if (floor() - pos.y > tall() * 1.2) quip('yell', 1300);
    }
    ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, letGo); });

    function body(dt) {
      rest(W); pos.bob = 0; pos.air *= Math.exp(-dt * 14);
      var b = act && act.beats[act.i];
      if (phys) fly(dt);
      else if (b) {
        act.at += dt;
        var k = b.d ? Math.min(1, act.at / b.d) : 0, done = b.on ? b.on(k, dt) : false;
        if (!act) return;
        if (b.d ? k >= 1 : done) { if (b.d) pos.v = 0; next(); }
      } else {
        // awake in its corner: the eyes lead, the head follows, the body gives a little
        W.headYaw = S.gx[0] * .72; W.headPitch = S.gy[0] * .34; W.headRoll = -S.lean[0] * .012;
        if (t > turnAt) { look = look ? 0 : (Math.random() < .5 ? -1 : 1) * (.7 + Math.random() * .5); turnAt = t + (look ? 2.4 : 8 + Math.random() * 6); }
        yaw[2] = (mx !== null && t - seenMouse < 6 ? 0 : look) + S.gx[0] * .34;
        W.crouch = Math.max(0, -S.lift[0]) * .05; pos.air = Math.max(pos.air, Math.max(0, S.lift[0]) * .03);
        var up = wave > 0 ? Math.min(1, Math.min(wave, 1 - wave) * 6) : 0;
        if (up) { W.armR = [.1 + .1 * up, .16 + 2.05 * up, .22 + (.35 + Math.sin(t * 13) * .4) * up]; W.happy = up; W.roll -= .05 * up; }
      }
      spring(yaw, dt, 46, 11.5);
      legs(dt);
      W.pitch += Math.sin(t * 2.1) * .012; W.armL[1] += Math.sin(t * 2.1) * .03; W.armR[1] += Math.sin(t * 2.1) * .03;
      W.cap = snowOn && t > bare ? 1 : 0;
      spring(ch, dt, ch[2] ? 62 : 46, ch[2] ? 9.5 : 13); if (ch[0] < 0) ch[0] = ch[1] = 0; P.chute = ch[0];
      if (isSky && !phys && ch[0] < .02) { ch[0] = ch[1] = 0; sky(false); }
      P.shadow = phys ? Math.max(0, 1 - Math.max(0, floor() - pos.y) / (tall() * .9)) : 1;
      KEYS.forEach(function (k) { near(k, W[k], dt, k === 'ball' ? 30 : k === 'cap' ? (bare > t ? 14 : 5) : k === 'tilt' ? 42 : k === 'scream' || k === 'daze' ? 24 : 15); });
      ['armL', 'armR'].forEach(function (k) { for (var i = 0; i < 3; i++) P[k][i] += (W[k][i] - P[k][i]) * (1 - Math.exp(-dt * 17)); });
      ['footL', 'footR'].forEach(function (k) { for (var i = 0; i < 4; i++) P[k][i] += (W[k][i] - P[k][i]) * (1 - Math.exp(-dt * 60)); });
      P.yaw = yaw[0]; P.bob = pos.bob + Math.sin(t * 2.1) * .018; P.air = pos.air; P.blink = Math.sin(blink * Math.PI); P.fan = -fan * Math.PI / 180;
      el.style.transform = pos.x || pos.y ? 'translate(' + pos.x.toFixed(2) + 'px,' + pos.y.toFixed(2) + 'px)' : '';
      var w = Math.round(cv.clientWidth * Math.min(2, window.devicePixelRatio || 1) * 1.15), h = Math.round(cv.clientHeight * Math.min(2, window.devicePixelRatio || 1) * 1.15);
      if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; }
      if (w) gl.draw(P, window.Bot3D.corner(w, h, isSky));
    }

    function frame(now) {
      if (!shown) { raf = 0; return; }   // stepped out (a brand page): show() starts it again
      raf = requestAnimationFrame(frame);
      var dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now; t += dt;
      var r = bot.getBoundingClientRect();
      if (!phys && (r.bottom < -20 || r.top > window.innerHeight + 20)) { lastY = window.scrollY; return; }   // scrolled away on the rig page
      var cx = r.left + r.width / 2, cy = r.top + r.height * .35;
      var y = window.scrollY, dy = y - lastY; lastY = y;
      if (mx !== null && t - seenMouse < 6) {
        var dx = mx - cx, ddy = my - cy, d = Math.hypot(dx, ddy) || 1, reach = Math.min(1, d / 260);
        S.gx[2] = dx / d * reach; S.gy[2] = ddy / d * reach;
      } else {   // nobody is pointing: it looks around by itself
        S.gx[2] = Math.sin(t * .7) * .7 * (Math.sin(t * .23) > -.2 ? 1 : 0); S.gy[2] = Math.sin(t * .41) * .3;
      }
      if (Math.abs(dy) > 1) { S.gy[2] = dy > 0 ? 1 : -1; S.lift[2] = Math.max(-9, Math.min(9, -dy * .28)); } else S.lift[2] = 0;
      S.lean[2] = S.gx[2] * 5 + (hover ? Math.sin(t * 9) * 1.5 : 0);
      spring(S.gx, dt, 90, 13); spring(S.gy, dt, 90, 13); spring(S.lean, dt, 70, 8); spring(S.lift, dt, 120, 11);
      if (t > blinkAt) { blink = 1; blinkAt = t + 1.8 + Math.random() * 3.6; }
      blink = Math.max(0, blink - dt * 6.5);
      if (t > waveAt) { wave = 1; waveAt = t + 9 + Math.random() * 7; }
      wave = Math.max(0, wave - dt * .62);
      fan += dt * (120 + (hover ? 620 : 0) + Math.abs(S.lift[0]) * 60);
      // 15 seconds without a click on it: it goes and plays by itself (never on the rig page, under the mouse, or out of sight)
      if (!act && !phys) quietFor += dt;
      if (gl && !act && !phys && quietFor >= IDLE && !hover && opts.away && !el.classList.contains('is-host') && !hush && getComputedStyle(el).visibility !== 'hidden') { if (snowOn) snowScene(); else strollScene(); }
      if (gl && !gl.lost) { body(dt); return; }
      var bob = Math.sin(t * 2.1) * 1.7 + S.lift[0], squash = Math.sin(blink * Math.PI);
      all.setAttribute('transform', 'translate(0 ' + bob.toFixed(2) + ')');
      head.setAttribute('transform', 'translate(' + (S.gx[0] * 1.6).toFixed(2) + ' ' + (S.gy[0] * 1.3 - Math.sin(t * 2.1 - .7) * .6).toFixed(2) + ') rotate(' + S.lean[0].toFixed(2) + ' 60 76)');
      eyes.setAttribute('transform', head.getAttribute('transform') + ' translate(' + (S.gx[0] * 8).toFixed(2) + ' ' + (S.gy[0] * 4.6).toFixed(2) + ')');
      [eyeL, eyeR].forEach(function (e) { e.setAttribute('transform', 'translate(0 48.5) scale(1 ' + (1 - squash * .86).toFixed(3) + ') translate(0 -48.5)'); });
      blades.setAttribute('transform', 'rotate(' + (fan % 360).toFixed(1) + ')');
      var up = wave > 0 ? Math.min(1, Math.min(wave, 1 - wave) * 6) : 0;
      armR.setAttribute('transform', 'rotate(' + (up * (-138 + Math.sin(t * 13) * 16)).toFixed(1) + ' 97 90)');
    }

    // phones: it steps half out of the way while the page moves, and comes back when it rests
    var tuck = 0;
    window.addEventListener('scroll', function () {
      if (el.classList.contains('is-host')) return;
      el.classList.add('is-tucked');
      clearTimeout(tuck);
      tuck = setTimeout(function () { el.classList.remove('is-tucked'); }, 520);
    }, { passive: true });
    window.addEventListener('resize', function () { if (act || phys) home(); });

    return {
      el: el, bot: bot, is3d: function () { return !!gl && !gl.lost; },
      pose: function () { return JSON.parse(JSON.stringify(P)); },
      snowed: function (dir) { var b = act && act.beats[act.i]; if (phys || !visible() || (act && (act.hit || !(b && b.open)))) return; revenge(dir); act.hit = 1; quietFor = 0; },
      box: function () { return visible() && !phys ? bot.getBoundingClientRect() : null; },
      say: function (text, label, ms) { line = text; tell = false; el.setAttribute('aria-label', label || text); speak(ms || 6500); },
      hush: fold,
      quiet: function (on) { hush = on; el.classList.toggle('is-quiet', on); },
      show: function (on) { shown = on; var out = pos.x || pos.y; home();
        if (!on && out) { el.style.transition = 'none'; setTimeout(function () { el.style.transition = ''; }, 60); }   // no ghost fading in the empty corner
        if (on && !raf) { prev = performance.now(); raf = requestAnimationFrame(frame); } el.classList.toggle('is-on', on); el.tabIndex = on ? 0 : -1; if (!on) this.hush(); },
      // sits inside a slot of the page (the rig's host), or back in its corner
      place: function (slot) { home(); el.classList.toggle('is-host', !!slot); (slot || document.body).appendChild(el); },
      dress: function (markup) { snowOn = !!markup; draw2.querySelector('[data-g="extra"]').innerHTML = markup || ''; },
      // for checks
      stats: function () { return { act: act ? act.i : null, quiet: quietFor, x: pos.x, y: pos.y, yaw: yaw[0], gait: gait, footL: P && P.footL.slice(), snow: snowOn, gl: !!gl, mode: phys && phys.mode, hit: !!(act && act.hit), tilt: P && P.tilt, chute: ch[0], scream: P && P.scream }; }
    };
  }

  window.Buddy = { svg: svg, pose: pose, mount: mount };
})();
