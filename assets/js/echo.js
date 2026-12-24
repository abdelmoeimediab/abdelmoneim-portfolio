/* Cursor echo (owner, 2026-12-24), mouse only. Seven thin rings follow the pointer one behind the other, each on its own
   spring, so a quick move leaves an echo and stopping lets them run back into the pointer and fade out. They never take a
   click, and they step back while a labelled cursor (Play / Open / Drag) is up or the pointer is on the hologram, whose own
   brush is already answering there. Colours come from the page's tokens, so an open brand page has its own echo.
   Drawn only while there is something to see. */
(function () {
  'use strict';
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var N = 7, box = document.createElement('div'), rings = [], i;
  box.className = 'echo'; box.setAttribute('aria-hidden', 'true');
  for (i = 0; i < N; i++) { var r = document.createElement('i'); r.style.setProperty('--k', i / (N - 1)); box.appendChild(r); rings.push({ el: r, x: 0, y: 0, vx: 0, vy: 0 }); }
  document.body.appendChild(box);
  var mx = 0, my = 0, seen = false, raf = 0, prev = 0, energy = 0, calm = 1, over = null;
  function wake() { if (!raf) { prev = performance.now(); raf = requestAnimationFrame(frame); } }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    if (!seen) { seen = true; rings.forEach(function (r) { r.x = e.clientX; r.y = e.clientY; r.vx = r.vy = 0; }); }
    mx = e.clientX; my = e.clientY; over = e.target; wake();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { seen = false; energy = 0; });
  function frame(now) {
    var dt = Math.min(.033, (now - prev) / 1000 || .016); prev = now;
    var tx = mx, ty = my, far = 0;
    rings.forEach(function (r, k) {
      var K = 620 - k * 52, C = 2 * Math.sqrt(K) * .86;   // a touch under critical: the tail overshoots by a hair
      for (var s = 0; s < 2; s++) { var h = dt / 2; r.vx += ((tx - r.x) * K - r.vx * C) * h; r.vy += ((ty - r.y) * K - r.vy * C) * h; r.x += r.vx * h; r.y += r.vy * h; }
      tx = r.x; ty = r.y;
      far = Math.max(far, Math.hypot(r.x - mx, r.y - my));
    });
    var want = Math.min(1, Math.max(0, far - 5) / 70);
    energy += (want - energy) * Math.min(1, dt * (want > energy ? 16 : 7));
    var quiet = document.getElementById('cursor').classList.contains('is-label') ? 0 : over && over.closest && over.closest('#hero') ? .55 : 1;
    calm += (quiet - calm) * Math.min(1, dt * 10);
    rings.forEach(function (r, k) {
      var q = k / (N - 1), sc = (1 - q * .62) * (.55 + .45 * energy);
      r.el.style.transform = 'translate(' + r.x.toFixed(1) + 'px,' + r.y.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
      r.el.style.opacity = (energy * calm * (.8 - q * .56)).toFixed(3);
    });
    if (energy < .004 && far < 1) { raf = 0; rings.forEach(function (r) { r.el.style.opacity = 0; }); return; }
    raf = requestAnimationFrame(frame);
  }
  window.__echo = function () { return { energy: energy, running: !!raf }; };
})();
