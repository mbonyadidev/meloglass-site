/* About scene: the CD's ring grows into a box while the CD slides to the box's top corner (start side = top-right in RTL),
   then the texts + visualizer appear. Once open, the box stays open (it never folds back). */
(function () {
  'use strict';
  var scene = document.getElementById('about'), box = document.getElementById('cdBox'), content = document.getElementById('cdContent');
  var disc = document.getElementById('cdDisc'), cvs = document.getElementById('vizCanvas');
  if (!scene || !box || !content || !disc || !cvs) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var eio = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var items = [].slice.call(content.querySelectorAll('.ab-item'));
  var G = {}, pt = 0, visible = false, last = -1;

  function layout() {
    var vw = innerWidth, vh = innerHeight, wide = vw > 760;
    var FW = Math.min(980, vw - 28), D = clamp(vw * .28, 96, 128), ring = D + 44, pad = wide ? 36 : 18;
    var baseW = FW - 2 * pad;
    content.style.setProperty('--cdD', D + 'px');
    content.style.left = pad + 'px'; content.style.top = pad + 'px';
    content.style.width = baseW + 'px'; content.style.transform = 'none';
    var ch = content.offsetHeight, maxH = vh - 16, sc = 1;
    if (ch + 2 * pad > maxH) {                       /* very short screens: shrink the content to fit inside the box */
      sc = Math.max(.55, (maxH - 2 * pad) / ch);
      content.style.width = (baseW / sc) + 'px'; content.style.transform = 'scale(' + sc + ')';
      ch = content.offsetHeight * sc;
    }
    var FH = Math.min(maxH, ch + 2 * pad);
    G = { FW: FW, FH: FH, D: D, ring: ring, pad: pad, wide: wide, ch: ch };
    disc.style.width = disc.style.height = D + 'px'; disc.style.margin = (-D / 2) + 'px 0 0 ' + (-D / 2) + 'px';
    update(true);
  }

  function progress() {
    if (RM) return .5;
    var r = scene.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - innerHeight));
  }

  function update(force) {
    var s = progress();
    if (!force && Math.abs(s - last) < .0003) return;
    last = s;
    /* box grows (and the CD travels to the corner) first, then the texts fade in; after that nothing collapses */
    var grow = eio(clamp((s - .08) / .26));
    pt = RM ? 1 : clamp((s - .36) / .28);
    var w = lerp(G.ring, G.FW, grow), h = lerp(G.ring, G.FH, grow);
    box.style.width = w + 'px'; box.style.height = h + 'px';
    box.style.borderRadius = lerp(G.ring / 2, 34, grow) + 'px';
    /* CD slides to the top-right corner (start side, RTL) of the box and keeps spinning there */
    var x = (document.documentElement.dir === 'ltr' ? -1 : 1) * grow * (G.FW / 2 - G.pad - G.D / 2), y = grow * (-(G.FH / 2) + G.pad + G.D / 2);
    /* NB: `translate`/`scale` are separate CSS properties applied BEFORE the spinning `rotate`, so the CD spins on its own
       centre while travelling. (A `transform: translate()` would be applied after the rotation and make the CD orbit.) */
    disc.style.translate = x + 'px ' + y + 'px'; disc.style.scale = String(1 + (1 - grow) * .08);
    items.forEach(function (el, i) {
      var o = clamp((pt - i * .17) / .35);
      el.style.opacity = o; el.style.transform = 'translateY(' + ((1 - o) * 26) + 'px)';
      el.style.filter = o < 1 ? 'blur(' + ((1 - o) * 5) + 'px)' : 'none';
    });
  }

  /* visualizer */
  var vctx = cvs.getContext('2d'), VW = 0, VH = 0, BARS = 56;
  function sizeViz() {
    var D = Math.min(devicePixelRatio || 1, 2); VW = cvs.clientWidth; VH = cvs.clientHeight;
    cvs.width = Math.max(1, VW * D); cvs.height = Math.max(1, VH * D); vctx.setTransform(D, 0, 0, D, 0, 0);
  }
  function viz(t) {
    if (!visible || pt <= .02) return;
    if (!VW || !VH) sizeViz();
    vctx.clearRect(0, 0, VW, VH);
    var bw = VW / BARS, i, g = vctx.createLinearGradient(0, 0, VW, 0);
    g.addColorStop(0, '#9971ff'); g.addColorStop(.5, '#55bdff'); g.addColorStop(1, '#f472b6');
    vctx.fillStyle = g; if (!document.documentElement.classList.contains('lite')) { vctx.shadowColor = 'rgba(153,113,255,.6)'; vctx.shadowBlur = 8; }
    for (i = 0; i < BARS; i++) {
      var f = i / BARS, e = Math.sin(t * 2.1 + i * .55) * Math.sin(t * 1.3 + i * .21 + 1.7);
      var amp = (.22 + .78 * Math.abs(e)) * (1 - .45 * Math.abs(f - .45)) * (.55 + .45 * Math.sin(t * 3.1 + 2));
      var bh = Math.max(3, amp * VH * .92 * pt), x = i * bw + bw * .18, w = bw * .64;
      vctx.beginPath(); vctx.roundRect ? vctx.roundRect(x, VH - bh, w, bh, w / 2) : vctx.rect(x, VH - bh, w, bh); vctx.fill();
    }
  }

  var running = false, ready = false;
  function loop(ts) {                                   /* runs only while the scene is on screen (it used to run forever) */
    if (!visible || document.hidden) { running = false; return; }
    update(); viz(ts / 1000); requestAnimationFrame(loop);
  }
  function kick() { if (ready && visible && !running) { running = true; requestAnimationFrame(loop); } }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; kick(); }, { rootMargin: '50px' }).observe(scene);
  else { visible = true; }
  document.addEventListener('visibilitychange', kick);
  addEventListener('resize', function () { layout(); sizeViz(); });
  addEventListener('melo:lang', function () { layout(); sizeViz(); });      /* texts change length */
  var fontsOk = (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve());
  var pageLoaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(function (r) { addEventListener('load', r); });
  Promise.all([fontsOk, pageLoaded]).then(function () {
    (window.requestIdleCallback || function (f) { setTimeout(f, 100); })(function () { layout(); ready = true; kick(); }, { timeout: 1500 });   /* viz canvas is sized on first draw */
  });
})();
