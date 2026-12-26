/* 3D rolling-page scroll effect.
   The page content sits on an invisible horizontal cylinder whose axis runs through the middle of the viewport:
   - content in the middle of the screen is flat and full size,
   - the further it moves toward the top or bottom edge, the more it tilts backwards and shrinks (perspective),
   - passing the middle it becomes flat and full size again.
   Only `transform` / `transform-origin` are touched, once per animation frame. Disabled for prefers-reduced-motion. */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var SELECTOR = '.hero .stage, .s .sec-head, .f-card, .rev-sum, .rev, .dl-main, .oth, .spec';
  var MAX_ANGLE = 42;      /* degrees of backward tilt at the far edges */
  var REACH = .8;          /* tilt reaches its maximum at REACH * viewport height away from the middle */
  var items = [], vh = innerHeight, ticking = false, maxScroll = 0;

  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };

  function docTop(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }

  /* positions are measured with offsetTop, which ignores transforms, and cached */
  function collect() {
    vh = innerHeight;
    maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
    items = [].slice.call(document.querySelectorAll(SELECTOR)).map(function (el) {
      return { el: el, top: docTop(el), h: el.offsetHeight, on: false };
    });
    render();
  }

  function render() {
    ticking = false;
    var y = window.pageYOffset, axis = y + vh / 2, persp = Math.round(vh * 1.8);
    /* near the very end of the page everything settles flat, so the last blocks never stay tilted */
    var amp = smooth(clamp((maxScroll - y) / (vh * .7), 0, 1));
    for (var i = 0; i < items.length; i++) {
      var it = items[i], s = it.top + it.h / 2 - axis;         /* signed distance from the middle of the screen */
      var u = clamp(Math.abs(s) / (vh * REACH), 0, 1), far = Math.abs(s) > vh * 2.2;
      var a = far ? 0 : smooth(u) * MAX_ANGLE * amp * (s < 0 ? 1 : -1);
      if (Math.abs(a) < .05) {
        if (it.on) { it.el.style.transform = ''; it.el.style.transformOrigin = ''; it.el.style.willChange = ''; it.on = false; }
        continue;
      }
      it.on = true;
      it.el.style.willChange = 'transform';
      it.el.style.transformOrigin = '50% ' + (axis - it.top).toFixed(1) + 'px';
      it.el.style.transform = 'perspective(' + persp + 'px) rotateX(' + a.toFixed(2) + 'deg)';
    }
  }

  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(render); } }

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', collect);
  addEventListener('load', collect);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(collect);
  if ('ResizeObserver' in window) { new ResizeObserver(collect).observe(document.body); }
  var rl = document.getElementById('revList');
  if (rl && 'MutationObserver' in window) new MutationObserver(collect).observe(rl, { childList: true });
  collect();
})();
