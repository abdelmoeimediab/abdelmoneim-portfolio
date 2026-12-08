/* The rig (#/rig): a flat-shaded 3D PC case built from simple shapes with Three.js (loaded only on this page).
   Drag turns it, pointing at a part names it, clicking a part flies the camera inside and pulls the part out.
   window.RigScene.mount(el, opts) resolves to { focus(part), hover(part), reset(), destroy() } or rejects
   when WebGL or the module cannot load (the page then keeps its spec sheet). */
(function () {
  'use strict';
  var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

  // Camera framing per part: where the camera sits and what it looks at (case space, metres-ish).
  var VIEWS = {
    whole: { cam: [7.6, 2.2, 5.4], at: [0, 0.15, -0.2] },
    gpu:   { cam: [5.6, 0.2, 3.6], at: [0.4, -0.45, -0.3] },
    cpu:   { cam: [4.4, 2.5, 2.2], at: [-0.35, 1.25, -0.6] },
    ram:   { cam: [3.9, 2.1, 2.9], at: [-0.55, 1.25, 0.15] },
    ssd:   { cam: [3.5, 1.1, 1.8], at: [-0.8, 0.32, -0.65] },
    board: { cam: [5.2, 1.2, 2.6], at: [-0.95, 0.5, -0.5] }
  };
  // How far each part slides out of the case (along +x, towards the open side) when it is selected.
  var PULL = { gpu: 0.55, cpu: 0.45, ram: 0.32, ssd: 0.38, board: 0 };

  function mount(el, opts) {
    opts = opts || {};
    var G = window.gsap;
    var test = document.createElement('canvas');
    if (!(test.getContext('webgl2') || test.getContext('webgl'))) return Promise.reject(new Error('no webgl'));

    return import(THREE_URL).then(function (THREE) {
      var reduce = !!opts.reduce;
      var col = opts.colors;   // { shell, inner, board, part, metal, accent, dark }
      var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);
      renderer.domElement.className = 'rig__gl';

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      var look = new THREE.Vector3();
      var v0 = VIEWS.whole;
      camera.position.fromArray(v0.cam); look.fromArray(v0.at); camera.lookAt(look);

      scene.add(new THREE.HemisphereLight(0xffffff, col.dark ? 0x0c1210 : 0xb8b3a6, col.dark ? 1.4 : 1.9));
      var key = new THREE.DirectionalLight(0xffffff, col.dark ? 1.6 : 1.5); key.position.set(6, 8, 7); scene.add(key);
      var rim = new THREE.DirectionalLight(new THREE.Color(col.accent), col.dark ? 1.1 : .5); rim.position.set(-4, 3, -6); scene.add(rim);

      var rig = new THREE.Group();          // turned by dragging
      scene.add(rig);
      var parts = {};                        // part id -> { group, meshes, home }
      var mats = [];

      function mat(hex, extra) {
        var m = new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(hex), roughness: .78, metalness: .05, flatShading: true }, extra || {}));
        mats.push(m);
        return m;
      }
      function box(w, h, d, m, x, y, z, parent) {
        var mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
        mesh.position.set(x, y, z);
        (parent || rig).add(mesh);
        return mesh;
      }
      function disc(r, depth, m, x, y, z, axis, parent) {
        var mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth, 28), m);
        if (axis === 'x') mesh.rotation.z = Math.PI / 2; else if (axis === 'z') mesh.rotation.x = Math.PI / 2;
        mesh.position.set(x, y, z);
        (parent || rig).add(mesh);
        return mesh;
      }
      function part(id) {
        var g = new THREE.Group();
        rig.add(g);
        parts[id] = { group: g, home: 0 };
        return g;
      }

      // ---- the case: open towards +x, front at +z ----
      var shell = mat(col.shell), inner = mat(col.inner), metal = mat(col.metal);
      var accent = mat(col.accent, col.dark ? { emissive: new THREE.Color(col.accent), emissiveIntensity: .55 } : {});
      var W = 2.1, H = 4.6, D = 4.4, T = .08;
      box(T, H, D, shell, -W / 2, 0, 0);                 // far side panel
      box(W, T, D, shell, 0, H / 2, 0);                  // top
      box(W, T, D, shell, 0, -H / 2, 0);                 // bottom
      box(W, H, T, shell, 0, 0, D / 2);                  // front
      box(W, H, T, shell, 0, 0, -D / 2);                 // rear
      box(.06, H, .06, metal, W / 2, 0, D / 2);          // open-side frame edges
      box(.06, H, .06, metal, W / 2, 0, -D / 2);
      box(.06, .06, D, metal, W / 2, H / 2, 0);
      box(.06, .06, D, metal, W / 2, -H / 2, 0);
      box(W - .2, .95, D - .2, inner, .05, -H / 2 + .55, 0);    // PSU shroud
      [1.25, 0, -1.25].forEach(function (y) {                     // front intake fans
        disc(.52, .08, inner, 0, y + .35, D / 2 - .12, 'z');
        disc(.5, .1, accent, 0, y + .35, D / 2 - .14, 'z').scale.set(1, 1, 1);
        disc(.42, .12, inner, 0, y + .35, D / 2 - .15, 'z');
      });
      disc(.48, .1, inner, -.1, 1.35, -D / 2 + .12, 'z');         // rear exhaust fan

      // ---- motherboard ----
      var board = part('board');
      box(.06, 3.1, 2.5, mat(col.board), -W / 2 + .12, .5, -.55, board);
      box(.1, .5, .35, metal, -W / 2 + .17, 1.75, -1.6, board);   // VRM heatsink
      box(.1, .35, 1.2, metal, -W / 2 + .17, -.8, -.4, board);    // chipset strip
      box(.08, .06, 1.7, accent, -W / 2 + .17, -.05, -.3, board); // PCIe slot

      // ---- CPU and tower cooler ----
      var cpu = part('cpu');
      var bx = -W / 2 + .15;
      box(.06, .5, .5, metal, bx + .03, 1.25, -.6, cpu);                       // CPU under the cooler
      for (var f = 0; f < 9; f++) box(.95, 1.15, .035, mat(col.part), bx + .62, 1.25, -.88 + f * .07, cpu);  // fins
      box(.95, .08, .62, metal, bx + .62, 1.86, -.6, cpu);                     // top cap
      disc(.55, .12, mat(col.dark ? col.inner : col.board), bx + .62, 1.25, -.18, 'z', cpu);   // fan frame
      disc(.44, .14, accent, bx + .62, 1.25, -.17, 'z', cpu);                  // fan ring

      // ---- RAM: four sticks ----
      var ram = part('ram');
      for (var r = 0; r < 4; r++) {
        var zs = .12 + r * .11;
        box(.32, 1.3, .045, mat(col.board), bx + .19, 1.2, zs, ram);
        box(.05, 1.3, .05, accent, bx + .37, 1.2, zs, ram);                     // light bar on top
      }

      // ---- NVMe drive under the cooler ----
      var ssd = part('ssd');
      box(.05, .24, .85, mat(col.part), bx + .06, .32, -.65, ssd);
      box(.07, .2, .5, metal, bx + .1, .32, -.55, ssd);                        // heatsink

      // ---- graphics card: plugs into the board, reaches out towards the open side ----
      var gpu = part('gpu');
      box(1.35, .62, 3.05, mat(col.board), bx + .75, -.42, -.35, gpu);         // body
      box(1.37, .1, 3.07, metal, bx + .75, -.08, -.35, gpu);                   // backplate edge
      box(.06, .5, 2.6, accent, bx + 1.44, -.42, -.3, gpu);                    // light bar on the visible edge
      [-.95, -.05, .85].forEach(function (z) {                                  // three fans underneath
        disc(.4, .06, inner, bx + .75, -.75, z, null, gpu);
        disc(.33, .08, metal, bx + .75, -.76, z, null, gpu);
      });
      box(.1, .9, .06, metal, bx + .75, -.4, -D / 2 + .1, gpu);                // bracket

      // Tag every mesh with its part id for picking.
      Object.keys(parts).forEach(function (id) {
        parts[id].group.traverse(function (o) { if (o.isMesh) o.userData.part = id; });
      });
      // Each part gets its own material copies so hover can light one part only.
      Object.keys(parts).forEach(function (id) {
        var own = new Map();
        parts[id].group.traverse(function (o) {
          if (!o.isMesh) return;
          if (!own.has(o.material)) { var c = o.material.clone(); c.userData.base = c.emissive.clone(); c.userData.baseI = c.emissiveIntensity; own.set(o.material, c); mats.push(c); }
          o.material = own.get(o.material);
        });
        parts[id].mats = Array.from(own.values());
      });

      rig.rotation.y = .2;

      // ---- size ----
      function size() {
        var w = el.clientWidth, h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // narrow frames step back so the whole case still fits
        camera.fov = w / h < .9 ? 40 : 30;
        camera.updateProjectionMatrix();
      }
      var ro = new ResizeObserver(size); ro.observe(el); size();

      // ---- picking ----
      var ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), hovered = null, selected = null, forced = null;
      var pickables = [];
      Object.keys(parts).forEach(function (id) { parts[id].group.traverse(function (o) { if (o.isMesh) pickables.push(o); }); });
      function pick(e) {
        var r = renderer.domElement.getBoundingClientRect();
        ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ptr, camera);
        var hit = ray.intersectObjects(pickables, false)[0];
        return hit ? hit.object.userData.part : null;
      }
      function light(id, on) {
        if (!id || !parts[id]) return;
        parts[id].mats.forEach(function (m) {
          var to = on ? { r: new THREE.Color(col.accent).r, g: new THREE.Color(col.accent).g, b: new THREE.Color(col.accent).b, i: col.dark ? .22 : .16 }
            : { r: m.userData.base.r, g: m.userData.base.g, b: m.userData.base.b, i: m.userData.baseI };
          if (on) m.emissive.setRGB(to.r, to.g, to.b); else m.emissive.copy(m.userData.base);
          if (G && !reduce) G.to(m, { emissiveIntensity: to.i, duration: .3, overwrite: true }); else m.emissiveIntensity = to.i;
        });
      }
      function setHover(id) {
        if (id === hovered) return;
        if (hovered && hovered !== selected) light(hovered, false);
        hovered = id;
        if (id) light(id, true);
        renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
      }

      // ---- drag to turn ----
      var drag = null, turn = { y: rig.rotation.y, x: 0 }, idle = 0;
      var cv = renderer.domElement;
      cv.style.cursor = 'grab';
      cv.addEventListener('pointerdown', function (e) {
        drag = { x: e.clientX, y: e.clientY, ry: turn.y, rx: turn.x, moved: false, id: e.pointerId };
      });
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      function onMove(e) {
        if (drag && drag.id === e.pointerId) {
          var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
          if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 6) { drag.moved = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} }
          if (drag.moved) {
            turn.y = Math.max(-1.25, Math.min(.9, drag.ry + dx * .006));
            turn.x = Math.max(-.25, Math.min(.3, drag.rx + dy * .003));
            idle = 0;
            if (opts.onHover) opts.onHover(null);
          }
          return;
        }
        if (e.target !== cv || e.pointerType === 'touch') return;
        var id = pick(e);
        setHover(id);
        if (opts.onHover) opts.onHover(id, e.clientX, e.clientY);
      }
      function onUp(e) {
        if (!drag || drag.id !== e.pointerId) return;
        var wasDrag = drag.moved;
        drag = null;
        if (wasDrag || e.target !== cv) return;
        var id = pick(e);
        if (id) { if (opts.onSelect) opts.onSelect(id); }
        else if (selected && opts.onSelect) opts.onSelect(null);
      }
      cv.addEventListener('pointerleave', function () { if (!drag) { setHover(forced); if (opts.onHover) opts.onHover(null); } });

      // ---- camera moves ----
      var camTo = { x: v0.cam[0], y: v0.cam[1], z: v0.cam[2], ax: v0.at[0], ay: v0.at[1], az: v0.at[2] };
      function fly(view) {
        var v = VIEWS[view] || VIEWS.whole;
        var to = { x: v.cam[0], y: v.cam[1], z: v.cam[2], ax: v.at[0], ay: v.at[1], az: v.at[2] };
        if (G && !reduce) G.to(camTo, Object.assign({ duration: 1.3, ease: 'expo.inOut', overwrite: true }, to));
        else Object.assign(camTo, to);
      }
      function focus(id) {
        if (selected && parts[selected]) {
          light(selected, false);
          var g0 = parts[selected].group;
          if (G && !reduce) G.to(g0.position, { x: 0, duration: .7, ease: 'power3.inOut', overwrite: true }); else g0.position.x = 0;
        }
        selected = id && parts[id] ? id : null;
        // facing the open side makes the inside readable
        if (G && !reduce) G.to(turn, { y: selected ? 0 : .2, x: 0, duration: 1.1, ease: 'expo.inOut', overwrite: true }); else { turn.y = selected ? 0 : .2; turn.x = 0; }
        fly(selected || 'whole');
        if (selected) {
          light(selected, true);
          var g = parts[selected].group;
          if (G && !reduce) G.to(g.position, { x: PULL[selected] || 0, duration: 1, ease: 'expo.out', delay: .45, overwrite: true }); else g.position.x = PULL[selected] || 0;
        }
      }

      // ---- loop (paused while off screen) ----
      var visible = true, raf = 0, t0 = performance.now();
      var io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); });
      io.observe(el);
      function frame(now) {
        raf = 0;
        if (!visible) return;
        idle += 1;
        // a slow sway while nobody touches it (never with reduced motion, never while a part is open)
        var sway = (!reduce && !drag && !selected && idle > 90) ? Math.sin((now - t0) / 2600) * .12 : 0;
        rig.rotation.y += ((turn.y + sway) - rig.rotation.y) * .08;
        rig.rotation.x += (turn.x - rig.rotation.x) * .08;
        camera.position.set(camTo.x, camTo.y, camTo.z);
        look.set(camTo.ax, camTo.ay, camTo.az);
        camera.lookAt(look);
        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);

      return {
        focus: focus,
        hover: function (id) { forced = id; setHover(id); },
        reset: function () { focus(null); },
        destroy: function () {
          cancelAnimationFrame(raf); visible = false;
          io.disconnect(); ro.disconnect();
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          scene.traverse(function (o) { if (o.isMesh) o.geometry.dispose(); });
          mats.forEach(function (m) { m.dispose(); });
          renderer.dispose();
          if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      };
    });
  }

  window.RigScene = { mount: mount };
})();
