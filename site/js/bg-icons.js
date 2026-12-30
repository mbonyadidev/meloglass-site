/* Floating music icons behind the whole page. */
(function () {
  'use strict';
  function build() {
  var ICONS = [
    '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="16" r="2.5"/>',                                  /* double note */
    '<path d="M10 18V4l7 3"/><circle cx="7.5" cy="18" r="2.5"/>',                                                                      /* single note */
    '<path d="M4 15v-3a8 8 0 0116 0v3"/><rect x="3" y="14" width="4.5" height="7" rx="2"/><rect x="16.5" y="14" width="4.5" height="7" rx="2"/>', /* headphones */
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3a9 9 0 019 9"/>',                                      /* vinyl */
    '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M9 21h6"/>',                          /* microphone */
    '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>',                                         /* speaker */
    '<path d="M5 20V10M10 20V4M15 20V8M20 20V13"/>',                                                                                   /* equalizer */
    '<path d="M4 6h12M4 11h12M4 16h7"/><path d="M19 9v8"/><circle cx="17" cy="17" r="2"/>',                                          /* playlist */
    '<path d="M3 12h2l2-6 3 12 3-9 2 5 2-2h4"/>',                                                                                      /* waveform */
    '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',                                                     /* heart */
    '<path d="M8 5l11 7-11 7z"/>'                                                                                                      /* play */
  ];
  var COLORS = ['#9971ff', '#55bdff', '#f472b6', '#c4b5fd', '#93c5fd'];
  var box = document.createElement('div'); box.className = 'bg-icons'; box.setAttribute('aria-hidden', 'true');
  var small = innerWidth < 700, count = small ? 14 : 24, i;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  for (i = 0; i < count; i++) {
    var el = document.createElement('span'), size = rnd(small ? 26 : 30, small ? 52 : 68);
    el.className = 'bi';
    /* spread over a jittered grid so they never clump */
    var cols = small ? 3 : 6, rows = Math.ceil(count / cols), c = i % cols, r = Math.floor(i / cols);
    el.style.left = ((c + .5) / cols * 100 + rnd(-6, 6)).toFixed(1) + '%';
    el.style.top = ((r + .5) / rows * 100 + rnd(-6, 6)).toFixed(1) + '%';
    el.style.width = el.style.height = size.toFixed(0) + 'px';
    el.style.color = COLORS[i % COLORS.length];
    el.style.setProperty('--dur', rnd(14, 28).toFixed(1) + 's');
    el.style.setProperty('--del', (-rnd(0, 20)).toFixed(1) + 's');
    el.style.setProperty('--dx', rnd(14, 50).toFixed(0) + 'px');
    el.style.setProperty('--dy', rnd(30, 90).toFixed(0) + 'px');
    el.style.setProperty('--r0', rnd(-22, 22).toFixed(0) + 'deg');
    el.style.setProperty('--op', rnd(.1, .2).toFixed(2));
    el.innerHTML = '<svg viewBox="0 0 24 24">' + ICONS[i % ICONS.length] + '</svg>';
    box.appendChild(el);
  }
  document.body.insertBefore(box, document.body.firstChild);
  }
  /* purely decorative: created once the page has painted and the browser is idle */
  var go = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(build, { timeout: 2500 }); };
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
