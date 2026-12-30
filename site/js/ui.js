/* Navigation indicator, scroll reveal, card glow, config wiring, footer year. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };

  /* nav */
  var nav = $('#nav'), ind = $('#ind'), links = $$('#nav a');
  function setInd(a) {
    if (!a) return;
    var nr = nav.getBoundingClientRect(), ar = a.getBoundingClientRect();
    ind.style.width = ar.width + 'px'; ind.style.transform = 'translateX(' + (ar.left - nr.left) + 'px)';
  }
  function act(id) {
    var on = null;
    links.forEach(function (a) { var m = (a.getAttribute('data-sec') || a.getAttribute('href').slice(1)) === id; a.classList.toggle('on', m); if (m) on = a; });
    setInd(on);
  }
  /* While a nav click is scrolling the page (smooth scroll passes over the sections in between) the scroll-spy is paused,
     so the glass indicator goes straight to the clicked tab instead of stopping at every section on the way. */
  var SECS = ['home', 'about', 'features', 'reviews', 'download'], spyLock = false, spyTimer = 0;
  function currentSection() {
    var y = innerHeight * .45, hit = SECS[0], i, el, r;
    for (i = 0; i < SECS.length; i++) { el = document.getElementById(SECS[i]); if (!el) continue; r = el.getBoundingClientRect(); if (r.top <= y) hit = SECS[i]; }
    return hit;
  }
  function armSpy(ms) {
    clearTimeout(spyTimer);
    spyTimer = setTimeout(function () { spyLock = false; act(currentSection()); }, ms);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (spyLock) return; es.forEach(function (e) { if (e.isIntersecting) act(e.target.id); }); }, { rootMargin: '-45% 0px -50% 0px' });
    SECS.forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }
  links.forEach(function (a) {
    a.addEventListener('click', function () { spyLock = true; act(a.getAttribute('data-sec') || a.getAttribute('href').slice(1)); armSpy(900); });
  });
  addEventListener('scroll', function () { if (spyLock) armSpy(160); }, { passive: true });
  ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { if (spyLock) { spyLock = false; clearTimeout(spyTimer); } }, { passive: true }); });
  addEventListener('resize', function () { setInd(nav.querySelector('a.on')); });
  addEventListener('melo:lang', function () { setInd(nav.querySelector('a.on')); requestAnimationFrame(function () { setInd(nav.querySelector('a.on')); }); setYear(); });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { setInd(nav.querySelector('a.on')); });

  /* reveal on scroll (texts and boxes, also reviews that are added later) */
  var ro = null;
  if ('IntersectionObserver' in window) {
    ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); ro.unobserve(e.target);
        setTimeout(function () { e.target.classList.add('done'); }, 1500);
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  }
  function watch() {
    $$('.rv:not([data-w])').forEach(function (el) {
      el.setAttribute('data-w', '');
      if (ro) ro.observe(el); else el.classList.add('in', 'done');
    });
  }
  watch();
  var rl = $('#revList');
  if (rl && 'MutationObserver' in window) new MutationObserver(watch).observe(rl, { childList: true });

  /* animated icons only run while they are on screen */
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('ioicons');
    var iio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('vis', e.isIntersecting); }); }, { rootMargin: '120px' });
    var watchIcons = function () { $$('.ico:not([data-iv])').forEach(function (el) { el.setAttribute('data-iv', ''); iio.observe(el); }); };
    watchIcons();
    setTimeout(watchIcons, 600);      /* icons that features.js clones into the tab bar */
  }

  /* cursor glow on feature cards */
  $$('.f-card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* download links from config */
  var cfg = window.MELO_CONFIG || {}, main = $('#dlDirect');
  var I18N = window.MELO_I18N;
  if (cfg.directDownload && main) { main.href = cfg.directDownload; main.removeAttribute('aria-disabled'); main.textContent = 'دانلود APK'; main.setAttribute('download', ''); }
  $$('[data-mirror]').forEach(function (el) {
    var url = (cfg.mirrors || [])[+el.getAttribute('data-mirror')];
    if (!url) return;
    var a = document.createElement('a'); a.className = el.className; a.href = url; a.target = '_blank'; a.rel = 'noopener'; while (el.firstChild) a.appendChild(el.firstChild);   /* move (not copy) the nodes so the translator keeps tracking them */
    a.querySelector('small').textContent = 'باز کردن لینک'; el.parentNode.replaceChild(a, el);
  });

  if (I18N && I18N.lang === 'en') I18N.refresh();     /* translate the labels created above (Persian is the source language: nothing to do) */

  /* current year: Persian calendar in Persian, Gregorian in English */
  function setYear() {
    try {
      var y = $('#year'); if (!y) return;
      y.textContent = I18N && I18N.lang === 'en' ? String(new Date().getFullYear()) : new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric' }).format(new Date());
    } catch (e) {}
  }
  setYear();
})();
