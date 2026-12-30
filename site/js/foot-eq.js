/* Footer decoration: a glass equalizer standing on the top edge of the footer with a faded mirror reflection below it.
   It replaces the old divider line (no line is drawn: the bars and the reflection blend into the page). */
(function () {
  'use strict';
  var cv = document.getElementById('footEq');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, dpr = 1, base = 92, n = 0, visible = false, raf = 0, last = 0;
  var PAL = [[153, 113, 255], [85, 189, 255], [244, 114, 182]];

  function colAt(f) {                       /* purple -> blue -> pink across the width */
    var a = f < .5 ? PAL[0] : PAL[1], b = f < .5 ? PAL[1] : PAL[2], t = f < .5 ? f * 2 : (f - .5) * 2;
    return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
  }
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight; base = 92;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    n = Math.max(22, Math.min(72, Math.floor(W / 20)));
  }
  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, Math.abs(h) / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function draw(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    var pitch = W / n, bw = pitch * .62, maxH = 78, i;
    for (i = 0; i < n; i++) {
      var f = i / (n - 1), env = .3 + .7 * Math.pow(Math.sin(Math.PI * f), .8);
      var m = Math.abs(Math.sin(t * 1.25 + i * .46) * Math.sin(t * .7 + i * .17 + 1.3));
      var h = Math.max(6, maxH * env * (.16 + .84 * m));
      var x = i * pitch + (pitch - bw) / 2, c = colAt(f), rgb = c.join(',');
      /* glass bar standing on the baseline */
      var g = ctx.createLinearGradient(0, base - h, 0, base);
      g.addColorStop(0, 'rgba(' + rgb + ',.62)'); g.addColorStop(1, 'rgba(' + rgb + ',.12)');
      ctx.save(); if (!document.documentElement.classList.contains('lite')) { ctx.shadowColor = 'rgba(' + rgb + ',.55)'; ctx.shadowBlur = 12; }
      ctx.fillStyle = g; rr(x, base - h, bw, h, bw / 2); ctx.fill(); ctx.restore();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.34)'; rr(x + .5, base - h + .5, bw - 1, h - 1, bw / 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.28)'; rr(x + bw * .22, base - h + 5, Math.max(1.5, bw * .14), Math.max(2, h - 10), 2); ctx.fill();
      /* mirror reflection: flipped, shorter, fading out downwards */
      var rh = h * .62, rg = ctx.createLinearGradient(0, base + 3, 0, base + 3 + rh);
      rg.addColorStop(0, 'rgba(' + rgb + ',.26)'); rg.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = rg; rr(x, base + 3, bw, rh, bw / 2); ctx.fill();
      var sg = ctx.createLinearGradient(0, base + 3, 0, base + 3 + rh);
      sg.addColorStop(0, 'rgba(255,255,255,.16)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = sg; rr(x + .5, base + 3.5, bw - 1, rh - 1, bw / 2); ctx.stroke();
    }
  }
  function loop(ts) {
    raf = 0; if (!visible) return;
    if (ts - last > 30) { last = ts; draw(ts / 1000); }          /* ~30 fps is plenty for a soft decoration */
    raf = requestAnimationFrame(loop);
  }
  size();
  if (RM) { draw(1.7); addEventListener('resize', function () { size(); draw(1.7); }); return; }
  addEventListener('resize', size);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }, { rootMargin: '120px' }).observe(cv);
  } else { visible = true; raf = requestAnimationFrame(loop); }
})();
