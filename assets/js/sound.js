/* Sound (owner, 2026-12-24): one AudioContext for two things.
   - click: a short iOS-like tick on every control. Synthesised once into a buffer, so it plays the moment it is asked
     for and needs no file.
   - music: assets/audio/ambient.mp3 through a gain node. The gain matters: iPhones ignore audio.volume, so without it
     the track played there at full level.
   Browsers allow sound only after the visitor touches the page. A finger's pointerdown does not count, the end of the
   touch does, so unlocking keeps trying until play() is really accepted.
   Usage: SiteSound.mount({ button, viewer, lang: function () { return 'en' | 'ar'; } }) -> { relabel, stats }. */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext, ctx = null, tick = null, out = null, ticks = 0;
  var CLICK_VOL = .16, MUSIC_VOL = .20, SRC = 'assets/audio/ambient.mp3';   // the file itself is mastered at about -21 LUFS

  function context() {
    if (ctx || !AC) return ctx;
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { return null; }
    // the tick: a 3 ms contact (filtered noise) on a small body that falls from 2.1 to 1.1 kHz; gone after 26 ms
    var sr = ctx.sampleRate, n = Math.round(sr * .034), d, ph = 0, low = 0, i;
    tick = ctx.createBuffer(1, n, sr); d = tick.getChannelData(0);
    for (i = 0; i < n; i++) {
      var t = i / sr, f = 1100 + 1000 * Math.exp(-t * 260);
      ph += 2 * Math.PI * f / sr;
      low += ((Math.random() * 2 - 1) - low) * .55;
      d[i] = (Math.sin(ph) * Math.exp(-t * 210) * .72 + low * Math.exp(-t * 950) * .55) * Math.min(1, t / .0004) * Math.min(1, (n - i) / (sr * .004));
    }
    out = ctx.createGain(); out.gain.value = CLICK_VOL; out.connect(ctx.destination);
    return ctx;
  }
  function wake() { var c = context(); if (c && c.state !== 'running' && c.resume) { var p = c.resume(); if (p && p.catch) p.catch(function () {}); } return c; }

  function click(soft) {
    var c = wake(); if (!c) return;
    var s = c.createBufferSource(), g = c.createGain();
    s.buffer = tick; s.playbackRate.value = soft ? 1.12 : .98 + Math.random() * .04;
    g.gain.value = soft ? .6 : 1; s.connect(g); g.connect(out); s.start();
    ticks++;
  }
  var HIT = 'a[href], button, summary, label, select, [role="button"], [role="tab"], [data-open], input[type="checkbox"], input[type="radio"], input[type="range"], input[type="submit"]';
  document.addEventListener('click', function (e) {
    var el = e.isTrusted && e.target.closest && e.target.closest(HIT);
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    if (el.tagName === 'LABEL' && el.control && e.target !== el.control) return;   // its field sends its own click
    click(false);
  }, true);

  function mount(o) {
    var btn = o.button, viewer = o.viewer;
    if (!btn) return { relabel: function () {} };
    var audio = new Audio(), gain = null, want = true, unlocked = false, stopT = 0, asked = 0, begun = 0;
    audio.loop = true; audio.preload = 'none'; audio.src = SRC;
    try { want = localStorage.getItem('sound') !== 'off'; } catch (e) {}
    // the page first, then the music: its opening seconds are already here when the visitor makes the first move
    var preload = function () { if (want && audio.preload !== 'auto' && !unlocked) { audio.preload = 'auto'; audio.load(); } };
    if (document.readyState === 'complete') setTimeout(preload, 300); else window.addEventListener('load', function () { setTimeout(preload, 300); });

    function route() {   // element -> gain -> speakers, made inside the first gesture
      if (gain) return;
      var c = wake();
      if (!c) { audio.volume = MUSIC_VOL; return; }
      try { gain = c.createGain(); gain.gain.value = 0; c.createMediaElementSource(audio).connect(gain); gain.connect(c.destination); }
      catch (e) { gain = null; audio.volume = MUSIC_VOL; }
    }
    function level(v, tau) {
      if (!gain) return;
      var now = ctx.currentTime; gain.gain.cancelScheduledValues(now); gain.gain.setTargetAtTime(v, now, tau);
    }
    function blocked() { return document.hidden || (viewer && !viewer.hidden); }
    function sync() {
      if (!unlocked) return;
      clearTimeout(stopT);
      if (want && !blocked()) {
        wake();
        var p = audio.play(); if (p && p.catch) p.catch(function () {});
        level(MUSIC_VOL, .16);   // heard at once, settled in half a second: no click, no long fade
      } else { level(0, .1); stopT = setTimeout(function () { audio.pause(); }, gain ? 420 : 0); }
    }
    function chrome() {
      var ar = o.lang() === 'ar', on = want;
      btn.classList.toggle('is-on', on && unlocked && !audio.paused);
      var label = ar ? (on ? 'اقفل الموسيقى' : 'شغّل الموسيقى') : (on ? 'Mute music' : 'Play music');
      btn.setAttribute('aria-label', label); btn.setAttribute('title', label); btn.setAttribute('aria-pressed', String(on));
    }
    audio.addEventListener('playing', function () { if (!begun) begun = performance.now(); chrome(); });
    audio.addEventListener('pause', chrome);
    audio.addEventListener('error', function () { btn.hidden = true; });
    var EV = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
    function done() { unlocked = true; EV.forEach(function (ev) { document.removeEventListener(ev, unlock, true); }); sync(); chrome(); }
    function unlock(e) {
      if (unlocked) return;
      if (e.type === 'keydown' && /^(Escape|Tab|Shift|Control|Alt|Meta)$/.test(e.key)) return;   // these do not unlock sound
      if (e.target && e.target.closest && e.target.closest('#soundBtn')) return;   // the button handles itself
      wake();
      if (!want) return;
      if (!asked) asked = performance.now();
      route(); level(MUSIC_VOL, .16);
      var p = audio.play();
      if (p && p.then) p.then(function () { if (!unlocked) done(); }, function () {});   // refused: the next event tries again
      else done();
    }
    EV.forEach(function (ev) { document.addEventListener(ev, unlock, true); });
    btn.addEventListener('click', function () {
      want = !(want && unlocked && !audio.paused);
      try { localStorage.setItem('sound', want ? 'on' : 'off'); } catch (e) {}
      if (!asked) asked = performance.now();
      route();
      if (unlocked) sync(); else done();
      chrome();
    });
    document.addEventListener('visibilitychange', sync);
    if (viewer && window.MutationObserver) new MutationObserver(sync).observe(viewer, { attributes: true, attributeFilter: ['hidden'] });
    btn.hidden = false; chrome();
    return {
      relabel: chrome,
      stats: function () { return { ticks: ticks, state: ctx && ctx.state, playing: !audio.paused, at: audio.currentTime, gain: gain && gain.gain.value, delay: begun ? Math.round(begun - asked) : null, ready: audio.readyState }; }
    };
  }
  window.SiteSound = { mount: mount, click: click };
})();
