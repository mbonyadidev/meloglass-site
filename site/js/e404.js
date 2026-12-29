/* 404 page: language switch (Persian <-> English) and footer year.
   Provides the small window.MELO_I18N object that js/theme.js expects for the language button. */
(function () {
  'use strict';
  var root = document.documentElement;
  var TITLE = { fa: 'صفحه پیدا نشد | ملوگلس', en: 'Page not found | MeloGlass' };
  var I = { lang: root.lang === 'en' ? 'en' : 'fa' };
  function year() {
    var y = document.getElementById('year'); if (!y) return;
    var n = String(new Date().getFullYear());
    try { n = new Date().toLocaleDateString(I.lang === 'en' ? 'en-US-u-ca-gregory' : 'fa-IR-u-ca-persian', { year: 'numeric' }); } catch (e) {}
    y.textContent = n;
  }
  function labels() {
    var lb = document.getElementById('langBtn'), tb = document.getElementById('themeBtn'), en = I.lang === 'en';
    if (lb) { lb.setAttribute('aria-label', en ? 'Switch language to Persian' : 'تغییر زبان به انگلیسی'); lb.setAttribute('title', lb.getAttribute('aria-label')); }
    if (tb) { tb.setAttribute('aria-label', en ? 'Toggle light and dark mode' : 'تغییر حالت روز و شب'); tb.setAttribute('title', tb.getAttribute('aria-label')); }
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
})();
