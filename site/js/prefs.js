/* Runs in <head> before the first paint: applies the saved (or system) theme and the saved language,
   so the page never flashes the wrong colours / direction. (Kept as a file because the CSP forbids inline scripts.) */
(function () {
  'use strict';
  var d = document.documentElement;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var th = get('meloglass_theme');
  if (th !== 'light' && th !== 'dark') th = (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  d.setAttribute('data-theme', th);
  var lg = get('meloglass_lang');
  if (lg !== 'en' && lg !== 'fa') lg = 'fa';          /* default language: Persian */
  d.lang = lg; d.dir = lg === 'en' ? 'ltr' : 'rtl';
  var m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', th === 'light' ? '#f4f2ff' : '#07061a');
})();
