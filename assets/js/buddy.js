/* The rig's robot (owner, 2026-12-23): a small companion that replaces "The rig" in the navigation.
   Drawn as one SVG whose parts have two poses, robot and open PC case: pose(svg, t) places every part between them
   (0 = robot, 1 = workstation), which is what the page change to /rig animates.
   It looks at the pointer (or where the page is scrolling), blinks, breathes, turns its chest fan and waves now and
   then; a small bubble says what it is for.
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
    var s = '<svg class="bot" viewBox="0 0 120 140" aria-hidden="true" focusable="false"><g data-g="all">' +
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
    el.href = '#/rig';
    el.innerHTML = '<span class="buddy__say"><span></span></span><span class="buddy__bot">' + svg() + '</span>';
    document.body.appendChild(el);
    var bot = el.querySelector('.bot'), g = function (n) { return bot.querySelector('[data-g="' + n + '"]'); };
    var head = g('head'), eyes = g('eyes'), all = g('all'), blades = g('blades'), armR = bot.querySelector('[data-p="armR"]');
    var eyeL = bot.querySelector('[data-p="eyeL"]'), eyeR = bot.querySelector('[data-p="eyeR"]');
    var say = el.querySelector('.buddy__say'), sayT = 0, shown = false, hover = false;
    // springs: gaze x / y and lean, each chasing its target with a little overshoot
    var S = { gx: [0, 0, 0], gy: [0, 0, 0], lean: [0, 0, 0], lift: [0, 0, 0] };   // value, velocity, target
    function spring(s, dt, k, c) { s[1] += ((s[2] - s[0]) * k - s[1] * c) * dt; s[0] += s[1] * dt; }
    var mx = null, my = null, seenMouse = 0, lastY = window.scrollY, blinkAt = 1.6, blink = 0, waveAt = 4, wave = 0, fan = 0, t = 0, prev = 0, raf = 0;

    window.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; seenMouse = t; }, { passive: true });
    window.addEventListener('pointerdown', function (e) { mx = e.clientX; my = e.clientY; seenMouse = t; }, { passive: true });
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; speak(0); wave = 1; } });
    el.addEventListener('pointerleave', function () { hover = false; speak(2600); });
    el.addEventListener('focus', function () { speak(0); });
    el.addEventListener('blur', function () { speak(1200); });
    el.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      opts.onClick(el);
    });

    // the bubble opens for a while and folds back, so it never sits on the page's content for good
    function speak(ms) {
      clearTimeout(sayT);
      el.classList.add('is-saying');
      if (ms) sayT = setTimeout(function () { if (!hover) { el.classList.remove('is-saying'); sayT = setTimeout(function () { speak(5200); }, 16000); } }, ms);
    }

    function frame(now) {
      if (!shown) { raf = 0; return; }   // stepped out (a brand page): show() starts it again
      raf = requestAnimationFrame(frame);
      var dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now; t += dt;
      var r = bot.getBoundingClientRect();
      if (r.bottom < -20 || r.top > window.innerHeight + 20) { lastY = window.scrollY; return; }   // scrolled away on the rig page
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

    return {
      el: el, bot: bot,
      say: function (text, label, ms) { say.firstChild.textContent = text; el.setAttribute('aria-label', label || text); speak(ms || 6500); },
      hush: function () { clearTimeout(sayT); el.classList.remove('is-saying'); },
      quiet: function (on) { el.classList.toggle('is-quiet', on); },
      show: function (on) { shown = on; if (on && !raf) raf = requestAnimationFrame(frame); el.classList.toggle('is-on', on); el.tabIndex = on ? 0 : -1; if (!on) this.hush(); },
      // sits inside a slot of the page (the rig's host), or back in its corner
      place: function (slot) { el.classList.toggle('is-host', !!slot); (slot || document.body).appendChild(el); },
      dress: function (markup) { bot.querySelector('[data-g="extra"]').innerHTML = markup || ''; }
    };
  }

  window.Buddy = { svg: svg, pose: pose, mount: mount };
})();
