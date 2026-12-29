/* Privacy page: language switch (Persian <-> English), scroll reveal and footer year.
   Provides the small window.MELO_I18N object that js/theme.js expects for the language button. */
(function () {
  'use strict';
  var root = document.documentElement;
  var TITLE = { fa: 'سیاست حریم خصوصی ملوگلس | MeloGlass Privacy Policy', en: 'MeloGlass Privacy Policy | سیاست حریم خصوصی ملوگلس' };
  var I = { lang: root.lang === 'en' ? 'en' : 'fa' };

  function year() {
    var y = document.getElementById('year'); if (!y) return;
    var n = String(new Date().getFullYear());
    try { n = new Date().toLocaleDateString(I.lang === 'en' ? 'en-US-u-ca-gregory' : 'fa-IR-u-ca-persian', { year: 'numeric' }); } catch (e) {}
    y.textContent = n;
  }
  function labels() {
    var lb = document.getElementById('langBtn'), tb = document.getElementById('themeBtn'), nv = document.querySelector('.nav');
    var en = I.lang === 'en';
    if (lb) { lb.setAttribute('aria-label', en ? 'Switch language to Persian' : 'تغییر زبان به انگلیسی'); lb.setAttribute('title', lb.getAttribute('aria-label')); }
    if (tb) { tb.setAttribute('aria-label', en ? 'Toggle light and dark mode' : 'تغییر حالت روز و شب'); tb.setAttribute('title', tb.getAttribute('aria-label')); }
    if (nv) nv.setAttribute('aria-label', en ? 'Page menu' : 'منوی صفحه');
    document.title = TITLE[I.lang];
  }
  I.set = function (lang) {
    lang = lang === 'en' ? 'en' : 'fa';
    I.lang = lang; root.lang = lang; root.dir = lang === 'en' ? 'ltr' : 'rtl';
    try { localStorage.setItem('meloglass_lang', lang); } catch (e) {}
    labels(); year();
    window.dispatchEvent(new CustomEvent('melo:lang', { detail: { lang: lang } }));
  };
  window.MELO_I18N = I;
  labels(); year();

  /* reveal on scroll */
  var els = [].slice.call(document.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); io.unobserve(e.target);
        setTimeout(function () { e.target.classList.add('done'); }, 1500);
      });
    }, { threshold: .08, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in', 'done'); });
})();
