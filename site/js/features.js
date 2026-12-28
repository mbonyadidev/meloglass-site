/* Features: tab bar + a horizontally sliding strip of cards (swipe on touch screens, arrow keys on the tab bar). */
(function () {
  'use strict';
  var tabsEl = document.getElementById('fTabs'), view = document.getElementById('fView'), track = document.getElementById('fTrack');
  if (!tabsEl || !view || !track) return;
  var cards = [].slice.call(track.querySelectorAll('.f-card')), tabs = [], cur = 0, hideT = 0;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S = function () { return document.documentElement.dir === 'ltr' ? -1 : 1; };   /* RTL: later cards sit on the left, so the strip moves right (+); LTR is mirrored */
  var W = function () { return view.clientWidth - parseFloat(getComputedStyle(view).paddingLeft) - parseFloat(getComputedStyle(view).paddingRight); };

  /* build the tabs from the cards (icon + short title) */
  cards.forEach(function (card, i) {
    var h3 = card.querySelector('h3'), ico = card.querySelector('.ico');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'f-tab'; b.id = 'tab-' + card.id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', card.id);
    if (ico) { var c = ico.cloneNode(true); c.classList.remove('sm'); c.classList.add('xs'); c.setAttribute('aria-hidden', 'true'); b.appendChild(c); }
    var span = document.createElement('span'); span.textContent = h3 && h3.firstChild ? h3.firstChild.textContent.trim() : ('' + (i + 1)); b.appendChild(span); b._lbl = span;
    b.addEventListener('click', function () { go(i, true); });
    tabsEl.appendChild(b); tabs.push(b);
    card.setAttribute('aria-labelledby', b.id);
  });

  function fit() {
    var card = cards[cur], cs = getComputedStyle(view);
    view.style.height = (card.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)) + 'px';
  }
  function place(extra, instant) {
    track.style.transition = instant ? 'none' : '';
    track.style.transform = 'translate3d(' + (S() * cur * W() + (extra || 0)) + 'px,0,0)';
  }
  /* Only the current card and the one it replaces are painted (the others are visibility:hidden), so a slide over
     many cards never paints more than two of them. */
  function showOnly(keep) {
    cards.forEach(function (c, k) { c.style.visibility = keep.indexOf(k) > -1 ? 'visible' : 'hidden'; });
  }
  function settle() {
    clearTimeout(hideT);
    hideT = setTimeout(function () { showOnly([cur]); }, 850);
  }
  function wrap(i) { return (i + cards.length) % cards.length; }      /* last card -> first card and back */
  function go(i, keepTab) {
    var prev = cur;
    cur = Math.max(0, Math.min(cards.length - 1, i));
    showOnly([cur, prev]); settle();
    cards.forEach(function (c, k) {
      var on = k === cur; c.classList.toggle('on', on);
      if (on) c.removeAttribute('inert'); else c.setAttribute('inert', '');
      c.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    tabs.forEach(function (t, k) {
      var on = k === cur; t.classList.toggle('on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
    });
    place(0, false); fit();
    var t = tabs[cur];
    if (t && tabsEl.scrollWidth > tabsEl.clientWidth) {            /* keep the active tab visible inside the scrolling bar */
      var tr = t.getBoundingClientRect(), br = tabsEl.getBoundingClientRect();
      tabsEl.scrollBy({ left: (tr.left + tr.width / 2) - (br.left + br.width / 2), behavior: RM ? 'auto' : 'smooth' });
    }
    if (keepTab) t.focus({ preventScroll: true });
  }

  /* keyboard: in RTL the first tab is on the right, so ArrowLeft = next (mirrored in LTR) */
  tabsEl.addEventListener('keydown', function (e) {
    var d = (e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0) * S();
    if (e.key === 'Home') { e.preventDefault(); go(0, true); } else if (e.key === 'End') { e.preventDefault(); go(cards.length - 1, true); }
    else if (d) { e.preventDefault(); go(wrap(cur + d), true); }
  });

  /* swipe (touch / pen): dragging the strip to the right shows the next card */
  var sx = 0, sy = 0, dx = 0, lock = '', drag = false;
  view.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    drag = { shown: false }; lock = ''; sx = e.clientX; sy = e.clientY; dx = 0;
  });
  view.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var mx = e.clientX - sx, my = e.clientY - sy;
    if (!lock) { if (Math.abs(mx) > 8 || Math.abs(my) > 8) lock = Math.abs(mx) > Math.abs(my) ? 'x' : 'y'; else return; }
    if (lock !== 'x') return;
    if (!drag.shown) { drag.shown = true; showOnly([wrap(cur - 1), cur, wrap(cur + 1)]); }
    dx = mx;
    place(dx, true);
  });
  function end() {
    if (!drag) return; drag = false; settle();
    var th = Math.min(90, W() * .18);
    if (lock === 'x' && Math.abs(dx) > th) go(wrap(cur + (dx * S() > 0 ? 1 : -1))); else { place(0, false); settle(); }
    dx = 0; lock = '';
  }
  view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);

  /* footer links (#f-play ...) and a hash in the address open the matching tab */
  function openById(id, scroll) {
    var i = cards.findIndex(function (c) { return c.id === id; });
    if (i < 0) return false;
    go(i);
    if (scroll) { var s = document.getElementById('features'); if (s) s.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#f-"]');
    if (a && openById(a.getAttribute('href').slice(1), true)) e.preventDefault();
  });

  addEventListener('resize', function () { place(0, true); fit(); });
  /* language switch: re-label the tabs from the (already translated) card titles, flip the strip direction */
  addEventListener('melo:lang', function () {
    tabs.forEach(function (b, i) { var h3 = cards[i].querySelector('h3'); if (b._lbl && h3 && h3.firstChild) b._lbl.textContent = h3.firstChild.textContent.trim(); });
    place(0, true); fit();
  });
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(function () { fit(); }); cards.forEach(function (c) { ro.observe(c); }); }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { place(0, true); fit(); });
  showOnly([0]); go(0);
  var hid = location.hash.slice(1);
  if (hid) { openById(hid, false); view.scrollLeft = 0; }
  /* first placement without animation */
  place(0, true); requestAnimationFrame(function () { track.style.transition = ''; });
})();
