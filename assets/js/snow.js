/* Seasonal snowfall (owner, 2026-12-23). Fetched by app.js only while SNOW_UNTIL (11 Jan 2027, 00:00 Cairo) has not
   passed; after that this file is never requested, so there is no canvas, no loop and no accent on the page.
   - flakes fall in three depths with a slow wind and never take a click (pointer-events: none)
   - what lands builds a low, uneven bank along the bottom edge: a height per column, smoothed so it stays soft
   - the pointer (or a finger) moving through the bank digs a furrow and throws that snow ahead of it; the thrown snow
     falls back and settles again, and fresh snow fills the gap
   Usage: var s = Snow.start({ dark: bool, until: ms }); s.theme(dark); s.show(bool); s.stop(). */
(function () {
  'use strict';

  function start(opts) {
    var c = document.createElement('canvas');
    c.className = 'snow';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var g = c.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, COL = 6, bank = [], cap = 26, flakes = [], bits = [], raf = 0, prev = 0, t = 0, on = true, dark = !!opts.dark, dead = false;
    var rnd = function (a, b) { return a + Math.random() * (b - a); };

    // the bank is never a flat line: each column has its own resting height
    function rest(i) { var x = i * COL; return cap * (.52 + .24 * Math.sin(x * .0061 + 1.3) + .15 * Math.sin(x * .017 + .4) + .09 * Math.sin(x * .043)); }
    function size() {
      var w = window.innerWidth, h = window.innerHeight, old = bank, first = !bank.length;
      if (w === W && h === H) return;
      W = w; H = h;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      cap = W < 700 ? 15 : 27;
      bank = [];
      for (var i = 0; i <= Math.ceil(W / COL) + 1; i++) bank[i] = first ? rest(i) * .45 : (old[i] === undefined ? rest(i) * .6 : Math.min(old[i], rest(i) * 1.2));
      var n = Math.round(Math.min(170, W * H / 9500));
      while (flakes.length < n) flakes.push(flake(true));
      flakes.length = n;
    }
    function flake(anywhere) {
      var z = Math.random(); z = z < .55 ? rnd(.25, .5) : z < .88 ? rnd(.5, .8) : rnd(.8, 1);   // far .. near
      return { x: rnd(-40, W + 40), y: anywhere ? rnd(-H * .2, H) : rnd(-60, -8), z: z, r: .7 + z * 2.1, vy: 16 + z * 44, ph: rnd(0, 6.28), sw: rnd(.4, 1.1), am: rnd(6, 22) };
    }
    function top(x) { var i = Math.max(0, Math.min(bank.length - 2, x / COL)), k = Math.floor(i); return H - (bank[k] + (bank[k + 1] - bank[k]) * (i - k)); }
    function drop(x, amount) {
      var i = Math.round(x / COL);
      for (var d = -3; d <= 3; d++) { var j = i + d; if (j >= 0 && j < bank.length) bank[j] += amount * (1 - Math.abs(d) / 4) * .45; }
    }

    // pointer through the bank
    var px = null, py = null, pt = 0;
    function kick(x, y) {
      var now = performance.now();
      if (px === null || now - pt > 140) { px = x; py = y; pt = now; return; }
      var dx = x - px, dy = y - py, dt = Math.max(8, now - pt), vx = dx / dt * 1000, vy = dy / dt * 1000;
      var steps = Math.max(1, Math.ceil(Math.abs(dx) / COL));
      for (var s = 0; s < steps; s++) {
        var sx = px + dx * (s + 1) / steps, sy = py + dy * (s + 1) / steps, line = top(Math.max(0, Math.min(W, sx)));
        if (sy < line - 16) continue;
        var i0 = Math.round(sx / COL), R = 4;
        for (var d = -R; d <= R; d++) {
          var j = i0 + d; if (j < 0 || j >= bank.length || bank[j] < 1.5) continue;
          var take = Math.min(bank[j] - 1, (1 - Math.abs(d) / (R + 1)) * bank[j] * .42);
          if (take < .4) continue;
          bank[j] -= take;
          var n = bits.length > 520 ? 0 : Math.min(3, Math.ceil(take / 3));
          for (var b = 0; b < n; b++) bits.push({ x: j * COL + rnd(-4, 4), y: H - bank[j] - rnd(0, 6), r: rnd(.9, 2.7), m: take / n, u: 1,
            vx: Math.max(-420, Math.min(420, vx * rnd(.12, .42))) + rnd(-46, 46), vy: -rnd(50, 170) - Math.min(190, Math.abs(vx) * .16) + Math.min(0, vy * .12), ph: rnd(0, 6.28) });
        }
      }
      px = x; py = y; pt = now;
    }
    /* The robot in the snow (buddy.js). kick: throws what lies around x ahead of it; toss: a handful thrown up from its hands;
       step: a footprint. heap: on phones the bar covers the bank, so a small drift gathers where it is going to play
       (y = the line it lies on) and melts when it leaves. */
    var heap = null;
    function heapTop(x) { if (!heap || heap.h < .5) return 0; var q = (x - heap.x) / heap.w; return Math.abs(q) >= 1 ? 0 : heap.h * Math.pow(Math.cos(q * Math.PI / 2), .8); }
    function throwBits(n, x, y, vx, vy, spread) {
      for (var b = 0; b < n && bits.length < 620; b++) { var an = rnd(0, 6.28), ra = spread * Math.sqrt(Math.random()); bits.push({ x: x + Math.cos(an) * ra, y: y + Math.sin(an) * ra * .5, r: rnd(1, 3), m: .7, vx: vx * rnd(.35, 1.15) + rnd(-34, 34), vy: vy * rnd(.45, 1.1) + rnd(-26, 26), ph: rnd(0, 6.28) }); }
    }
    function kickAt(x, dir, power) {
      var y;
      if (heap) { y = heap.y - heap.h * .5; heap.h *= 1 - .34 * power; }
      else {
        var i0 = Math.round(x / COL), R = Math.round(9 * power) + 2;
        for (var d = -R; d <= R; d++) { var j = i0 + d; if (j < 0 || j >= bank.length) continue; bank[j] -= Math.max(0, bank[j] - 1) * (1 - Math.abs(d) / (R + 1)) * .82 * power; }
        y = H - rest(Math.max(0, i0)) * .6;
      }
      var k = W < 700 ? .72 : 1;
      throwBits(Math.round(74 * power * k), x, y, dir * 250 * k, -235 * k * (.6 + .4 * power), 9);
    }
    function tossAt(x, y) { var k = W < 700 ? .74 : 1; throwBits(Math.round(96 * k), x, y, 0, -250 * k, 12); bits.slice(-Math.round(96 * k)).forEach(function (b) { b.vx = (rnd(-1, 1) + rnd(-1, 1)) * 74 * k; }); }
    function stepAt(x) { if (heap) return; drop(x, -2.2); throwBits(5, x, top(Math.max(0, Math.min(W, x))) - 2, 0, -46, 5); }

    /* Snow thrown by the pointer that reaches the robot (aim: { box: fn -> rect or null, hit: fn(dir) }), and what it throws
       back: splat() sends a handful at the glass of the visitor's screen. It lands along the bottom only, never higher than
       about a third of the page, holds for a moment, slides and melts. */
    var aim = null, hits = 0, glass = [];
    function splat(x, y) {
      var n = W < 700 ? 9 : 17, span = W < 700 ? W * .8 : Math.min(W * .62, 1150), mid = Math.max(span / 2, Math.min(W - span / 2, x));
      for (var k = 0; k < n; k++) {
        var big = k % 3 === 1, r = (big ? rnd(20, 36) : rnd(7, 18)) * (W < 700 ? .62 : 1), pts = [], dots = [], a;
        // a lump of snow: round clumps pressed together, and a fine spatter thrown out around them
        for (a = 0; a < 9; a++) { var pa = a / 9 * 6.283 + rnd(-.25, .25), pr = rnd(.42, .78); pts.push([Math.cos(pa) * pr, Math.sin(pa) * pr, rnd(.24, .46)]); }
        for (a = big ? 16 : 8; a > 0; a--) { var q = rnd(0, 6.28), far = 1.1 + Math.pow(Math.random(), 1.6) * 1.5; dots.push([Math.cos(q) * far, Math.sin(q) * far, rnd(.03, .13) * (2.9 - far) * .7]); }
        glass.push({ x0: x, y0: y, x: mid + (k + rnd(.1, .9) - n / 2) / n * span, y: H - cap - H * (.02 + .27 * Math.pow(Math.random(), 1.35)), r: r, pts: pts, dots: dots, t: -rnd(.16, .42), fly: 0, hold: rnd(.5, 1.3), life: rnd(2.3, 3.6), v: 0 });
        glass[glass.length - 1].fly = -glass[glass.length - 1].t;
      }
    }
    function blob(s, px, py, r, sy) {
      g.beginPath();
      var i, p; g.arc(px, py, r * .66, 0, 6.283);
      for (i = 0; i < s.pts.length; i++) { p = s.pts[i]; var lx = px + p[0] * r, ly = py + p[1] * r * sy; g.moveTo(lx + p[2] * r, ly); g.arc(lx, ly, p[2] * r, 0, 6.283); }
      for (i = 0; i < s.dots.length; i++) { var d = s.dots[i], dr = d[2] * r, dx = px + d[0] * r, dy = py + d[1] * r; g.moveTo(dx + dr, dy); g.arc(dx, dy, dr, 0, 6.283); }
      g.fill();
    }
    function drawGlass(dt) {
      for (var i = glass.length - 1; i >= 0; i--) {
        var s = glass[i]; s.t += dt;
        if (s.t < 0) {   // on its way to the glass: it comes nearer, so it grows
          var k = 1 + s.t / s.fly, e = k * k; g.globalAlpha = 1; g.fillStyle = dark ? '#F6FAF8' : '#FFFFFF';
          g.beginPath(); g.arc(s.x0 + (s.x - s.x0) * k, s.y0 + (s.y - s.y0) * k - Math.sin(Math.PI * k) * 70, 2 + s.r * .6 * e, 0, 6.283); g.fill();
          if (!dark) { g.strokeStyle = 'rgba(134,158,149,.7)'; g.lineWidth = 1; g.stroke(); }
          continue;
        }
        var hit = Math.min(1, s.t / .09), melt = Math.max(0, (s.t - s.hold) / s.life);
        if (melt >= 1 || s.y > H + 60) { glass.splice(i, 1); continue; }
        if (s.t > s.hold) { s.v = Math.min(46, s.v + dt * 26); s.y += s.v * dt; }
        var r = s.r * (.55 + .45 * hit) * (1 - .45 * melt), sy = 1 + melt * .5;
        g.globalAlpha = melt < .6 ? 1 : 1 - (melt - .6) / .4;
        g.fillStyle = dark ? '#A9C2B8' : 'rgba(118,144,134,.75)'; blob(s, s.x, s.y + Math.max(1.5, r * .09), r, sy);
        g.fillStyle = dark ? '#F6FAF8' : '#FFFFFF'; blob(s, s.x, s.y, r, sy);
      }
      g.globalAlpha = 1;
    }

    function onMove(e) { if (e.pointerType !== 'touch') kick(e.clientX, e.clientY); }
    function onTouch(e) { var p = e.touches && e.touches[0]; if (p) kick(p.clientX, p.clientY); }

    function frame(now) {
      if (dead) return;
      if (!on) { raf = 0; return; }   // hidden (a brand page): show() starts it again
      raf = requestAnimationFrame(frame);
      if (Date.now() >= opts.until) { stop(); return; }   // the tab was left open past the date
      var dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now;
      t += dt;
      var i, f, wind = Math.sin(t * .13) * 13 + Math.sin(t * .37) * 6;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);

      // on the light canvas white flakes need a cool shade to be seen
      var far = dark ? 'rgba(220,236,229,' : 'rgba(142,164,156,', near = dark ? 'rgba(246,250,248,' : 'rgba(158,178,171,';
      for (i = 0; i < flakes.length; i++) {
        f = flakes[i];
        f.y += f.vy * dt; f.x += (wind * f.z + Math.cos(t * f.sw + f.ph) * f.am * .6) * dt;
        if (f.x < -44) f.x = W + 40; else if (f.x > W + 44) f.x = -40;
        if (heap && heap.want && f.y > heap.y - heapTop(f.x) && f.y < heap.y && Math.abs(f.x - heap.x) < heap.w) { heap.h = Math.min(heap.max, heap.h + .25); flakes[i] = flake(false); continue; }
        if (f.y > top(Math.max(0, Math.min(W, f.x)))) { drop(f.x, f.r * .85); flakes[i] = flake(false); continue; }
        g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.283);
        g.fillStyle = (f.z > .6 ? near : far) + (dark ? .22 + f.z * .5 : .30 + f.z * .5) + ')';
        g.fill();
      }

      // the bank relaxes: steep sides slump, too much snow packs down, bare ground fills slowly
      for (i = 1; i < bank.length - 1; i++) {
        var lap = (bank[i - 1] + bank[i + 1]) / 2 - bank[i];
        bank[i] += lap * Math.min(1, dt * 5.5);
        var want = rest(i);
        bank[i] += bank[i] > want ? (want - bank[i]) * Math.min(1, dt * 1.6) : Math.min(want - bank[i], dt * .75);
      }
      bank[0] = bank[1]; bank[bank.length - 1] = bank[bank.length - 2];

      var box = aim && aim.box(), push = 0; hits *= Math.exp(-dt * 2.2);
      for (i = bits.length - 1; i >= 0; i--) {
        var b = bits[i];
        if (box && b.u && b.x > box.left && b.x < box.right && b.y > box.top && b.y < box.bottom) { b.u = 0; hits++; push += b.vx; b.vx *= -.25; b.vy *= .4; }
        b.vy += 430 * dt; if (b.vy > 105) b.vy += (105 - b.vy) * Math.min(1, dt * 7);   // light snow falls slowly
        b.vx *= 1 - Math.min(1, dt * 1.7);
        b.x += (b.vx + Math.sin(t * 5 + b.ph) * 11) * dt; b.y += b.vy * dt;
        if (heap && b.vy > 0 && b.y >= heap.y - heapTop(b.x) && b.y < heap.y + 6 && Math.abs(b.x - heap.x) < heap.w) { heap.h = Math.min(heap.max, heap.h + .10); bits.splice(i, 1); }
        else if (b.vy > 0 && b.y >= top(Math.max(0, Math.min(W, b.x)))) { drop(b.x, b.m * .5); bits.splice(i, 1); }
        else if (b.x < -30 || b.x > W + 30) bits.splice(i, 1);
      }

      if (hits > 5 && push) { hits = 0; aim.hit(push > 0 ? 1 : -1); }

      var line = function (lift) {
        g.beginPath(); g.moveTo(0, H);
        g.lineTo(0, H - bank[0] + lift);
        for (var k = 1; k < bank.length; k++) { var x0 = (k - 1) * COL, x1 = k * COL; g.quadraticCurveTo(x0, H - bank[k - 1] + lift, (x0 + x1) / 2, H - (bank[k - 1] + bank[k]) / 2 + lift); }
        g.lineTo(W + COL, H); g.closePath();
      };
      if (!dark) { line(-1.4); g.fillStyle = 'rgba(134,158,149,.55)'; g.fill(); }
      line(0);
      var gr = g.createLinearGradient(0, H - cap * 1.3, 0, H);
      if (dark) { gr.addColorStop(0, '#EEF5F2'); gr.addColorStop(1, '#A9C2B8'); } else { gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#DCE6E1'); }
      g.fillStyle = gr; g.fill();
      if (heap) {
        heap.h += (heap.want * heap.max * .8 > heap.h ? dt * 9 : 0) - (heap.want ? 0 : dt * 12);
        if (heap.h <= 0 && !heap.want) heap = null;
        else if (heap.h > .5) {
          g.beginPath(); g.moveTo(heap.x - heap.w, heap.y);
          for (var hx = -heap.w; hx <= heap.w; hx += 4) g.lineTo(heap.x + hx, heap.y - heapTop(heap.x + hx) * (1 + .10 * Math.sin(hx * .19)));
          g.lineTo(heap.x + heap.w, heap.y); g.closePath();
          var hg = g.createLinearGradient(0, heap.y - heap.max, 0, heap.y); hg.addColorStop(0, dark ? '#F6FAF8' : '#FFFFFF'); hg.addColorStop(1, dark ? '#BCD0C7' : '#DCE6E1');
          g.fillStyle = hg; g.fill(); if (!dark) { g.strokeStyle = 'rgba(134,158,149,.6)'; g.lineWidth = 1; g.stroke(); }
        }
      }
      g.fillStyle = dark ? 'rgba(246,250,248,.95)' : '#FFFFFF';
      g.strokeStyle = 'rgba(134,158,149,.7)'; g.lineWidth = .8;
      for (i = 0; i < bits.length; i++) { g.beginPath(); g.arc(bits[i].x, bits[i].y, bits[i].r, 0, 6.283); g.fill(); if (!dark) g.stroke(); }
      if (glass.length) drawGlass(dt);
    }

    function stop() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchmove', onTouch);
      if (c.parentNode) c.parentNode.removeChild(c);
      if (opts.onStop) opts.onStop();
    }
    size();
    window.addEventListener('resize', size);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    raf = requestAnimationFrame(frame);
    return {
      stop: stop,
      theme: function (d) { dark = !!d; },
      kick: kickAt, toss: tossAt, step: stepAt, splat: splat, aim: function (o) { aim = o; },
      heap: function (o) { if (o) heap = { x: o.x, y: o.y, w: o.w, max: o.h, h: 0, want: 1 }; else if (heap) heap.want = 0; },
      show: function (v) { if (dead) return; on = v; c.style.display = v ? '' : 'none'; if (v && !raf) raf = requestAnimationFrame(frame); },
      // for checks: how much snow lies on the ground, and how much is in the air after a kick
      stats: function () { return { ground: bank.reduce(function (a, b) { return a + b; }, 0), airborne: bits.length, glass: glass.map(function (s) { return [Math.round(s.x), Math.round(s.y)]; }), heap: heap && heap.h, flakes: flakes.length, bank: bank.slice() }; }
    };
  }

  window.Snow = { start: start };
})();
