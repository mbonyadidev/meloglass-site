/* Light / dark mode + language buttons.
   - Theme: starts from the saved choice, otherwise from the visitor's system setting (and keeps following the system until the
     visitor taps the button). The tap makes a glass bubble swell out around the button, the sun/moon icon morphs, and a glass ring
     sweeps across the page from the button while the new theme is revealed inside it (View Transitions API; browsers without it get
     the same ring plus a colour cross-fade).
   - Language: the other button flips Persian <-> English (see js/i18n.js). */
(function () {
  'use strict';
  var root = document.documentElement, I18N = window.MELO_I18N;
  var tbtn = document.getElementById('themeBtn'), lbtn = document.getElementById('langBtn');
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var RM = matchMedia('(prefers-reduced-motion: reduce)');
  var KEY = 'meloglass_theme', explicit = false, busy = false, hasVT = typeof document.startViewTransition === 'function';
  try { var saved = localStorage.getItem(KEY); explicit = saved === 'light' || saved === 'dark'; } catch (e) {}

  function cur() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function apply(t) {
    root.setAttribute('data-theme', t);
    if (metaTheme) metaTheme.setAttribute('content', t === 'light' ? '#f4f2ff' : '#07061a');
    if (tbtn) tbtn.setAttribute('aria-pressed', String(t === 'dark'));
  }
  if (tbtn) tbtn.setAttribute('aria-pressed', String(cur() === 'dark'));

  /* follow the system while the visitor has not chosen */
  var mq = matchMedia('(prefers-color-scheme: light)');
  function onSys(e) { if (!explicit) apply(e.matches ? 'light' : 'dark'); }
  if (mq.addEventListener) mq.addEventListener('change', onSys); else if (mq.addListener) mq.addListener(onSys);

  /* glass bubble + squish on the button's wrapper */
  function pop(btn) {
    var item = btn.parentNode;
    item.classList.remove('pop'); void item.offsetWidth; item.classList.add('pop');
    clearTimeout(item._pt); item._pt = setTimeout(function () { item.classList.remove('pop'); }, 1200);
  }

  function makeRing(x, y, sz) {
    var r = document.createElement('div');
    r.className = 'theme-ring'; r.setAttribute('aria-hidden', 'true');
    r.style.width = r.style.height = sz + 'px'; r.style.left = (x - sz / 2) + 'px'; r.style.top = (y - sz / 2) + 'px';
    return r;
  }

  function toggleTheme() {
    if (busy) return;
    var next = cur() === 'dark' ? 'light' : 'dark';
    explicit = true; try { localStorage.setItem(KEY, next); } catch (e) {}
    pop(tbtn);
    if (RM.matches) { apply(next); return; }

    var r = tbtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var maxR = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var DUR = 1100, EASE = 'cubic-bezier(.22,.7,.2,1)', K = .94;           /* ring edge sits just outside the revealed circle */
    var endClip = maxR * 1.02, endRing = endClip / K;
    var sz = Math.min(Math.ceil(endRing * 2), 900), S = (endRing * 2) / sz;
    var ring = makeRing(x, y, sz), o = { duration: DUR, easing: EASE, fill: 'both' };
    busy = true;
    function done() { if (ring.parentNode) ring.parentNode.removeChild(ring); root.classList.remove('vt-theme', 'theme-fade'); busy = false; }

    if (hasVT) {
      var vt;
      root.classList.add('vt-theme');
      try { vt = document.startViewTransition(function () { apply(next); document.body.appendChild(ring); }); }
      catch (e) { apply(next); done(); return; }
      vt.ready.then(function () {
        var c = 'circle(0px at ' + x + 'px ' + y + 'px)', c2 = 'circle(' + endClip + 'px at ' + x + 'px ' + y + 'px)';
        root.animate({ clipPath: [c, c2] }, { duration: DUR, easing: EASE, fill: 'both', pseudoElement: '::view-transition-new(root)' });
        root.animate({ transform: ['scale(.001)', 'scale(' + S + ')'] }, { duration: DUR, easing: EASE, fill: 'both', pseudoElement: '::view-transition-new(theme-ring)' });
      }).catch(function () {});
      vt.finished.then(done, done);
      setTimeout(done, DUR + 1500);                                         /* safety net */
    } else {
      root.classList.add('theme-fade'); apply(next);
      document.body.appendChild(ring);
      try { ring.animate({ transform: ['scale(.001)', 'scale(' + S + ')'] }, o).finished.then(done, done); } catch (e) { done(); }
      setTimeout(done, DUR + 300);
    }
  }

  function toggleLang() {
    if (!I18N || busy) return;
    var next = I18N.lang === 'en' ? 'fa' : 'en';
    pop(lbtn);
    if (RM.matches || !hasVT) { I18N.set(next); return; }
    busy = true; root.classList.add('vt-lang');
    function fin() { root.classList.remove('vt-lang'); busy = false; }
    try { var vt = document.startViewTransition(function () { I18N.set(next); }); vt.finished.then(fin, fin); setTimeout(fin, 2000); }
    catch (e) { I18N.set(next); fin(); }
  }

  if (tbtn) tbtn.addEventListener('click', toggleTheme);
  if (lbtn) lbtn.addEventListener('click', toggleLang);
})();
