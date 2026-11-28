/* Udaykaran Singh portfolio. Sections: helpers, theme, petals, parallax, reveal, cursor, roles, transitions and router, contact form, figurines (three.js).
   Own character art: add image paths to CONFIG.customArt, e.g. { shinobi: 'art/shinobi.png' }, and that image replaces the 3D figurine. */
(function () {
  'use strict';
  var CONFIG = { customArt: {} };
  var FIGURES = {
    shinobi: { name: 'Shadow Shinobi', cls: 'Class: Computer Vision', quote: '“Quiet hands, careful work.”' },
    blade: { name: 'Soul Blade', cls: 'Class: Deep Learning', quote: '“Carry something big, and carry it well.”' },
    guardian: { name: 'Colossus Guardian', cls: 'Class: Algorithms and DSA', quote: '“Steady steps carry heavy things.”' }
  };
  var d = document, root = d.documentElement;
  root.classList.add('js');
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mqDark = window.matchMedia('(prefers-color-scheme: dark)');
  function reduced() { return mqReduce.matches; }
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function listen(mq, fn) { if (mq.addEventListener) mq.addEventListener('change', fn); else if (mq.addListener) mq.addListener(fn); }

  /* theme */
  var KEY = 'us-theme', toggle = $('.theme-toggle');
  try { var saved = localStorage.getItem(KEY); if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved); } catch (e) {}
  function effective() { var a = root.getAttribute('data-theme'); return (a === 'dark' || a === 'light') ? a : (mqDark.matches ? 'dark' : 'light'); }
  function syncToggle() {
    if (!toggle) return;
    var m = effective();
    toggle.setAttribute('data-mode', m);
    toggle.setAttribute('aria-label', m === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  if (toggle) toggle.addEventListener('click', function () {
    var n = effective() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', n);
    try { localStorage.setItem(KEY, n); } catch (e) {}
    syncToggle();
  });
  listen(mqDark, syncToggle);
  syncToggle();

  /* floating petals (CSS) */
  function makePetals() {
    var box = $('.petals');
    if (!box || reduced() || box.childNodes.length) return;
    var n = window.innerWidth < 600 ? 9 : 16;
    for (var i = 0; i < n; i++) {
      var p = d.createElement('i');
      p.className = 'petal';
      p.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
      p.style.setProperty('--w', (10 + Math.random() * 10).toFixed(0) + 'px');
      p.style.setProperty('--dur', (16 + Math.random() * 14).toFixed(1) + 's');
      p.style.setProperty('--delay', (-Math.random() * 28).toFixed(1) + 's');
      box.appendChild(p);
    }
  }
  makePetals();
  listen(mqReduce, function () { if (reduced()) { var b = $('.petals'); if (b) b.innerHTML = ''; } else makePetals(); });

  /* gentle parallax */
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (reduced() || ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.pageYOffset || 0;
      $$('[data-parallax]').forEach(function (el) {
        el.style.setProperty('--py', (-y * (parseFloat(el.getAttribute('data-parallax')) || 0.1)).toFixed(1) + 'px');
      });
      ticking = false;
    });
  }, { passive: true });

  /* scroll reveal and skill meters */
  var io = null;
  function initReveal() {
    var els = $$('.reveal:not(.is-in)');
    if (!('IntersectionObserver' in window) || reduced()) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* soft custom cursor */
  function initCursor() {
    if (reduced() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var dot = $('.cursor-dot'), ring = $('.cursor-ring');
    if (!dot || !ring) return;
    root.classList.add('has-cursor');
    var x = 0, y = 0, rx = 0, ry = 0, on = false;
    d.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      x = e.clientX; y = e.clientY;
      if (!on) { on = true; rx = x; ry = y; root.classList.add('cursor-on'); }
      dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      var t = e.target;
      ring.classList.toggle('is-hot', !!(t && t.closest && t.closest('a,button,select,input,textarea,canvas')));
    });
    d.documentElement.addEventListener('pointerleave', function () { root.classList.remove('cursor-on'); on = false; });
    (function tick() {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      requestAnimationFrame(tick);
    })();
  }

  /* rotating role titles */
  function initRoles() {
    var box = $('.roles');
    if (!box || reduced()) return;
    var items = $$('.role', box);
    if (items.length < 2) return;
    box.classList.add('rotating');
    var i = 0;
    items[0].classList.add('is-on');
    setInterval(function () {
      if (d.hidden) return;
      items[i].classList.remove('is-on');
      i = (i + 1) % items.length;
      items[i].classList.add('is-on');
    }, 2600);
  }

  /* petal-wipe transitions */
  var wipe = $('.wipe');
  function runWipe(mid) {
    if (!wipe || reduced()) { mid(); return; }
    wipe.classList.add('is-active');
    void wipe.offsetWidth;
    wipe.classList.add('is-in');
    setTimeout(function () {
      mid();
      wipe.classList.remove('is-in');
      wipe.classList.add('is-out');
      setTimeout(function () { wipe.classList.remove('is-active', 'is-out'); }, 540);
    }, 470);
  }

  /* router: one-page mode (data-view sections, #hash) or real multi-page mode */
  var viewEls = {};
  $$('[data-view]').forEach(function (el) { viewEls[el.getAttribute('data-view')] = el; });
  var spa = Object.keys(viewEls).length > 0, cur = null;
  var status = $('#route-status');
  var LABELS = { home: 'Home', projects: 'Projects', about: 'About', contact: 'Contact' };
  function setActive(name) {
    $$('.nav a, .brand').forEach(function (a) {
      if (a.getAttribute('data-go') === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function hashView() { var h = (location.hash || '').replace(/^#/, ''); return viewEls[h] ? h : null; }
  function showView(name, instant) {
    var next = viewEls[name];
    if (!next || name === cur) return;
    function swap() {
      Object.keys(viewEls).forEach(function (k) { viewEls[k].hidden = (k !== name); viewEls[k].classList.remove('is-entering'); });
      cur = name;
      setActive(name);
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      initStages(next);
      if (!instant) {
        next.classList.add('is-entering');
        var h = $('h1', next);
        if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} }
        if (status) status.textContent = (LABELS[name] || name) + ' page';
      }
    }
    if (instant) swap(); else runWipe(swap);
  }
  if (spa) {
    window.addEventListener('hashchange', function () { var v = hashView(); if (v) showView(v, false); });
    var skip = $('.skip-link');
    if (skip) skip.addEventListener('click', function (e) { e.preventDefault(); var m = $('#main'); if (m) m.focus({ preventScroll: false }); });
  } else {
    var pageEl = $('main[data-page]'), pageName = pageEl ? pageEl.getAttribute('data-page') : 'home';
    setActive(pageName);
    d.body.classList.add('page-enter');
    var flag = null;
    try { flag = sessionStorage.getItem('us-wipe'); sessionStorage.removeItem('us-wipe'); } catch (e) {}
    if (flag && wipe && !reduced()) {
      wipe.classList.add('is-active', 'is-in', 'is-instant');
      void wipe.offsetWidth;
      wipe.classList.remove('is-instant', 'is-in');
      wipe.classList.add('is-out');
      setTimeout(function () { wipe.classList.remove('is-active', 'is-out'); }, 560);
    }
    window.addEventListener('pageshow', function (e) { if (e.persisted && wipe) wipe.classList.remove('is-active', 'is-in', 'is-out'); });
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-go]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reduced() || !wipe) return;
      if (a.getAttribute('data-go') === pageName) return;
      e.preventDefault();
      var href = a.getAttribute('href');
      wipe.classList.add('is-active');
      void wipe.offsetWidth;
      wipe.classList.add('is-in');
      try { sessionStorage.setItem('us-wipe', '1'); } catch (err) {}
      setTimeout(function () { location.href = href; }, 460);
    });
  }

  /* contact: mission request form, copy buttons, shelf buttons */
  function copyText(text, cb) {
    function fallback() {
      var ta = d.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      d.body.appendChild(ta); ta.select();
      var ok = false; try { ok = d.execCommand('copy'); } catch (e) {}
      d.body.removeChild(ta); cb(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { cb(true); }, fallback);
    else fallback();
  }
  function initContact() {
    var form = $('#mission-form');
    if (!form) return;
    var name = $('#m-name'), type = $('#m-type'), msg = $('#m-msg'), prev = $('#m-preview'), st = $('#m-status');
    var TO = 'udaykaransingh1313@gmail.com';
    function build() {
      var n = name.value.trim(), t = type.value, m = msg.value.trim();
      return {
        subject: 'Mission Request: ' + t + (n ? ' (' + n + ')' : ''),
        body: 'Hi Udaykaran,\n\nMission type: ' + t + '\n\n' + (m || '[your message]') + '\n\nThanks,\n' + (n || '[your name]')
      };
    }
    function refresh() { var b = build(); prev.textContent = 'To: ' + TO + '\nSubject: ' + b.subject + '\n\n' + b.body; }
    [name, type, msg].forEach(function (el) { el.addEventListener('input', refresh); el.addEventListener('change', refresh); });
    refresh();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!name.value.trim() || !msg.value.trim()) { st.textContent = 'Please add your name and a short message first.'; (name.value.trim() ? msg : name).focus(); return; }
      var b = build(), a = d.createElement('a');
      a.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(b.subject) + '&body=' + encodeURIComponent(b.body);
      a.rel = 'noopener'; d.body.appendChild(a); a.click(); d.body.removeChild(a);
      st.textContent = 'If your email app did not open, copy the message below and send it to ' + TO + '.';
    });
    $$('[data-copy]').forEach(function (btn) {
      var label = btn.textContent;
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy') === 'preview' ? prev.textContent : btn.getAttribute('data-copy');
        copyText(text, function (ok) {
          btn.textContent = ok ? 'Copied' : 'Select and copy manually';
          setTimeout(function () { btn.textContent = label; }, 1800);
        });
      });
    });
  }
  function initShelfControls() {
    var host = $('.stage-shelf');
    if (!host) return;
    var btns = $$('.shelf-btn'), nm = $('#shelf-name'), cl = $('#shelf-class'), qt = $('#shelf-quote'), plate = $('.nameplate', host.parentNode), ids = ['shinobi', 'blade', 'guardian'], first = true;
    function mark(i) {
      btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      if (nm) nm.textContent = FIGURES[ids[i]].name;
      if (cl) cl.textContent = FIGURES[ids[i]].cls;
      if (qt) qt.textContent = FIGURES[ids[i]].quote;
      if (plate && !first && !reduced()) { plate.classList.remove('is-swap'); void plate.offsetWidth; plate.classList.add('is-swap'); }
      first = false;
    }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { if (host._stage) host._stage.select(i); mark(i); }); });
    host.addEventListener('figurineselect', function (e) { mark(e.detail.index); });
    mark(0);
  }

  /* ---------- three.js figurine builders (primitives, shared geometry and materials) ---------- */
  var T = window.THREE || null;
  var D2R = Math.PI / 180;
  var GC = {}, MC = {};
  function G(k, f) { return GC[k] || (GC[k] = f()); }
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  /* cached MeshStandardMaterial. r roughness, m metalness, e emissive, ei emissive intensity, env env-map strength */
  function mat(c, o) {
    o = o || {};
    var key = [c, o.r, o.m, o.e, o.ei, o.t, o.op, o.side, o.env].join('|');
    if (MC[key]) return MC[key];
    var m = new T.MeshStandardMaterial({ color: c, roughness: o.r == null ? 0.6 : o.r, metalness: o.m || 0, emissive: o.e || 0x000000, emissiveIntensity: o.ei == null ? 1 : o.ei, side: o.side || T.FrontSide, transparent: !!o.t, opacity: o.op == null ? 1 : o.op });
    m.envMapIntensity = (o.env == null ? 0.4 : o.env) * 0.55;
    if (o.t) m.depthWrite = false;
    return (MC[key] = m);
  }
  function basic(c, o) {
    o = o || {};
    var key = 'b|' + c + '|' + o.op;
    return MC[key] || (MC[key] = new T.MeshBasicMaterial({ color: c, transparent: o.op != null, opacity: o.op == null ? 1 : o.op, depthWrite: o.op == null }));
  }
  function shade(c, k) { var o = new T.Color(c); o.multiplyScalar(k); return o.getHex(); }
  function tint(c, k) { var o = new T.Color(c); o.lerp(new T.Color(0xffffff), k); return o.getHex(); }
  function mesh(g, m, x, y, z) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); return o; }
  function sph(r, m, x, y, z, sx, sy, sz) {
    var ws = r < 0.07 ? 8 : r < 0.2 ? 14 : 22, hs = Math.max(6, Math.round(ws * 0.7));
    var o = mesh(G('s' + r, function () { return new T.SphereGeometry(r, ws, hs); }), m, x, y, z);
    if (sx != null) o.scale.set(sx, sy, sz);
    return o;
  }
  function cyl(rt, rb, h, m, x, y, z, seg) { var s = seg || 24; return mesh(G('c' + [rt, rb, h, s], function () { return new T.CylinderGeometry(rt, rb, h, s); }), m, x, y, z); }
  function cone(r, h, m, x, y, z, seg) { var s = seg || 12; return mesh(G('n' + [r, h, s], function () { return new T.ConeGeometry(r, h, s); }), m, x, y, z); }
  function box(w, h, dp, m, x, y, z) { return mesh(G('x' + [w, h, dp], function () { return new T.BoxGeometry(w, h, dp); }), m, x, y, z); }
  function torus(R, tb, m, x, y, z, arc, seg) { var s = seg || 32; return mesh(G('t' + [R, tb, arc, s], function () { return new T.TorusGeometry(R, tb, 8, s, arc || Math.PI * 2); }), m, x, y, z); }
  function capsule(r, h, m) { var g = new T.Group(); g.add(cyl(r, r, h, m, 0, 0, 0, 16)); g.add(sph(r, m, 0, h / 2, 0)); g.add(sph(r, m, 0, -h / 2, 0)); return g; }
  function lathe(pts, m, seg) {
    var g = G('l' + JSON.stringify(pts) + seg, function () { return new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 36); });
    return new T.Mesh(g, m);
  }
  function rAt(pts, y) {
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      if ((y >= a[1] && y <= b[1]) || (y <= a[1] && y >= b[1])) { var u = (y - a[1]) / ((b[1] - a[1]) || 1); return a[0] + (b[0] - a[0]) * u; }
    }
    return pts[pts.length - 1][0];
  }
  /* a tapered, bent tube along +Y (bends toward +X): hair locks, spikes, ribbons, ponytail pieces */
  function taper(len, w0, w1, bend, flat) {
    return G('tp' + [len, w0, w1, bend, flat].join('_'), function () {
      var rad = 9, seg = 9, i, j, pos = [], idx = [];
      var curve = new T.QuadraticBezierCurve3(V(0, 0, 0), V(bend * len * 0.15, len * 0.6, 0), V(bend * len, len, 0));
      var fr = curve.computeFrenetFrames(seg, false);
      for (i = 0; i <= seg; i++) {
        var t = i / seg, P = curve.getPoint(t), r;
        if (w1 < 0.005) r = w0 * (1 - Math.pow(t, 1.8)) * (1 + 0.28 * Math.sin(Math.PI * Math.min(1, t * 1.3)));
        else r = (w0 + (w1 - w0) * t) * (1 + 0.07 * Math.sin(Math.PI * t));
        for (j = 0; j < rad; j++) {
          var a = j / rad * Math.PI * 2, cx = Math.cos(a) * r, sz = Math.sin(a) * r * flat, N = fr.normals[i], B = fr.binormals[i];
          pos.push(P.x + N.x * cx + B.x * sz, P.y + N.y * cx + B.y * sz, P.z + N.z * cx + B.z * sz);
        }
      }
      for (i = 0; i < seg; i++) for (j = 0; j < rad; j++) {
        var a0 = i * rad + j, b0 = i * rad + (j + 1) % rad, c0 = (i + 1) * rad + j, d0 = (i + 1) * rad + (j + 1) % rad;
        idx.push(a0, b0, c0, b0, d0, c0);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      return g;
    });
  }
  function lock(m, p, dir, len, w0, w1, bend, bdir, flat) {
    var o = new T.Mesh(taper(len, w0, w1, bend || 0, flat || 0.8), m), d = dir.clone().normalize();
    var q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d);
    if (bend && bdir) {
      var xq = V(1, 0, 0).applyQuaternion(q), zq = V(0, 0, 1).applyQuaternion(q), b = bdir.clone().addScaledVector(d, -bdir.dot(d));
      q.multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.atan2(-b.dot(zq), b.dot(xq))));
    }
    o.quaternion.copy(q); o.position.copy(p);
    return o;
  }
  /* point on a sphere: lat up from the equator, lon 0 = front, positive toward +x */
  function sp(lat, lon, r) { var cl = Math.cos(lat * D2R); return V(r * cl * Math.sin(lon * D2R), r * Math.sin(lat * D2R), r * cl * Math.cos(lon * D2R)); }
  /* a vertical cloth fold on a cone-ish torso */
  function fold(parent, m, ang, y0, len, w, R, flat) {
    var g = new T.Group(); g.position.set(Math.sin(ang) * R, y0, Math.cos(ang) * R * 0.92); g.rotation.y = ang;
    var o = new T.Mesh(taper(len, w, 0, 0, flat || 0.35), m); o.rotation.x = Math.PI - 0.2; g.add(o); parent.add(g);
    return g;
  }
  function surf(parent, x, y, R, push) {
    var z = Math.sqrt(Math.max(0.05, R * R - x * x - y * y)) + (push || 0);
    var g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.order = 'YXZ';
    g.rotation.y = Math.atan2(x, z);
    g.rotation.x = -Math.atan2(y, Math.sqrt(x * x + z * z));
    parent.add(g);
    return g;
  }
  /* faces: big glossy eyes (sclera, dark ring, iris, glow, pupil, 2 highlights, lash line, crease), brows, blush, nose, mouth, ears */
  function face(head, o) {
    var R = 0.9, eyes = [], ey = o.ey == null ? -0.1 : o.ey, k = o.es || 1, ex = o.ex || 0.36, skin = o.skin;
    var dark = mat(0x2b1d22, { r: 0.35, env: 0.6 }), white = basic(0xffffff);
    var sclera = mat(0xFFF9F3, { r: 0.25, env: 0.5 }), ring = mat(shade(o.iris, 0.38), { r: 0.3, env: 0.5 });
    var iris = mat(o.iris, { r: 0.28, env: 0.7 }), irisL = mat(tint(o.iris, 0.4), { r: 0.3, env: 0.5 }), pupil = mat(0x160f14, { r: 0.2, env: 0.7 });
    var crease = mat(shade(o.skinHex, 0.84), { r: 0.5 }), blush = mat(0xF59DB0, { r: 0.9, t: true, op: 0.55, env: 0 });
    [-1, 1].forEach(function (s) {
      var g = surf(head, s * ex, ey, R, -0.02), e = new T.Group(); e.scale.setScalar(k); g.add(e);
      e.add(sph(0.2, sclera, 0, 0, 0, 0.82, 1.08, 0.26));
      e.add(sph(0.178, ring, 0, -0.005, 0.012, 0.88, 1.12, 0.3));
      e.add(sph(0.15, iris, 0, -0.012, 0.028, 0.88, 1.1, 0.3));
      e.add(sph(0.1, irisL, 0, -0.075, 0.04, 1, 0.45, 0.25));
      e.add(sph(0.07, pupil, 0, -0.005, 0.05, 0.9, 1.2, 0.4));
      e.add(sph(0.045, white, 0.05, 0.08, 0.085, 1, 1, 0.5));
      e.add(sph(0.02, white, -0.045, -0.085, 0.085, 1, 1, 0.5));
      var lash = torus(0.185, 0.018, dark, 0, 0.004, 0.06, Math.PI, 20); lash.scale.set(0.88, 1.05, 0.4); e.add(lash);
      eyes.push(g);
      if (o.brow != null) { var b = surf(head, s * ex, ey + 0.38, R, 0.0); var bm = sph(0.1, o.hair, 0, 0, 0.0, 1.35, 0.26, 0.4); bm.rotation.z = s * o.brow; b.add(bm); }
      
      var ear = sph(0.15, skin, s * 0.9, -0.08, -0.02, 0.45, 1, 0.8); head.add(ear);
      head.add(sph(0.08, mat(0xF0B7B0, { r: 0.6 }), s * 0.93, -0.08, 0.0, 0.3, 0.9, 0.6));
    });
    var nose = surf(head, 0, ey - 0.2, R, -0.01); nose.add(sph(0.04, mat(shade(o.skinHex, 0.93), { r: 0.45 }), 0, 0, 0, 1, 0.8, 0.8));
    var m = surf(head, 0, ey - 0.35, R, -0.015);
    if (o.mouth === 'grin') {
      m.add(sph(0.075, mat(0x6A2A33, { r: 0.4 }), 0, -0.01, 0, 1.25, 0.75, 0.3));
      m.add(sph(0.04, mat(0xE88A9A, { r: 0.4 }), 0, -0.03, 0.02, 1.1, 0.5, 0.3));
      var gt = torus(0.09, 0.013, dark, 0, 0.03, 0.02, Math.PI * 0.9, 16); gt.rotation.z = Math.PI * 1.05; m.add(gt);
    } else {
      var t = torus(0.08, 0.014, dark, 0, 0.04, 0, Math.PI * 0.62, 16); t.rotation.z = Math.PI * 1.69; m.add(t);
    }
    return eyes;
  }
  /* head shell: cap, back piece, soft sheen band */
  function hairShell(head, m, top, sheenMat) {
    head.add(new T.Mesh(G('hc' + top, function () { return new T.SphereGeometry(0.955, 40, 24, 0, Math.PI * 2, 0, Math.PI * top); }), m));
    head.add(new T.Mesh(G('hb', function () { return new T.SphereGeometry(0.962, 36, 22, Math.PI * 0.8, Math.PI * 1.4, 0, Math.PI * 0.8); }), m));
    var sh = torus(0.955 * Math.sin(0.19 * Math.PI), 0.02, sheenMat || basic(0xffffff, { op: 0.16 }), 0, 0.955 * Math.cos(0.19 * Math.PI) + 0.005, 0, Math.PI * 1.1, 36);
    sh.rotation.x = Math.PI / 2; sh.rotation.z = Math.PI * 0.95; sh.scale.set(1, 1, 0.55); head.add(sh);
  }
  function figBase() { var root = new T.Group(), inner = new T.Group(); root.add(inner); return { root: root, inner: inner }; }
  function foot(inner, s, sole, upper, strap, x) {
    var so = cyl(0.22, 0.22, 0.06, sole, s * x, 0.03, 0.07, 24); so.scale.z = 1.45; inner.add(so);
    inner.add(sph(0.18, upper, s * x, 0.1, 0.07, 1, 0.55, 1.4));
    if (strap) { var st = torus(0.13, 0.022, strap, s * x, 0.14, 0.1, Math.PI, 14); st.rotation.x = 0.3; inner.add(st); }
  }
  function sakuraMon(m, c, r) {
    var g = new T.Group();
    for (var i = 0; i < 5; i++) { var a = i / 5 * Math.PI * 2; g.add(sph(r * 0.45, m, Math.sin(a) * r * 0.55, Math.cos(a) * r * 0.55, 0, 1, 1, 0.25)); }
    g.add(sph(r * 0.26, c, 0, 0, 0.02, 1, 1, 0.4));
    return g;
  }

  function buildShinobi() {
    var skinHex = 0xE6C2A4;
    var skin = mat(skinHex, { r: 0.38, env: 0.5 }), robe = mat(0x30366B, { r: 0.82, env: 0.12 }), robeD = mat(0x1F2450, { r: 0.85, env: 0.1 });
    var cream = mat(0xEADFCF, { r: 0.85, env: 0.1 }), sash = mat(0xC77952, { r: 0.7, env: 0.15 }), sashD = mat(0x8A4A2E, { r: 0.75, env: 0.1 });
    var hair = mat(0x201B30, { r: 0.3, env: 0.8, side: T.DoubleSide }), sak = mat(0xD8C6AE, { r: 0.6, env: 0.2 });
    var steel = mat(0xA6AEBB, { r: 0.22, m: 0.85, env: 1 }), brass = mat(0xD3AC66, { r: 0.3, m: 0.8, env: 0.9 });
    var sole = mat(0x2A2420, { r: 0.3, env: 0.6 }), dark = mat(0x2b1d22, { r: 0.5 });
    var b = figBase(), inner = b.inner, arms = [], bowTails = [];
    var P = [[0.78, 0.55], [0.76, 0.62], [0.71, 0.88], [0.64, 1.18], [0.56, 1.4], [0.36, 1.53], [0, 1.54]];
    /* legs: trousers, knee and ankle wraps, tabi socks, sandals with soles */
    [-1, 1].forEach(function (s) {
      inner.add(cyl(0.155, 0.175, 0.56, robeD, s * 0.23, 0.38, 0, 18));
      inner.add(cyl(0.188, 0.188, 0.09, cream, s * 0.23, 0.4, 0, 18));
      var kt = torus(0.19, 0.012, sashD, s * 0.23, 0.4, 0, null, 20); kt.rotation.x = Math.PI / 2; inner.add(kt);
      for (var q = 0; q < 3; q++) inner.add(cyl(0.172, 0.172, 0.045, cream, s * 0.23, 0.17 + q * 0.055, 0, 18));
      foot(inner, s, sole, cream, sashD, 0.23);
    });
    /* robe */
    var tor = lathe(P, robe, 40); tor.scale.z = 0.92; inner.add(tor);
    var hem = torus(0.77, 0.032, sak, 0, 0.56, 0, null, 40); hem.rotation.x = Math.PI / 2; hem.scale.y = 0.92; inner.add(hem);
    var hemD = torus(0.755, 0.02, sashD, 0, 0.62, 0, null, 40); hemD.rotation.x = Math.PI / 2; hemD.scale.y = 0.92; inner.add(hemD);
    [-1.05, -0.62, -0.28, 0.28, 0.62, 1.05, 2.3, 2.75, 3.5, 3.9].forEach(function (a, i) { fold(inner, robeD, a, 0.86, 0.22 + (i % 3) * 0.03, 0.045, rAt(P, 0.7) + 0.005); });
    /* sash with buckle, bow and tails */
    var sw = lathe([[0.605, 0.72], [0.625, 0.74], [0.625, 0.95], [0.6, 0.97]], sash, 40); sw.scale.z = 0.92; inner.add(sw);
    [0.72, 0.96].forEach(function (y) { var t = torus(0.615, 0.022, sashD, 0, y, 0, null, 40); t.rotation.x = Math.PI / 2; t.scale.y = 0.92; inner.add(t); });
    inner.add(box(0.2, 0.17, 0.04, brass, 0, 0.84, 0.6));
    inner.add(box(0.11, 0.08, 0.05, robeD, 0, 0.84, 0.615));
    [-1, 1].forEach(function (s) {
      var f = box(0.17, 0.64, 0.05, cream, s * 0.17, 1.24, 0.5); f.rotation.z = -s * 0.42; f.rotation.x = -0.2; inner.add(f);
      var tr = box(0.035, 0.64, 0.056, sash, s * 0.17 + s * 0.045 * Math.cos(0.42), 1.24 - 0.045 * Math.sin(0.42), 0.502); tr.rotation.z = -s * 0.42; tr.rotation.x = -0.2; inner.add(tr);
      var a = new T.Group(); a.position.set(s * 0.62, 1.38, 0);
      var sl = capsule(0.19, 0.5, robe); sl.position.y = -0.32; a.add(sl);
      var seam = torus(0.192, 0.012, robeD, 0, -0.14, 0, null, 18); seam.rotation.x = Math.PI / 2; a.add(seam);
      a.add(cyl(0.2, 0.24, 0.15, cream, 0, -0.56, 0, 20));
      var ct = torus(0.235, 0.02, sak, 0, -0.635, 0, null, 20); ct.rotation.x = Math.PI / 2; a.add(ct);
      a.add(sph(0.115, skin, 0, -0.7, 0.04)); a.add(sph(0.05, skin, s * -0.09, -0.68, 0.1));
      inner.add(a); arms.push({ g: a, s: s });
      var bt = new T.Group(); bt.position.set(s * 0.1, 0.83, -0.66);
      var rb = new T.Mesh(taper(0.55, 0.09, 0.07, s * 0.1, 0.22), sash); rb.rotation.z = Math.PI; rb.rotation.x = 0.15; bt.add(rb); inner.add(bt); bowTails.push({ g: bt, s: s });
      inner.add(sph(0.13, sash, s * 0.15, 0.85, -0.64, 1.25, 0.8, 0.5));
    });
    inner.add(sph(0.09, sashD, 0, 0.85, -0.66, 1, 1, 0.8));
    var crest = cyl(0.16, 0.16, 0.02, sashD, 0, 1.12, -0.55, 24); crest.rotation.x = Math.PI / 2; inner.add(crest);
    inner.add(cyl(0.15, 0.17, 0.22, skin, 0, 1.55, 0, 16));
    /* head */
    var head = new T.Group(); head.position.set(0, 2.32, 0); inner.add(head);
    head.add(sph(0.9, skin, 0, 0, 0, 1.03, 1, 1));
    var eyes = face(head, { iris: 0x6B3226, es: 1.2, brow: 0.1, hair: hair, mouth: 'smile', skin: skin, skinHex: skinHex });
    hairShell(head, hair, 0.37);
    /* fringe: swept locks over the forehead */
    [[-46, 62, 0.62, 0.17, 0.5], [-28, 66, 0.7, 0.16, 0.45], [-10, 69, 0.58, 0.14, 0.35], [8, 69, 0.66, 0.15, -0.35], [26, 66, 0.74, 0.16, -0.45], [44, 62, 0.64, 0.17, -0.5], [-60, 56, 0.55, 0.15, 0.4], [60, 56, 0.58, 0.15, -0.4]].forEach(function (f) {
      var p = sp(f[1], f[0], 0.88), out = sp(f[1], f[0], 1), dir = out.clone().multiplyScalar(0.55).add(V(0, -0.9, 0.15));
      head.add(lock(hair, p, dir, f[2], f[3], 0, f[4], V(Math.sign(f[4]) * 1, -0.2, -0.5), 0.55));
    });
    /* side locks framing the face */
    [-1, 1].forEach(function (s) {
      head.add(lock(hair, sp(24, s * 70, 0.88), V(s * 0.25, -1, 0.3), 0.62, 0.15, 0, 0.12 * s, V(s, 0, 0.3), 0.5));
      head.add(lock(hair, sp(30, s * 82, 0.88), V(s * 0.35, -1, 0.05), 0.45, 0.12, 0, 0.15 * s, V(s, 0, 0), 0.5));
    });
    /* back layers */
    [-120, -90, -60, -30, 0, 30, 60, 90, 120].forEach(function (l, i) {
      var lon = 180 + l, p = sp(32 - (i % 2) * 14, lon, 0.88), out = sp(0, lon, 1);
      head.add(lock(hair, p, out.multiplyScalar(0.35).add(V(0, -1, 0)), 0.45 + (i % 3) * 0.08, 0.2, 0, 0.1, V(0, 0, 1), 0.7));
    });
    /* ponytail: tie, a few flowing segments, loose strands */
    var tail = new T.Group(); tail.position.set(0, 0.7, -0.78); tail.rotation.x = 0.65; head.add(tail);
    var segs = [], prev = tail, widths = [0.26, 0.24, 0.2, 0.15, 0.0], lens = [0.5, 0.5, 0.5, 0.5];
    for (var si = 0; si < 4; si++) {
      var sg = new T.Group(); if (si) sg.position.y = -lens[si - 1] * 0.92; prev.add(sg);
      var tm = new T.Mesh(taper(lens[si], widths[si], widths[si + 1] || 0, 0, 0.85), hair); tm.rotation.z = Math.PI; sg.add(tm);
      if (si < 3) { [-1, 1].forEach(function (sd) { var th = new T.Mesh(taper(0.55, 0.075, 0, 0.2 * sd, 0.6), hair); th.rotation.z = Math.PI; th.rotation.x = sd * 0.0; th.position.set(sd * 0.12, -0.04, -0.03); th.rotation.y = sd * 0.5; sg.add(th); }); }
      segs.push(sg); prev = sg;
    }
    var tie = torus(0.2, 0.05, sak, 0, 0.02, 0, null, 20); tie.rotation.x = Math.PI / 2; tail.add(tie);
    tail.add(sph(0.07, sak, 0.2, 0.0, 0, 1, 1, 1));
    /* kunai on the sash */
    var kun = new T.Group(); kun.position.set(0.36, 0.86, 0.6); inner.add(kun);
    var kring = torus(0.065, 0.016, steel, 0, 0, 0, null, 18); kun.add(kring);
    kun.add(cyl(0.027, 0.027, 0.28, dark, 0, -0.17, 0, 10));
    for (var wq = 0; wq < 5; wq++) { var wb = torus(0.03, 0.009, cream, 0, -0.06 - wq * 0.052, 0, null, 10); wb.rotation.x = Math.PI / 2; kun.add(wb); }
    kun.add(box(0.2, 0.03, 0.06, steel, 0, -0.33, 0));
    var kl = new T.Mesh(G('kunaiBlade', function () { return new T.LatheGeometry([[0, -0.78], [0.02, -0.7], [0.07, -0.5], [0.095, -0.4], [0.07, -0.345], [0, -0.345]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 4); }), steel);
    kl.scale.z = 0.22; kl.rotation.y = Math.PI / 4; kun.add(kl);
    kun.add(box(0.012, 0.36, 0.02, mat(0xE8EDF5, { r: 0.15, m: 0.9, env: 1 }), 0, -0.57, 0.012));
    inner.add(sph(0.1, sash, 0.36, 0.88, 0.6, 1.2, 0.8, 0.6));
    return { root: b.root, inner: inner, head: head, headY: 2.32, eyes: eyes, halfW: 1.55, top: 3.4,
      upd: function (t) {
        arms.forEach(function (a) { a.g.rotation.z = a.s * (0.16 + 0.03 * Math.sin(t * 1.3 + a.s)); a.g.rotation.x = 0.02 * Math.sin(t * 1.1 + a.s * 2); });
        segs.forEach(function (sg, i) { sg.rotation.x = -0.28 - i * 0.0 + 0.1 * Math.sin(t * 1.5 - i * 0.7); sg.rotation.z = 0.12 * Math.sin(t * 1.0 - i * 0.55 + 1); });
        tail.rotation.x = 0.65 + 0.05 * Math.sin(t * 1.2);
        bowTails.forEach(function (x) { x.g.rotation.x = 0.1 * Math.sin(t * 1.4 + x.s); x.g.rotation.z = x.s * (0.12 + 0.05 * Math.sin(t * 1.1)); });
        kun.rotation.z = 0.1 * Math.sin(t * 1.5); kun.rotation.x = 0.04 * Math.sin(t * 1.2);
      } };
  }

  function buildBlade() {
    var skinHex = 0xE8C4A6;
    var skin = mat(skinHex, { r: 0.38, env: 0.5 }), robe = mat(0x2E2832, { r: 0.82, env: 0.12 }), robeL = mat(0x403848, { r: 0.85, env: 0.1 });
    var sakL = mat(0x8B8F6A, { r: 0.6, env: 0.2 }), sakD = mat(0x5E6246, { r: 0.65, env: 0.15 });
    var hA = mat(0xE7775A, { r: 0.3, env: 0.8, side: T.DoubleSide }), hB = mat(0xF0A45C, { r: 0.3, env: 0.8, side: T.DoubleSide });
    var cloth = mat(0xE3D3BC, { r: 0.92, env: 0.08 }), clothD = mat(0xC9B59A, { r: 0.92, env: 0.08 }), band = mat(0x6B4F3C, { r: 0.85, env: 0.08 });
    var boot = mat(0x3A2C33, { r: 0.25, env: 0.7 }), bootS = mat(0x7A5A48, { r: 0.4, env: 0.4 }), strap = mat(0x4A3B33, { r: 0.6, env: 0.2 });
    var steel = mat(0x9AA0AA, { r: 0.25, m: 0.8, env: 1 }), brass = mat(0xD3AC66, { r: 0.3, m: 0.8, env: 0.9 });
    var b = figBase(), inner = b.inner, arms = [], tails = [];
    var P = [[0.74, 0.52], [0.73, 0.6], [0.69, 0.88], [0.62, 1.18], [0.54, 1.4], [0.36, 1.52], [0, 1.53]];
    [-1, 1].forEach(function (s) {
      inner.add(cyl(0.2, 0.17, 0.44, robeL, s * 0.23, 0.42, 0, 18));
      var kw = cyl(0.212, 0.212, 0.08, cloth, s * 0.23, 0.46, 0, 18); inner.add(kw);
      inner.add(cyl(0.195, 0.215, 0.3, boot, s * 0.23, 0.2, 0, 18));
      inner.add(cyl(0.22, 0.22, 0.07, clothD, s * 0.23, 0.35, 0, 18));
      var so = cyl(0.225, 0.235, 0.07, bootS, s * 0.23, 0.035, 0.07, 24); so.scale.z = 1.45; inner.add(so);
      inner.add(sph(0.2, boot, s * 0.23, 0.11, 0.1, 1, 0.6, 1.4));
      var hl = torus(0.2, 0.014, sakD, s * 0.23, 0.065, 0.1, null, 24); hl.rotation.x = Math.PI / 2; hl.scale.y = 1.4; inner.add(hl);
    });
    var tor = lathe(P, robe, 40); tor.scale.z = 0.92; inner.add(tor);
    var hem = torus(0.735, 0.03, sakD, 0, 0.54, 0, null, 40); hem.rotation.x = Math.PI / 2; hem.scale.y = 0.92; inner.add(hem);
    [-1.0, -0.6, -0.25, 0.25, 0.6, 1.0, 2.4, 3.0, 3.6].forEach(function (a, i) { fold(inner, robeL, a, 0.82, 0.2 + (i % 3) * 0.04, 0.045, rAt(P, 0.68) + 0.005); });
    var sw = lathe([[0.575, 0.7], [0.62, 0.72], [0.62, 1.0], [0.57, 1.02]], sakL, 40); sw.scale.z = 0.92; inner.add(sw);
    [0.71, 1.01].forEach(function (y) { var t = torus(0.6, 0.02, sakD, 0, y, 0, null, 40); t.rotation.x = Math.PI / 2; t.scale.y = 0.92; inner.add(t); });
    var bu = torus(0.095, 0.022, brass, 0, 0.86, 0.6, null, 20); inner.add(bu); inner.add(box(0.03, 0.14, 0.03, brass, 0, 0.86, 0.6));
    /* chest strap (simple) */
    var cs = torus(0.55, 0.045, strap, 0, 1.12, 0, Math.PI * 1.35, 24); cs.rotation.set(Math.PI / 2, 0.55, 0.9); cs.scale.set(1, 0.92, 1.6); inner.add(cs);
    [-1, 1].forEach(function (s) {
      var f = box(0.15, 0.64, 0.045, sakD, s * 0.16, 1.24, 0.5); f.rotation.z = -s * 0.4; f.rotation.x = -0.2; inner.add(f);
      var f2 = box(0.15, 0.6, 0.05, sakL, s * 0.2, 1.2, 0.5); f2.rotation.z = -s * 0.4; f2.rotation.x = -0.2; f2.scale.x = 0.25; f2.position.x += s * 0.07; inner.add(f2);
      var a = new T.Group(); a.position.set(s * 0.61, 1.36, 0);
      var sl = capsule(0.18, 0.5, robe); sl.position.y = -0.32; a.add(sl);
      var seam = torus(0.182, 0.012, sakD, 0, -0.14, 0, null, 18); seam.rotation.x = Math.PI / 2; a.add(seam);
      a.add(cyl(0.2, 0.27, 0.17, sakL, 0, -0.58, 0, 20));
      var ct = torus(0.265, 0.02, sakD, 0, -0.665, 0, null, 20); ct.rotation.x = Math.PI / 2; a.add(ct);
      a.add(sph(0.115, skin, 0, -0.74, 0.04)); a.add(sph(0.05, skin, s * -0.09, -0.72, 0.1));
      inner.add(a); arms.push({ g: a, s: s, base: s > 0 ? 0.36 : 0.14 });
      var tl = new T.Group(); tl.position.set(s * 0.12, 0.78, -0.64);
      var rb = new T.Mesh(taper(0.6, 0.085, 0.07, s * 0.1, 0.22), sakD); rb.rotation.z = Math.PI; tl.add(rb); inner.add(tl); tails.push({ g: tl, s: s });
      inner.add(sph(0.13, sakD, s * 0.14, 0.88, -0.64, 1.3, 0.8, 0.5));
    });
    inner.add(sph(0.09, sakL, 0, 0.88, -0.66, 1, 1, 0.8));
    inner.add(cyl(0.15, 0.17, 0.22, skin, 0, 1.55, 0, 16));
    /* head */
    var head = new T.Group(); head.position.set(0, 2.32, 0); inner.add(head);
    head.add(sph(0.9, skin, 0, 0, 0, 1.03, 1, 1));
    var eyes = face(head, { iris: 0x9A5A22, es: 1.22, brow: 0.12, hair: hA, mouth: 'smile', skin: skin, skinHex: skinHex });
    hairShell(head, hA, 0.36, basic(0xFFE8C8, { op: 0.2 }));
    /* spikes: varied length and tilt */
    function spk(m, lat, lon, len, w, up, side, back) {
      var out = sp(lat, lon, 1), dir = out.clone().add(V(side || 0, up || 0, back || 0));
      head.add(lock(m, sp(lat, lon, 0.86), dir, len, w, 0, 0.3 * Math.sign(side || 0.01), V(Math.sign(side || 0.01), 0.3, -0.2), 0.8));
    }
    spk(hB, 80, 0, 1.0, 0.27, 0.9, 0.3, -0.5);
    [[70, 55, 0.85, 0.26, 0.6, 0.5, -0.3], [70, -55, 0.95, 0.27, 0.6, -0.5, -0.3], [64, 115, 0.8, 0.25, 0.4, 0.6, -0.5], [64, -115, 0.9, 0.26, 0.4, -0.6, -0.5], [66, 180, 0.95, 0.27, 0.5, 0.2, -0.8], [58, 150, 0.7, 0.22, 0.2, 0.4, -0.6], [58, -150, 0.78, 0.23, 0.2, -0.4, -0.6]].forEach(function (c, i) { spk(i % 2 ? hA : hB, c[0], c[1], c[2], c[3], c[4], c[5], c[6]); });
    [[56, -46, 0.7, 0.2], [58, -22, 0.82, 0.21], [60, 2, 0.64, 0.19], [58, 26, 0.78, 0.2], [56, 48, 0.66, 0.2]].forEach(function (c, i) {
      var dir = sp(c[0], c[1], 1).multiplyScalar(0.5).add(V((i - 2) * 0.12, -1, 0.2));
      head.add(lock(i % 2 ? hA : hB, sp(c[0], c[1], 0.88), dir, c[2], c[3], 0, 0.35 * (i < 2 ? 1 : -1), V(i < 2 ? 1 : -1, -0.2, -0.4), 0.6));
    });
    [-1, 1].forEach(function (s) {
      head.add(lock(hA, sp(24, s * 74, 0.88), V(s * 0.4, -1, 0.1), 0.6, 0.16, 0, 0.2 * s, V(s, 0, 0.2), 0.5));
      head.add(lock(hB, sp(36, s * 88, 0.88), V(s * 0.8, -0.5, -0.1), 0.6, 0.16, 0, 0.3 * s, V(s, 0.3, 0), 0.6));
    });
    [-120, -80, -40, 0, 40, 80, 120].forEach(function (l, i) {
      var lon = 180 + l; head.add(lock(i % 2 ? hA : hB, sp(30 - (i % 2) * 12, lon, 0.88), sp(0, lon, 1).multiplyScalar(0.8).add(V(0, -0.5, -0.1)), 0.5 + (i % 3) * 0.14, 0.19, 0, 0.1, V(0, 0, 1), 0.7));
    });
    /* cloth-wrapped blade on the back */
    var bl = new T.Group(); bl.position.set(0, 1.5, -1.05); bl.rotation.z = -0.85; inner.add(bl);
    bl.add(box(0.3, 2.6, 0.12, cloth, 0, -0.55, 0));
    var tip = cone(0.15, 0.3, cloth, 0, -1.99, 0, 4); tip.rotation.y = Math.PI / 4; tip.scale.set(1, 1, 0.4); bl.add(tip);
    for (var k = 0; k < 9; k++) { var wr = box(0.34, 0.07, 0.15, k % 2 ? band : clothD, 0, -1.75 + k * 0.26, 0); wr.rotation.z = 0.32; bl.add(wr); }
    var spine = box(0.03, 2.6, 0.15, clothD, 0.13, -0.55, 0); bl.add(spine);
    var flap = new T.Group(); flap.position.set(0.12, -1.55, 0.09);
    flap.add(new T.Mesh(taper(0.45, 0.05, 0.04, 0.2, 0.25), sakL)); flap.children[0].rotation.z = Math.PI; bl.add(flap);
    var guard = cyl(0.22, 0.22, 0.06, brass, 0, 0.78, 0, 28); guard.scale.z = 0.7; bl.add(guard);
    var gr = torus(0.22, 0.02, brass, 0, 0.78, 0, null, 28); gr.rotation.x = Math.PI / 2; gr.scale.y = 0.7; bl.add(gr);
    bl.add(cyl(0.07, 0.07, 0.56, band, 0, 1.08, 0, 12));
    for (var q = 0; q < 5; q++) { var hb = torus(0.073, 0.014, sakD, 0, 0.88 + q * 0.11, 0, null, 12); hb.rotation.x = Math.PI / 2; bl.add(hb); }
    bl.add(cyl(0.09, 0.075, 0.07, brass, 0, 1.4, 0, 14)); bl.add(sph(0.06, brass, 0, 1.46, 0));
    var tas = new T.Group(); tas.position.set(0.09, 1.42, 0); bl.add(tas);
    tas.add(torus(0.05, 0.01, sakD, 0, -0.03, 0, null, 12));
    for (var z = -1; z <= 1; z++) { var st = new T.Mesh(taper(0.34, 0.03, 0, 0, 1), sakD); st.rotation.z = Math.PI + z * 0.1; st.position.set(z * 0.025, -0.1, 0); tas.add(st); }
    tas.add(sph(0.045, sakL, 0, -0.1, 0));
    return { root: b.root, inner: inner, head: head, headY: 2.32, eyes: eyes, halfW: 1.8, top: 3.4,
      upd: function (t) {
        arms.forEach(function (a) { a.g.rotation.z = a.s * (a.base + 0.03 * Math.sin(t * 1.3 + a.s)); a.g.rotation.x = 0.02 * Math.sin(t * 1.1 + a.s * 2); });
        tails.forEach(function (x) { x.g.rotation.x = 0.1 * Math.sin(t * 1.5 + x.s); x.g.rotation.z = x.s * (0.12 + 0.04 * Math.sin(t * 1.1)); });
        flap.rotation.z = 0.18 * Math.sin(t * 1.8); flap.rotation.x = 0.1 * Math.sin(t * 1.3);
        tas.rotation.z = 0.2 * Math.sin(t * 1.6); tas.rotation.x = 0.1 * Math.sin(t * 1.2 + 1);
      } };
  }

  function rivets(parent, m, R, n, y, a0, a1, sy, sz) {
    for (var i = 0; i < n; i++) {
      var a = a0 + (a1 - a0) * (n === 1 ? 0.5 : i / (n - 1));
      var rv = sph(0.034, m, Math.sin(a) * R, y, Math.cos(a) * R * (sz || 1), 1, 1, 0.8); rv.rotation.y = a; parent.add(rv);
    }
  }
  function buildGuardian() {
    var plate = mat(0x8A827C, { r: 0.38, m: 0.12, env: 0.7 }), plateD = mat(0x5A524D, { r: 0.45, m: 0.12, env: 0.6 }), plateL = mat(0xB3A9A1, { r: 0.32, m: 0.15, env: 0.8 });
    var edge = mat(0xE2D8CF, { r: 0.2, m: 0.5, env: 1.1 }), rivet = mat(0x8A7F77, { r: 0.25, m: 0.6, env: 1 });
    var brown = mat(0x5B4636, { r: 0.55, env: 0.3 }), sak = mat(0xC77952, { r: 0.45, env: 0.4 }), brass = mat(0xD3AC66, { r: 0.3, m: 0.8, env: 0.9 });
    var glow = mat(0xFFC766, { r: 0.4, e: 0xFF9A2E, ei: 1.6 }), halo = new T.MeshBasicMaterial({ color: 0xFFD79A, transparent: true, opacity: 0.28, depthWrite: false });
    var sole = mat(0x3A302B, { r: 0.4, env: 0.4 });
    var b = figBase(), inner = b.inner, arms = [], puffs = [];
    [-1, 1].forEach(function (s) {
      inner.add(cyl(0.34, 0.38, 0.5, plateD, s * 0.46, 0.38, 0, 24));
      var kn = sph(0.3, plateL, s * 0.46, 0.5, 0.26, 1, 0.7, 0.7); inner.add(kn);
      var kr = torus(0.27, 0.025, edge, s * 0.46, 0.5, 0.28, null, 24); kr.scale.set(1, 0.7, 1); inner.add(kr);
      var ft = sph(0.5, plate, s * 0.46, 0.15, 0.12, 1, 0.4, 1.35); inner.add(ft);
      var so = cyl(0.5, 0.52, 0.07, sole, s * 0.46, 0.035, 0.12, 28); so.scale.z = 1.35; inner.add(so);
      var tr = torus(0.45, 0.03, edge, s * 0.46, 0.17, 0.14, null, 28); tr.rotation.x = Math.PI / 2; tr.scale.set(1, 1.3, 1); inner.add(tr);
      for (var q = -1; q <= 1; q++) inner.add(sph(0.09, plateL, s * 0.46 + q * 0.17, 0.12, 0.62, 1, 0.7, 0.8));
    });
    inner.add(sph(1, plate, 0, 1.2, 0, 1, 0.85, 0.82));
    /* waist plates and seams */
    for (var t = 0; t < 9; t++) { var a = t / 9 * Math.PI * 2, tp = box(0.4, 0.34, 0.05, plateD, Math.sin(a) * 0.86, 0.6, Math.cos(a) * 0.72); tp.rotation.y = a; tp.rotation.x = 0.0; inner.add(tp); }
    [0.95, 1.55].forEach(function (y, i) { var sm = torus(i ? 0.82 : 0.99, 0.022, plateD, 0, y, 0, null, 40); sm.rotation.x = Math.PI / 2; sm.scale.y = 0.82; inner.add(sm); });
    inner.add(sph(0.62, plateL, 0, 1.58, 0.6, 1.1, 0.5, 0.4));
    inner.add(sph(0.5, plateL, 0, 1.12, 0.68, 1.25, 0.42, 0.3));
    var cr = torus(0.58, 0.025, edge, 0, 1.58, 0.62, Math.PI, 28); cr.scale.set(1.05, 0.5, 0.45); inner.add(cr);
    var rv = new T.Group(); rv.position.set(0, 1.12, 0.0); inner.add(rv); rivets(rv, rivet, 0.72, 7, 0.1, -0.7, 0.7, 1, 0.98);
    var rv2 = new T.Group(); inner.add(rv2); rivets(rv2, rivet, 0.8, 5, 1.7, -0.6, 0.6, 1, 0.92);
    var beltG = new T.Group(); beltG.position.set(0, 0.8, 0); beltG.scale.z = 0.82;
    var belt = torus(0.9, 0.1, brown, 0, 0, 0, null, 40); belt.rotation.x = Math.PI / 2; beltG.add(belt); inner.add(beltG);
    var bk = cyl(0.15, 0.15, 0.05, brass, 0, 0.8, 0.77, 20); bk.rotation.x = Math.PI / 2; inner.add(bk);
    inner.add(sph(0.1, sak, 0, 0.8, 0.8, 1, 1, 0.5));
    [-1, 1].forEach(function (s) {
      var pd = sph(0.55, plate, s * 1.12, 1.85, 0, 1, 0.75, 1.05); inner.add(pd);
      for (var l = 0; l < 3; l++) { var lm = torus(0.5 - l * 0.02, 0.04, l % 2 ? plateD : plateL, s * 1.12, 1.67 - l * 0.1, 0, null, 28); lm.rotation.x = Math.PI / 2; lm.scale.set(1, 1.05, 1); inner.add(lm); }
      var rim = torus(0.52, 0.045, sak, s * 1.12, 1.46, 0, null, 28); rim.rotation.x = Math.PI / 2; rim.scale.set(1, 1.05, 1); inner.add(rim);
      var hl = torus(0.4, 0.016, edge, s * 1.12, 2.11, 0, Math.PI * 0.9, 24); hl.rotation.x = Math.PI / 2; hl.rotation.z = s > 0 ? 0.3 : Math.PI - 1.2; hl.scale.y = 1.0; inner.add(hl);
      var rg = new T.Group(); rg.position.set(s * 1.12, 1.96, 0); inner.add(rg); rivets(rg, rivet, 0.4, 5, 0.04, -1.4, 1.4, 1, 1);
      var a = new T.Group(); a.position.set(s * 1.1, 1.62, 0);
      a.add(cyl(0.3, 0.27, 0.8, plateD, 0, -0.45, 0, 20));
      var br = cyl(0.34, 0.36, 0.4, plate, 0, -0.95, 0, 20); a.add(br);
      [-0.78, -1.14].forEach(function (y) { var r = torus(0.35, 0.03, edge, 0, y, 0, null, 24); r.rotation.x = Math.PI / 2; a.add(r); });
      a.add(sph(0.36, plateL, 0, -1.28, 0.05));
      for (var f = -1; f <= 1; f++) a.add(sph(0.1, plate, f * 0.17, -1.48, 0.2, 1, 0.8, 1));
      inner.add(a); arms.push({ g: a, s: s });
    });
    var head = new T.Group(); head.position.set(0, 2.78, 0); inner.add(head);
    head.add(sph(0.8, plate, 0, 0, 0));
    head.add(sph(0.62, plateL, 0, -0.12, 0.42, 1, 0.85, 0.6));
    head.add(sph(0.5, plateD, 0, 0.2, 0.5, 1.2, 0.25, 0.5));
    var vr = torus(0.5, 0.025, edge, 0, 0.2, 0.52, Math.PI, 28); vr.scale.set(1.2, 0.3, 0.5); vr.rotation.z = Math.PI; head.add(vr);
    head.add(sph(0.3, plateD, 0, 0.76, -0.1, 0.35, 0.5, 1.9));
    head.add(sph(0.07, sak, 0, 0.52, 0.65, 1, 1, 0.5));
    for (var gq = -1; gq <= 1; gq++) head.add(box(0.035, 0.16, 0.04, plateD, gq * 0.1, -0.38, 0.72));
    var hrv = new T.Group(); head.add(hrv); rivets(hrv, rivet, 0.8, 6, 0.46, -1.0, 1.0, 1, 1);
    head.add(sph(0.5, mat(0x241E1B, { r: 0.3, env: 0.5 }), 0, -0.03, 0.5, 1.25, 0.34, 0.45));
    var eyes = [], eyeHalos = [];
    [-1, 1].forEach(function (s) {
      var e = sph(0.12, glow, s * 0.26, -0.03, 0.74, 1.15, 0.7, 0.35); head.add(e); eyes.push(e);
      var h = sph(0.22, halo, s * 0.26, -0.03, 0.76, 1.1, 0.8, 0.2); head.add(h); eyeHalos.push(h);
      var v = cyl(0.09, 0.09, 0.18, plateD, s * 0.78, -0.05, 0, 12); v.rotation.z = Math.PI / 2; head.add(v);
      head.add(sph(0.2, plateD, s * 0.74, 0.02, -0.05, 0.5, 1, 1));
      var er = torus(0.1, 0.018, edge, s * 0.76, -0.05, 0.0, null, 16); er.rotation.y = Math.PI / 2; head.add(er);
    });
    [[-0.75, 2.4, -0.25], [0.75, 2.4, -0.25], [0, 2.2, -0.85]].forEach(function (p, i) {
      for (var n = 0; n < 4; n++) {
        var m = new T.MeshBasicMaterial({ color: 0xFFF6EE, transparent: true, opacity: 0.4, depthWrite: false });
        var s = sph(0.2, m, p[0], p[1], p[2]); inner.add(s); puffs.push({ m: s, ox: p[0], oy: p[1], oz: p[2], off: n / 4 + i * 0.13 });
      }
    });
    function steam(t) {
      puffs.forEach(function (p) {
        var k = (t * 0.28 + p.off) % 1, e = k * k * (3 - 2 * k);
        p.m.position.set(p.ox + Math.sin(k * 5 + p.off * 9) * 0.12, p.oy + e * 1.2, p.oz);
        var sc = 0.5 + k * 1.4; p.m.scale.set(sc, sc, sc);
        p.m.material.opacity = 0.5 * (1 - k) * Math.min(1, k / 0.15);
      });
    }
    steam(1.3);
    return { root: b.root, inner: inner, head: head, headY: 2.78, eyes: eyes, halfW: 2.05, top: 3.7,
      upd: function (t) {
        arms.forEach(function (a) { a.g.rotation.z = a.s * (0.12 + 0.025 * Math.sin(t * 1.2 + a.s)); a.g.rotation.x = 0.02 * Math.sin(t * 1.0 + a.s); });
        var pl = 0.9 + 0.1 * Math.sin(t * 2); eyeHalos.forEach(function (h) { h.scale.set(1.1 * pl, 0.8 * pl, 0.2); });
        steam(t);
      } };
  }

  var BUILD = { shinobi: buildShinobi, blade: buildBlade, guardian: buildGuardian };

  /* ---------- stage: drag-rotate, keyboard, idle, shadow, pedestal ---------- */
  var shadowTex = null;
  function getShadowTex() {
    if (shadowTex) return shadowTex;
    var c = d.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(60,40,30,0.55)'); gr.addColorStop(0.6, 'rgba(60,40,30,0.18)'); gr.addColorStop(1, 'rgba(60,40,30,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    shadowTex = new T.CanvasTexture(c);
    return shadowTex;
  }
  function fallbackSVG(id) {
    var sk = '#E6C2A4', c = { shinobi: ['#30366B', '#201B30', '#6B3226'], blade: ['#2E2832', '#E7775A', '#9A5A22'], guardian: ['#A69A92', '#6E635C', '#FFEBC8'] }[id] || ['#6A4A36', '#3A281D', '#C77952'];
    var extra = id === 'shinobi' ? '<path d="M60 38c-14 14-18 40-12 66" fill="none" stroke="' + c[1] + '" stroke-width="9" stroke-linecap="round"/>' : id === 'blade' ? '<path d="M30 26l8-16 8 14 8-18 8 18 8-14 8 16z" fill="' + c[1] + '"/><rect x="74" y="20" width="9" height="78" rx="4" transform="rotate(25 78 60)" fill="#E3D3BC"/>' : '<path d="M30 112h60" stroke="#fff" stroke-opacity=".6" stroke-width="8" stroke-linecap="round"/>';
    return '<svg class="fb-fig" viewBox="0 0 120 150" role="img" aria-label="' + FIGURES[id].name + ' figurine illustration" xmlns="http://www.w3.org/2000/svg"><ellipse cx="60" cy="140" rx="40" ry="7" fill="#5B4636" opacity=".25"/><rect x="26" y="126" width="68" height="14" rx="7" fill="#8A6A52"/><g class="fb-sway"><path d="M36 124c0-30 8-48 24-48s24 18 24 48z" fill="' + c[0] + '"/>' + extra + '<circle cx="60" cy="50" r="30" fill="' + sk + '"/><path d="M30 46c2-22 16-28 30-28s28 6 30 28c-10-10-20-13-30-13S40 36 30 46z" fill="' + c[1] + '"/><circle cx="49" cy="54" r="4.5" fill="' + c[2] + '"/><circle cx="71" cy="54" r="4.5" fill="' + c[2] + '"/></g></svg>';
  }
  function setFallback(host, ids, note) {
    host.classList.add('is-fallback');
    var art = CONFIG.customArt;
    var inner = ids.map(function (id) {
      return art[id] ? '<img class="stage-art" src="' + art[id] + '" alt="' + FIGURES[id].name + ' character art">' : fallbackSVG(id);
    }).join('');
    host.innerHTML = '<div class="fb">' + inner + '</div>';
    if (note) host.setAttribute('data-note', note);
  }

  var allStages = [];
  function rng(seed) { var s = seed; return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
  function woodTex(kind) {
    var key = 'wood' + kind; if (MC[key]) return MC[key];
    var c = d.createElement('canvas'), w = 512, h = 256; c.width = w; c.height = h;
    var g = c.getContext('2d'), r = rng(kind === 'back' ? 7 : 3), i, x;
    g.fillStyle = kind === 'back' ? '#B08A68' : '#A87B58'; g.fillRect(0, 0, w, h);
    for (i = 0; i < 150; i++) {
      var y = r() * h, dark = r() < 0.6; g.strokeStyle = dark ? 'rgba(80,48,28,' + (0.05 + r() * 0.12) + ')' : 'rgba(255,230,196,' + (0.04 + r() * 0.08) + ')';
      g.lineWidth = 0.6 + r() * 2.2; g.beginPath(); g.moveTo(0, y);
      for (x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 2.5);
      g.stroke();
    }
    for (i = 0; i < 2; i++) { var kx = r() * w, ky = r() * h, gr = g.createRadialGradient(kx, ky, 1, kx, ky, 18); gr.addColorStop(0, 'rgba(70,40,22,.45)'); gr.addColorStop(1, 'rgba(70,40,22,0)'); g.fillStyle = gr; g.fillRect(kx - 20, ky - 20, 40, 40); }
    if (kind === 'back') { g.fillStyle = 'rgba(50,30,18,.5)'; for (i = 1; i < 4; i++) g.fillRect(i * w / 4 - 1.5, 0, 3, h); }
    var tx = new T.CanvasTexture(c); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 4;
    return (MC[key] = tx);
  }
  function makeEnv(renderer) {
    try {
      var es = new T.Scene(), g = new T.SphereGeometry(20, 24, 16), p = g.attributes.position, cols = [], i;
      for (i = 0; i < p.count; i++) {
        var y = p.getY(i) / 20, c = y > 0 ? [0.85 + 0.15 * y, 0.8 + 0.17 * y, 0.76 + 0.2 * y] : [0.5 + 0.35 * (1 + y), 0.38 + 0.4 * (1 + y), 0.34 + 0.42 * (1 + y)];
        cols.push(c[0], c[1], c[2]);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
      es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
      [[9, 7, 8, 10, 12, 5, 0xFFF1E0], [6, 10, -14, 4, 6, 2.5, 0xFFE2CC], [12, 3, 0, 14, -10, 3.5, 0xFFFFFF], [5, 8, 12, 3, -8, 2, 0xFFE6D2]].forEach(function (q) {
        var m = new T.Mesh(new T.PlaneGeometry(q[0], q[1]), new T.MeshBasicMaterial({ color: new T.Color(q[6]).multiplyScalar(q[5]), side: T.DoubleSide }));
        m.position.set(q[2], q[3], q[4]); m.lookAt(0, 0, 0); es.add(m);
      });
      var pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(es, 0.03);
      pm.dispose(); g.dispose();
      return rt.texture;
    } catch (e) { return null; }
  }
  function buildBase(acc) {
    var g = new T.Group();
    var lac = mat(0x2A2027, { r: 0.16, m: 0.15, env: 1 }), brass = mat(0xD9B26A, { r: 0.28, m: 0.85, env: 1 });
    g.add(lathe([[0, 0], [1.62, 0], [1.67, 0.03], [1.69, 0.08], [1.66, 0.15], [1.56, 0.2], [1.44, 0.235], [1.3, 0.255], [0, 0.265]], lac, 64));
    var rr = torus(1.4, 0.026, brass, 0, 0.255, 0, null, 64); rr.rotation.x = Math.PI / 2; g.add(rr);
    var al = torus(1.69, 0.014, acc, 0, 0.1, 0, null, 64); al.rotation.x = Math.PI / 2; g.add(al);
    return g;
  }
  var THEMES = {
    light: { hemi: 0.3, key: 0.75, fill: 0.28, rim: 0.8, back: 0x7C6656, plank: 0x9A8470, env: 1 },
    dark: { hemi: 0.3, key: 0.8, fill: 0.45, rim: 1.1, back: 0x5E4C40, plank: 0x7A6656, env: 0.85 }
  };

  function Stage(host) {
    var ids = (host.getAttribute('data-figs') || host.getAttribute('data-fig') || 'shinobi').split(',');
    this.host = host; this.ids = ids; this.idx = 0; this.visible = false; this.running = false; this.sw = null; this.lt = 0;
    this.shelf = host.classList.contains('stage-shelf');
    this.rot = 0; this.vel = 0; this.auto = !reduced(); this.t0 = performance.now(); this.drag = null; this.nextBlink = 2.5; this.blink = 0;
    var custom = ids.filter(function (id) { return CONFIG.customArt[id]; }).length === ids.length;
    if (custom || !T) { setFallback(host, ids.slice(0, 1)); return; }
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      if (!renderer.getContext()) throw new Error('no gl');
    } catch (e) { setFallback(host, ids.slice(0, 1)); return; }
    this.renderer = renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 600 ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    var cv = renderer.domElement;
    cv.setAttribute('tabindex', '0');
    cv.setAttribute('role', 'application');
    cv.setAttribute('aria-roledescription', '3D figurine viewer');
    cv.setAttribute('aria-label', (ids.length > 1 ? 'Figurine shelf' : FIGURES[ids[0]].name + ' figurine') + '. Use the left and right arrow keys to rotate. ' + (ids.length > 1 ? 'Press Enter to switch figurine.' : ''));
    host.innerHTML = ''; host.appendChild(cv);
    var scene = this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(30, 1, 0.1, 100);
    var env = makeEnv(renderer); if (env) scene.environment = env;
    this.L = {
      hemi: new T.HemisphereLight(0xFFF4E6, 0xB89A80, 0.5), key: new T.DirectionalLight(0xFFEBD8, 0.9),
      fill: new T.DirectionalLight(0xFFE2C8, 0.32), rim: new T.DirectionalLight(0xFFE0C4, 0.85)
    };
    this.L.key.position.set(3.5, 6, 5.5); this.L.fill.position.set(-5, 2.5, 4); this.L.rim.position.set(-3, 4, -5.5);
    for (var k in this.L) scene.add(this.L[k]);
    var rim2 = new T.DirectionalLight(0xFFFFFF, 0.4); rim2.position.set(4.5, 3, -4.5); scene.add(rim2);
    if (this.shelf) {
      var back = this.backMat = new T.MeshStandardMaterial({ map: woodTex('back'), roughness: 0.95, metalness: 0 }); back.envMapIntensity = 0.1; back.map.repeat.set(5, 1);
      var bk = new T.Mesh(new T.PlaneGeometry(22, 11), back); bk.position.set(0, 3.2, -3.1); scene.add(bk);
      var plankT = woodTex('plank'); plankT.repeat.set(3, 1);
      var plank = this.plankMat = new T.MeshStandardMaterial({ map: plankT, roughness: 0.8, metalness: 0 }); plank.envMapIntensity = 0.15;
      var pl = new T.Mesh(new T.BoxGeometry(12, 0.34, 4.6), plank); pl.position.set(0, -0.17, -0.5); scene.add(pl);
      var lip = new T.Mesh(new T.BoxGeometry(12.1, 0.1, 0.1), mat(0x6B4F3C, { r: 0.45, env: 0.5 })); lip.position.set(0, -0.02, 1.82); scene.add(lip);
      [-1, 1].forEach(function (s) {
        var po = new T.Mesh(new T.BoxGeometry(0.45, 9, 0.5), plank); po.position.set(s * 6.1, 3.5, -2.8); scene.add(po);
        var bra = new T.Mesh(new T.BoxGeometry(0.3, 0.5, 2.6), plank); bra.position.set(s * 5.2, -0.5, -0.5); scene.add(bra);
      });
    }
    var shadow = new T.Mesh(new T.PlaneGeometry(6.4, 6.4), new T.MeshBasicMaterial({ map: getShadowTex(), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012; scene.add(shadow);
    this.accent = new T.MeshStandardMaterial({ color: 0xC77952, emissive: 0xA85A34, emissiveIntensity: 0.4, roughness: 0.3 });
    scene.add(buildBase(this.accent));
    var topShadow = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: getShadowTex(), transparent: true, depthWrite: false }));
    topShadow.rotation.x = -Math.PI / 2; topShadow.position.y = 0.272; scene.add(topShadow);
    this.pivot = new T.Group(); this.pivot.position.y = 0.265; scene.add(this.pivot);
    this.figs = ids.map(function (id) { var f = BUILD[id](); f.id = id; f.root.visible = false; this.pivot.add(f.root); return f; }, this);
    this.applyTheme();
    this.show(0, true, true);
    this.bind(host, cv);
    var self = this;
    this.ro = ('ResizeObserver' in window) ? new ResizeObserver(function () { self.resize(); }) : null;
    if (this.ro) this.ro.observe(host); else window.addEventListener('resize', function () { self.resize(); });
    this.resize();
    this.io = new IntersectionObserver(function (es) { self.visible = es[0].isIntersecting; self.kick(); }, { threshold: 0.01 });
    this.io.observe(host);
    d.addEventListener('visibilitychange', function () { self.kick(); });
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.visible = false; setFallback(host, ids.slice(0, 1)); });
    allStages.push(this);
    this.render(0);
  }
  Stage.prototype.applyTheme = function () {
    if (!this.L) return;
    var th = THEMES[effective()];
    this.L.hemi.intensity = th.hemi; this.L.key.intensity = th.key; this.L.fill.intensity = th.fill; this.L.rim.intensity = th.rim;
    if (this.backMat) this.backMat.color.setHex(th.back);
    if (this.plankMat) this.plankMat.color.setHex(th.plank);
    if (this.renderer) this.render((performance.now() - this.t0) / 1000);
  };
  Stage.prototype.show = function (i, silent, instant) {
    var prev = this.idx;
    this.idx = i;
    if (!instant && this.shelf && !reduced() && prev !== i) {
      this.sw = { from: prev, to: i, t0: performance.now() };
      this.figs.forEach(function (f, k) { f.root.visible = (k === prev); });
    } else {
      this.sw = null;
      this.figs.forEach(function (f, k) { f.root.visible = (k === i); f.root.scale.setScalar(1); });
    }
    this.rot = 0; this.vel = 0;
    this.fit();
    if (!silent) this.host.dispatchEvent(new CustomEvent('figurineselect', { detail: { index: i } }));
  };
  Stage.prototype.select = function (i) { this.show(i, true); this.auto = !reduced(); this.kick(); this.render((performance.now() - this.t0) / 1000); };
  Stage.prototype.fit = function () {
    var f = this.figs[this.idx], w = this.host.clientWidth || 300, h = this.host.clientHeight || 340;
    var asp = w / h, tan = Math.tan(this.cam.fov * Math.PI / 360);
    var halfH = (f.top + 0.5) / 2 + 0.25, halfW = Math.max(f.halfW, 1.7) + 0.2;
    var dist = Math.max(halfH / tan, halfW / (tan * asp)) * 1.2;
    var ly = this.shelf ? 1.55 : 1.7;
    this.cam.aspect = asp; this.cam.position.set(0, this.shelf ? 2.4 : 2.15, dist); this.cam.lookAt(0, ly, 0);
    this.cam.updateProjectionMatrix();
  };
  Stage.prototype.resize = function () {
    var w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.fit(); this.render((performance.now() - this.t0) / 1000);
  };
  Stage.prototype.bind = function (host, cv) {
    var self = this;
    function stop() { self.auto = false; }
    cv.addEventListener('pointerdown', function (e) {
      self.drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId, lx: e.clientX, lt: performance.now() };
      try { cv.setPointerCapture(e.pointerId); } catch (er) {}
      host.classList.add('is-dragging'); stop(); self.vel = 0;
    });
    cv.addEventListener('pointermove', function (e) {
      var dr = self.drag; if (!dr || dr.id !== e.pointerId) return;
      var dx = e.clientX - dr.lx; dr.lx = e.clientX;
      dr.moved += Math.abs(dx) + Math.abs(e.clientY - dr.y) * 0.0;
      self.rot += dx * 0.012; self.vel = dx * 0.012;
      self.kick();
    });
    function up(e) {
      var dr = self.drag; if (!dr || (e && dr.id !== e.pointerId)) return;
      self.drag = null; host.classList.remove('is-dragging');
      if (dr.moved < 5 && self.ids.length > 1 && e && e.type === 'pointerup') self.next();
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowLeft') { self.rot -= 0.22; self.vel = 0; }
      else if (k === 'ArrowRight') { self.rot += 0.22; self.vel = 0; }
      else if ((k === 'Enter' || k === ' ') && self.ids.length > 1) { self.next(); }
      else return;
      e.preventDefault(); stop(); self.kick();
    });
  };
  Stage.prototype.next = function () { this.show((this.idx + 1) % this.figs.length, false); this.auto = false; this.kick(); };
  Stage.prototype.kick = function () {
    var self = this;
    if (this.running || !this.visible || d.hidden || !this.renderer) return;
    this.running = true;
    (function loop() {
      if (!self.visible || d.hidden) { self.running = false; return; }
      var t = (performance.now() - self.t0) / 1000;
      self.render(t);
      var idle = reduced() && !self.drag && Math.abs(self.vel) < 0.0004 && !self.sw;
      if (idle) { self.running = false; return; }
      requestAnimationFrame(loop);
    })();
  };
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  Stage.prototype.render = function (t) {
    var rd = reduced(), dt = Math.min(0.05, Math.max(0, t - this.lt)); this.lt = t;
    var f = this.figs[this.idx], sw = this.sw;
    if (sw) {
      var e = (performance.now() - sw.t0) / 1000;
      if (e < 0.16) { f = this.figs[sw.from]; f.root.scale.setScalar(1 - 0.35 * ease(e / 0.16)); }
      else {
        if (this.figs[sw.from].root.visible) { this.figs[sw.from].root.visible = false; this.figs[sw.from].root.scale.setScalar(1); this.figs[sw.to].root.visible = true; this.rot = 0; }
        var u = Math.min(1, (e - 0.16) / 0.3), c1 = 1.4, o = u - 1, back = 1 + (c1 + 1) * o * o * o + c1 * o * o;
        f = this.figs[sw.to]; f.root.scale.setScalar(0.65 + 0.35 * back);
        if (u >= 1) { f.root.scale.setScalar(1); this.sw = null; }
      }
    }
    if (!this.drag) {
      if (Math.abs(this.vel) > 0.0004) { var df = dt * 60 || 1; this.rot += this.vel * df; this.vel *= Math.pow(0.93, df); }
      else if (this.auto && !rd) this.rot += 0.33 * dt;
    }
    this.pivot.rotation.y = this.rot;
    if (!rd) {
      var br = Math.sin(t * 1.6), br2 = 0.5 + 0.5 * br;
      f.inner.scale.set(1 + br * 0.005, 1 + br * 0.012, 1 + br * 0.005);
      f.head.position.y = f.headY + br * 0.016; f.head.rotation.z = Math.sin(t * 0.7) * 0.03 + Math.sin(t * 0.31) * 0.012; f.head.rotation.y = Math.sin(t * 0.43) * 0.05; f.head.rotation.x = Math.sin(t * 0.55 + 1) * 0.015;
      f.inner.position.y = 0.012 * br2; f.inner.position.x = 0.02 * Math.sin(t * 0.55); f.inner.rotation.z = -0.014 * Math.sin(t * 0.55);
      if (t > this.nextBlink) { this.blink = 0.18; this.nextBlink = t + 2.4 + Math.random() * 3; this.bt = t; }
      var by = 1;
      if (this.blink && t - this.bt < this.blink) { var bu = (t - this.bt) / this.blink; by = 0.08 + 0.92 * Math.abs(bu * 2 - 1); by = by * by * (3 - 2 * by); }
      f.eyes.forEach(function (e2) { e2.scale.y = Math.max(0.08, by); });
      f.upd(t);
    }
    this.renderer.render(this.scene, this.cam);
  };

  try { new MutationObserver(function () { allStages.forEach(function (st) { st.applyTheme(); }); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) {}
  listen(mqDark, function () { allStages.forEach(function (st) { st.applyTheme(); }); });

  function initStages(scope) {
    $$('.stage', scope || d).forEach(function (host) {
      if (host._stage || host._tried) return;
      host._tried = true;
      host._stage = new Stage(host);
      if (host._stage.renderer) { host._stage.visible = true; host._stage.kick(); }
    });
    initShelfControls();
  }

  /* ---------- project details (expand), boot ---------- */
  function initExpand() {
    $$('.expand').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = d.getElementById(btn.getAttribute('aria-controls'));
        var open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', open ? 'false' : 'true');
        if (p) p.hidden = open;
      });
    });
  }
  function boot() {
    T = window.THREE || null;
    if (spa) showView(hashView() || 'home', true);
    initReveal(); initCursor(); initRoles(); initExpand(); initContact();
    if (!spa) initStages(d);
    $$('.meter').forEach(function (m) { if (!('IntersectionObserver' in window) || reduced()) m.classList.add('is-in'); });
    if (spa && cur) initStages(viewEls[cur]);
    var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})();
