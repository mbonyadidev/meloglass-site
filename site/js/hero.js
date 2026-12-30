/* MeloGlass hero (autoplays on load, no scroll needed):
   5 floating glass bars -> gather into the logo -> logo moves left -> a circle splits off
   the last bar and writes "MeloGlass" -> circle returns to the bar -> everything bursts -> loop.
   The story is played SPEED x faster. When the name is written the logo + wordmark keep flowing softly (idle motion);
   BURST_DELAY seconds after the writing ends everything bursts and the loop restarts. */
(function () {
  'use strict';
  var hero = document.getElementById('home'), cv = document.getElementById('heroCanvas');
  var ink = document.getElementById('heroInk'), grp = document.getElementById('inkGroup');
  var pen = document.getElementById('pen'), shine = document.getElementById('penShine');
  var cta = document.getElementById('cta');
  var T = window.MELO_TEXT;
  if (!hero || !cv || !T) return;
  var ctx = cv.getContext('2d');
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  var clamp = function (v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var eo = function (t) { return 1 - Math.pow(1 - t, 3); };
  var eio = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var sm = function (t) { t = clamp(t); return t * t * (3 - 2 * t); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var mix = function (c1, c2, t) { return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]; };
  var rgb = function (c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a + ')'; };

  var PURPLE = [153, 113, 255], BLUE = [85, 189, 255], PINK = [244, 114, 182];
  var LOGO_COL = [PURPLE, PURPLE, PURPLE, BLUE, BLUE];
  var RATIO = [.39, .83, .44, 1, .39];          /* bar heights of the real logo */
  var PALETTE = [PURPLE, BLUE, PINK, [190, 170, 255], [140, 215, 255], PURPLE, BLUE];
  var gradCol = function (f) { f = clamp(f); return f < .5 ? mix(PURPLE, BLUE, f * 2) : mix(BLUE, PINK, (f - .5) * 2); };

  /* ---------- floating bars (exactly the 5 bars of the logo) ---------- */
  var N = 5, bars = [];
  function initBars() {
    var i, spots = [[.14, .3], [.3, .72], [.5, .2], [.7, .7], [.86, .32]];
    bars.length = 0;
    for (i = 0; i < N; i++) {
      bars.push({
        u: clamp(spots[i][0] + rnd(-.07, .07), .06, .94), v: clamp(spots[i][1] + rnd(-.08, .08), .12, .88),
        z: rnd(.9, 1.1), s: rnd(.7, 1.3), a: rnd(0, 6.3),
        dx: rnd(14, 34), dy: rnd(14, 34), fx: rnd(.25, .5), fy: rnd(.25, .5), px: rnd(0, 6.3), py: rnd(0, 6.3),
        rot: rnd(-.4, .4), rs: rnd(.25, .6), col: PALETTE[Math.floor(Math.random() * PALETTE.length)], d: rnd(0, .3), j: 0
      });
    }
    bars.sort(function (x, y) { return x.u - y.u; });          /* left-to-right order = logo order */
    bars.forEach(function (b, j) { b.j = j; b.bx = (j - 2) * .5 + rnd(-.25, .25); b.by = rnd(-1, 1); b.br = rnd(-2.5, 2.5); });
  }
  initBars();

  /* ---------- wordmark (SVG outlines) ---------- */
  var segs = [], glyphs = [], total = 1, TW = T.box[2] - T.box[0];
  function buildInk() {
    var order = [];
    T.glyphs.forEach(function (g, gi) {
      var fp = document.createElementNS(NS, 'path');
      fp.setAttribute('d', g.d); fp.setAttribute('fill', 'url(#inkGrad)'); fp.style.opacity = 0; grp.appendChild(fp);
      var gl = { fill: fp, first: segs.length, last: -1 };
      g.s.forEach(function (d) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'url(#inkGrad)');
        p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
        grp.appendChild(p);
        var len = p.getTotalLength(), s = p.getPointAtLength(0), e = p.getPointAtLength(len);
        p.style.strokeDasharray = len + ' ' + (len + 10); p.style.strokeDashoffset = len; p.style.opacity = 0;
        segs.push({ p: p, len: len, s: s, e: e, a: 0, g: gi });
      });
      gl.last = segs.length - 1; glyphs.push(gl);
    });
    var cum = 0;
    segs.forEach(function (sg, i) {
      var gap = 0;
      if (i > 0) { var pe = segs[i - 1].e; gap = Math.hypot(sg.s.x - pe.x, sg.s.y - pe.y) * .45; }
      cum += gap; sg.a = cum; sg.gap = gap; cum += sg.len;
    });
    total = cum;
    var mx = (T.box[0] + T.box[2]) / 2, my = (T.box[1] + T.box[3]) / 2;
    glyphs.forEach(function (g) {
      g.a0 = segs[g.first].a; g.a1 = segs[g.last].a + segs[g.last].len;
      g.paths = [g.fill]; for (var q = g.first; q <= g.last; q++) g.paths.push(segs[q].p);
      var bb = { x: mx, y: my, width: 0, height: 0 };
      try { bb = g.fill.getBBox(); } catch (e) {}
      g.cx = bb.x + bb.width / 2; g.cy = bb.y + bb.height / 2; g.mx = mx; g.my = my;
      g.rx = rnd(-1, 1); g.ry = rnd(-1, 1); g.rr = rnd(-1, 1);
    });
  }

  /* ---------- layout ---------- */
  var W = 0, H = 0, D = 1, G = {}, lite = false;
  function layout() {
    D = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5);
    W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight;
    cv.width = Math.round(W * D); cv.height = Math.round(H * D); ctx.setTransform(D, 0, 0, D, 0, 0);
    ink.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var P = Math.min(W * .12, H * .09, 80);                 /* logo-bar pitch */
    var Lh = Math.min(W * .15, H * .22, 160);               /* lockup logo height */
    var s = Lh / (4.1 * P), Pl = P * s, k = Lh / 1050;
    var bwl = .62 * Pl, logoW = 4 * Pl + bwl, gap = Lh * .28, textW = TW * k;
    var left = (W - (logoW + gap + textW)) / 2, cyL = H * .4;
    G = { P: P, bwG: .62 * P, cxG: W / 2, cyG: H * .42, Lh: Lh, Pl: Pl, bwl: bwl, xl: left, cyL: cyL, k: k,
      tx: left + logoW + gap - T.box[0] * k, ty: cyL + 470 * k, bwF: clamp(W * .02, 9, 20) };
    grp.setAttribute('transform', 'translate(' + G.tx + ',' + G.ty + ') scale(' + k + ')');
    var sw = 2.4 / k;
    segs.forEach(function (sg) { sg.p.setAttribute('stroke-width', sw); });
  }

  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2); ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
    ctx.lineTo(x + w, y + h - r); ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5); ctx.closePath();
  }
  function bar(x, top, bottom, w, ang, c, al, solid) {
    var h = bottom - top; if (h < 2 || w < 1 || al <= .01) return;
    ctx.save(); ctx.translate(x, (top + bottom) / 2); ctx.rotate(ang); ctx.globalAlpha = clamp(al);
    var fa = .28 + .64 * solid, g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    g.addColorStop(0, rgb(c, fa)); g.addColorStop(.5, rgb(c, fa * .75)); g.addColorStop(1, rgb(c, fa * .95));
    if (!lite) { ctx.shadowColor = rgb(c, .55); ctx.shadowBlur = 8 + 12 * (1 - solid); }
    rr(-w / 2, -h / 2, w, h, w / 2); ctx.fillStyle = g; ctx.fill();
    ctx.shadowBlur = 0; ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,' + (.55 - .3 * solid) + ')'; ctx.stroke();
    if (w > 5) { rr(-w * .3, -h / 2 + w * .45, w * .2, Math.max(0, h - w * .9), w * .1); ctx.fillStyle = 'rgba(255,255,255,' + (.38 - .18 * solid) + ')'; ctx.fill(); }
    ctx.restore();
  }
  function bez(a, b, c, t) { var u = 1 - t; return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y }; }

  /* point of the pen on the wordmark for timeline position L (follows the idle motion of the glyph it is writing) */
  function onGlyph(gi, gx, gy, lift) {
    var k = G.k, x = gx, y = gy;
    if (curIdle > 0 && glyphs[gi]) {
      var g = glyphs[gi], w = glyphIdle(gi, curIdle, curT), r = w.rot * Math.PI / 180, co = Math.cos(r), si = Math.sin(r), lx = gx - g.cx, ly = gy - g.cy;
      x = g.cx + w.sc * (lx * co - ly * si); y = g.cy + w.dy + w.sc * (lx * si + ly * co);
    }
    return { x: G.tx + x * k, y: G.ty + curDy + y * k - (lift || 0) };
  }
  function penAt(L) {
    var i, sg, pt;
    L = clamp(L, 0, total);
    for (i = 0; i < segs.length; i++) {
      sg = segs[i];
      if (L < sg.a) { /* travelling between strokes */
        var pe = i > 0 ? segs[i - 1].e : sg.s, f = sg.gap ? (L - (sg.a - sg.gap)) / sg.gap : 1;
        return onGlyph(sg.g, lerp(pe.x, sg.s.x, f), lerp(pe.y, sg.s.y, f), Math.sin(f * Math.PI) * G.Lh * .1);
      }
      if (L <= sg.a + sg.len) { pt = sg.p.getPointAtLength(L - sg.a); return onGlyph(sg.g, pt.x, pt.y, 0); }
    }
    var ls = segs[segs.length - 1]; return onGlyph(ls.g, ls.e.x, ls.e.y, 0);
  }

  var el = 0, T0 = 0, visible = true, raf = 0, DONE = 10.6;
  var SPEED = 2.8, BURST_DELAY = 5;               /* story speed-up; seconds between "writing finished" and the burst */
  var WRITE_END = 10.4 / SPEED;                   /* loop second at which the pen is back on the bar (writing finished) */
  var BURST_AT = WRITE_END + BURST_DELAY, CYCLE = BURST_AT + .6;
  var IDLE_START = 6.0 / SPEED;                   /* the soft idle motion starts together with the writing of the name */
  var parts = [], burstOn = false, inkMoved = false, cycleIdx = 0, grpShift = false, curIdle = 0, curT = 0, curDy = 0;
  var gradEl = document.getElementById('inkGrad'), typedEl = document.getElementById('typed');

  /* ---------- burst: particles + shock rings + scattered wordmark ---------- */
  function spawnBurst() {
    var x0 = G.xl, x1 = G.tx + T.box[2] * G.k, cx = (x0 + x1) / 2, cy = G.cyL, i;
    parts = [];
    for (i = 0; i < 54; i++) {
      var px = rnd(x0, x1), py = rnd(cy - G.Lh * .5, cy + G.Lh * .55), a = Math.atan2(py - cy, px - cx) + rnd(-.7, .7);
      parts.push({ x: px, y: py, a: a, sp: rnd(.12, .5) * Math.min(W, H) + rnd(0, 120), r: rnd(1.6, 4.2), c: PALETTE[Math.floor(Math.random() * PALETTE.length)] });
    }
  }
  function drawBurst(bu) {
    var be = eo(bu), cx = (G.xl + G.tx + T.box[2] * G.k) / 2, cy = G.cyL + G.Lh * .2, i, p, al = 1 - bu;
    ctx.save();
    ctx.lineWidth = 3 * al + .5; ctx.strokeStyle = rgb(PURPLE, .5 * al);
    ctx.beginPath(); ctx.arc(cx, cy, be * Math.max(W, H) * .45, 0, 6.2832); ctx.stroke();
    var b2 = eo(clamp((bu - .12) / .88));
    ctx.strokeStyle = rgb(PINK, .4 * al); ctx.beginPath(); ctx.arc(cx, cy, b2 * Math.max(W, H) * .32, 0, 6.2832); ctx.stroke();
    ctx.shadowBlur = lite ? 0 : 10;
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      if (!lite) ctx.shadowColor = rgb(p.c, .8);
      ctx.fillStyle = rgb(p.c, Math.pow(al, 1.3));
      ctx.beginPath(); ctx.arc(p.x + Math.cos(p.a) * p.sp * be, p.y + Math.sin(p.a) * p.sp * be + 46 * bu * bu, p.r * (1 - .5 * bu), 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  }
  function resetInk() {
    glyphs.forEach(function (g) { g.paths.forEach(function (p) { p.removeAttribute('transform'); }); });
    grp.style.opacity = 1; inkMoved = false;
  }
  /* idle wave of one glyph (shared by the ink and by the pen that writes it) */
  function glyphIdle(gi, idle, t) {
    return { dy: Math.sin(t * 1.5 - gi * .55) * 34 * idle, rot: Math.sin(t * 1.1 + gi * .8) * 1.4 * idle, sc: 1 + Math.sin(t * 1.9 - gi * .6) * .012 * idle };
  }
  /* wordmark: soft wave while idle, scattering while bursting */
  function applyInk(bu, idle, t) {
    if (bu <= 0 && idle <= .001) { if (inkMoved) resetInk(); return; }
    inkMoved = true;
    var be = bu > 0 ? eo(bu) : 0;
    glyphs.forEach(function (g, gi) {
      var dx = 0, dy = 0, rot = 0, sc = 1;
      if (idle > 0) { var gw = glyphIdle(gi, idle, t); dy = gw.dy; rot = gw.rot; sc = gw.sc; }
      if (be > 0) {
        dx += ((g.cx - g.mx) * .7 + g.rx * 900) * be; dy += ((g.cy - g.my) * .6 + g.ry * 1000) * be;
        rot += g.rr * 80 * be; sc *= 1 - .5 * be;
      }
      var tr = 'translate(' + dx.toFixed(1) + ' ' + dy.toFixed(1) + ') translate(' + g.cx + ' ' + g.cy + ') rotate(' + rot.toFixed(2) + ') scale(' + sc.toFixed(4) +
        ') translate(' + (-g.cx) + ' ' + (-g.cy) + ')';
      g.paths.forEach(function (p) { p.setAttribute('transform', tr); });
    });
    grp.style.opacity = bu > 0 ? 1 - sm(bu * 1.1) : 1;
  }
  function draw(t) {
    var cc = RM ? 0 : el % CYCLE;                                  /* seconds inside the current loop */
    var e = RM ? DONE : Math.min(cc * SPEED, DONE);               /* story time (the original 10.6 s timeline) */
    var bu = RM ? 0 : clamp((cc - BURST_AT) / (CYCLE - BURST_AT)); /* burst progress 0..1 */
    var idle = RM ? 0 : sm(clamp((cc - IDLE_START) / .8)) * (1 - sm(clamp(bu * 1.6)));   /* soft idle motion, from the moment the name starts to be written */
    var dyB = Math.sin(t * 1.15) * G.Lh * .045 * idle;                                  /* whole lockup floats gently */
    curIdle = idle; curT = t; curDy = dyB;
    if (bu > 0 && !burstOn) { burstOn = true; spawnBurst(); }
    else if (bu <= 0 && burstOn) { burstOn = false; parts = []; }
    ctx.clearRect(0, 0, W, H);
    var g = clamp((e - 1.8) / 1.6), t3 = eio(clamp((e - 3.9) / 1.0));
    var td = eo(clamp((e - 4.8) / .6)), tt = eio(clamp((e - 5.4) / .7)), wr = clamp((e - 6.1) / 3.5), tr = eio(clamp((e - 9.6) / .8));
    var sep = G.bwl * 1.4, Dn = td * (1 - eio(clamp((tr - .6) / .4)));
    var home = null, i, b;

    for (i = 0; i < N; i++) {
      b = bars[i];
      var j = b.j, ti = eio(clamp(g * 1.35 - b.d));
      var x = b.u * W + Math.sin(t * b.fx + b.px) * b.dx, y = b.v * H + Math.cos(t * b.fy + b.py) * b.dy;
      var br = .5 + .5 * Math.sin(t * b.s + b.a);
      var h = RATIO[j] * 4.1 * G.P * (.72 + .5 * br), w = G.bwG * b.z * (.9 + .1 * br), ang = b.rot * Math.sin(t * b.rs + b.a);
      var tx = lerp(G.cxG + (j - 2) * G.P, G.xl + G.bwl / 2 + j * G.Pl, t3);
      var th = lerp(RATIO[j] * 4.1 * G.P, RATIO[j] * G.Lh, t3), tw = lerp(G.bwG, G.bwl, t3), ty = lerp(G.cyG, G.cyL, t3);
      th *= 1 + .05 * Math.sin(t * 3 + j * 1.1) * ti * (1 - t3);
      x = lerp(x, tx, ti); y = lerp(y, ty, ti); h = lerp(h, th, ti); w = lerp(w, tw, ti);
      ang = lerp(ang, 0, ti);
      if (idle > 0) { y += dyB + Math.sin(t * 1.7 + j * .8) * G.Lh * .03 * idle; h *= 1 + .07 * Math.sin(t * 2.1 + j * .9) * idle; }
      var col = mix(b.col, LOGO_COL[j], ti), al = lerp(.8, 1, ti);
      if (bu > 0) {
        var be = eo(bu);
        x += b.bx * W * .32 * be; y += b.by * H * .3 * be; ang += b.br * be; h *= 1 - .45 * be; w *= 1 - .3 * be; al *= 1 - sm(bu * 1.05);
      } else if (!RM) al *= sm(cc / .4);
      var top = y - h / 2, bottom = y + h / 2;
      if (j === 4) { home = { x: x, y: top + w / 2 }; top += Dn * sep; }
      bar(x, top, bottom, w, ang, col, al, ti);
    }

    if (bu > 0 && parts.length) drawBurst(bu);

    /* wordmark: strokes then fill */
    var Lp = wr * total, Lf = clamp((e - 6.1) / 3.7) * total * 1.08, k = G.k;
    var sw = 2.4 / k;
    for (i = 0; i < segs.length; i++) {
      var sg = segs[i], d = clamp(Lp - sg.a, 0, sg.len);
      if (d <= .01) { sg.p.style.opacity = 0; continue; }
      sg.p.style.opacity = 1 - .55 * sm((Lf - glyphs[sg.g].a1) / Math.max(1, glyphs[sg.g].a1 - glyphs[sg.g].a0) * 2);
      sg.p.style.strokeDashoffset = sg.len - d;
    }
    for (i = 0; i < glyphs.length; i++) {
      var gl = glyphs[i], u = (Lf - gl.a0) / Math.max(1, gl.a1 - gl.a0);
      gl.fill.style.opacity = sm((u - .55) / .75);
    }

    applyInk(bu, idle, t);
    if (idle > 0 || grpShift) {
      grp.setAttribute('transform', 'translate(' + G.tx + ',' + (G.ty + dyB) + ') scale(' + G.k + ')'); grpShift = idle > 0;
      if (gradEl && !lite) {                                   /* colour flows slowly along the name */
        var sh = Math.sin(t * .7) * 1100 * idle;
        gradEl.setAttribute('x1', -sh); gradEl.setAttribute('x2', 4815 - sh);
      }
    }

    /* the pen circle */
    var visiblePen = e > 4.8 && !(tr >= 1);
    if (visiblePen && home) {
      var p, c, rad = G.bwl / 2, S, E, tw2 = TW * k;
      if (e < 5.4) { p = home; c = BLUE; }
      else if (e < 6.1) {
        S = penAt(0);
        p = bez(home, { x: (home.x + S.x) / 2, y: Math.min(home.y, S.y) - G.Lh * .9 }, S, tt); c = mix(BLUE, gradCol(0), tt);
      } else if (e < 9.6) { p = penAt(Lp); c = gradCol((p.x - G.tx) / tw2); rad *= .85; }
      else {
        E = penAt(total);
        p = bez(E, { x: (E.x + home.x) / 2, y: Math.min(E.y, home.y) - G.Lh * .9 }, home, tr); c = mix(gradCol(1), BLUE, tr); rad *= lerp(.85, 1, tr);
      }
      pen.setAttribute('cx', p.x); pen.setAttribute('cy', p.y); pen.setAttribute('r', Math.max(2, rad)); pen.setAttribute('fill', rgb(c, .92));
      shine.setAttribute('cx', p.x - rad * .3); shine.setAttribute('cy', p.y - rad * .3); shine.setAttribute('r', Math.max(1, rad * .28));
      pen.style.opacity = 1; shine.style.opacity = 1;
    } else { pen.style.opacity = 0; shine.style.opacity = 0; }

    if (e > 10.2 && !cta.classList.contains('show')) { cta.classList.add('show'); startTyper(); }   /* stays visible across loops */
  }

  /* tagline: "موزیک پلیر اندروید با" is fixed, the rest types / erases through other features */
  var I18N = window.MELO_I18N;
  var PHRASES = function () { return I18N ? I18N.phrases() : ['طراحی شیشه‌ای']; };   /* Persian or English list, see js/i18n.js */
  var typing = false, tpi = 0, tchars = [], tn = 0;
  if (typedEl) { tchars = Array.from(PHRASES()[0]); tn = tchars.length; typedEl.textContent = tchars.join(''); }
  window.addEventListener('melo:lang', function () {      /* language switched: show the same phrase in the new language */
    tchars = Array.from(PHRASES()[tpi % PHRASES().length]); tn = tchars.length;
    if (typedEl) typedEl.textContent = tchars.join('');
  });
  function startTyper() {
    if (typing || RM || !typedEl) return;
    typing = true;
    function step(mode) {
      if (mode === 'hold') { setTimeout(function () { step('erase'); }, 1700); return; }
      if (mode === 'erase') {
        if (tn > 0) { tn--; typedEl.textContent = tchars.slice(0, tn).join(''); setTimeout(function () { step('erase'); }, 32); }
        else { tpi = (tpi + 1) % PHRASES().length; tchars = Array.from(PHRASES()[tpi]); setTimeout(function () { step('type'); }, 380); }
        return;
      }
      if (tn < tchars.length) { tn++; typedEl.textContent = tchars.slice(0, tn).join(''); setTimeout(function () { step('type'); }, 62 + Math.random() * 45); }
      else step('hold');
    }
    step('hold');
  }

  /* Adaptive quality: if frames take too long (slow phone, PageSpeed's throttled CPU) switch to "lite" mode:
     no glow/shadows, 1x canvas, 30 fps. The look stays the same, it just costs far less main-thread time. */
  var lastTs = 0, lastDraw = 0, slowSum = 0, slowN = 0;
  var weak = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.connection && navigator.connection.saveData);
  function goLite() {
    if (lite) return;
    lite = true; document.documentElement.classList.add('lite');
    layout();                                              /* re-size the canvas at 1x */
  }
  function loop(ts) {
    raf = requestAnimationFrame(loop);
    if (!T0) T0 = ts;
    if (document.hidden) { T0 += ts - (lastTs || ts); lastTs = ts; return; }     /* tab in background: freeze the story */
    var dt = lastTs ? ts - lastTs : 16; lastTs = ts;
    if (!lite && visible && el > .3) {                                              /* measure real frame time */
      slowSum += Math.min(dt, 120); slowN++;
      if (slowN >= 20) { if (slowSum / slowN > 21) goLite(); slowSum = 0; slowN = 0; }
    }
    if (lite && ts - lastDraw < 30) return;                                          /* ~30 fps in lite mode */
    lastDraw = ts;
    el = Math.max(0, (ts - T0) / 1000);
    var idx = Math.floor(el / CYCLE);
    if (idx !== cycleIdx) { cycleIdx = idx; initBars(); }       /* new random bar positions every loop */
    if (visible) draw(ts / 1000);
  }
  /* Everything heavy starts AFTER the first paint, so the page (and its LCP text) is never waiting for the animation.
     The animation uses no web fonts, so it does not wait for them either. */
  function start() { if (weak) { lite = true; document.documentElement.classList.add('lite'); } buildInk(); layout(); if (RM) draw(0); else raf = requestAnimationFrame(loop); }
  function startAfterPaint() { requestAnimationFrame(function () { setTimeout(start, 0); }); }
  addEventListener('resize', function () { layout(); if (RM) draw(0); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting;
      if (v && !visible) { T0 = performance.now(); cycleIdx = 0; initBars(); }   /* coming back to the top replays from the start */
      visible = v;
    }, { rootMargin: '100px' }).observe(hero);
  }
  startAfterPaint();
})();
