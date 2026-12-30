/* Reviews: approved reviews come from the Worker (GET /reviews); new ones are POSTed to it (Turnstile + honeypot),
   land in your bot and are published only after you approve them. All texts are inserted with textContent-escaping. */
(function () {
  'use strict';
  var list = document.getElementById('revList'); if (!list) return;
  var KEY = 'meloglass_reviews', cfg = window.MELO_CONFIG || {}, API = (cfg.reviewsEndpoint || '').replace(/\/+$/, '');
  var I18N = window.MELO_I18N || { lang: 'fa', t: function (s) { return s; }, num: function (n) { return String(n); } };
  var t = function (s) { return I18N.t(s); }, fa = function (n) { return I18N.num(n); }, EN = function () { return I18N.lang === 'en'; };
  var base = (window.MELO_REVIEWS || []).slice(), mine = [], remote = [];
  if (!API) { try { mine = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { mine = []; } }
  var STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
  function stars(n) { n = Math.max(0, Math.min(5, n | 0)); var s = ''; for (var i = 1; i <= 5; i++) s += STAR.replace('<svg', '<svg class="' + (i <= n ? 'on' : '') + '"'); return '<div class="stars" role="img" aria-label="' + (EN() ? n + ' out of 5' : fa(n) + ' از ۵') + '">' + s + '</div>'; }
  function esc(t) { var d = document.createElement('div'); d.textContent = String(t == null ? '' : t); return d.innerHTML; }

  /* approved reviews from the server: shape is re-checked here even though the Worker already validates it */
  function loadRemote() {
    if (!API || !window.fetch) return;
    fetch(API + '/reviews', { method: 'GET', credentials: 'omit', headers: { Accept: 'application/json' } })
      .then(function (res) { return res.ok ? res.json() : { reviews: [] }; })
      .then(function (d) {
        remote = (d && Array.isArray(d.reviews) ? d.reviews : []).slice(0, 60).map(function (x) {
          return { name: String(x.n || '').slice(0, 40), rating: Math.max(1, Math.min(5, parseInt(x.r, 10) || 0)), text: String(x.t || '').slice(0, 600) };
        }).filter(function (x) { return x.rating && x.text; });
        render();
      })
      .catch(function () {});
  }

  /* ---- layout: auto-scrolling strip on phones, pages of 4 (animated) on desktop ---- */
  var pager = document.getElementById('revPager'), mq = matchMedia('(max-width: 820px)'), RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  var PER = 6, page = 0, allRev = [], anim = null;
  function card(r) {
    var tag = r.sample ? '<span class="tag">' + esc(t('نمونه')) + '</span>' : (r.local ? '<span class="tag">' + esc(t('فقط روی این دستگاه')) + '</span>' : '');
    var nm = (EN() && r.name_en) || r.name, tx = (EN() && r.text_en) || r.text;
    return '<article class="glass rev"><div>' + stars(r.rating) + '</div><p>' + esc(tx) + '</p><footer><span class="avatar">' +
      esc((nm || (EN() ? '?' : '؟')).trim().charAt(0).toUpperCase()) + '</span>' + esc(nm || t('کاربر')) + tag + '</footer></article>';
  }
  function pagesCount() { return Math.max(1, Math.ceil(allRev.length / PER)); }
  function draw() {
    clearAnims();
    if (mq.matches) {                                           /* phone: endless strip */
      pager.hidden = true; list.className = 'rev-list marquee'; list.style.minHeight = '';
      var cards = allRev.map(card), per = Math.max(1, Math.ceil(2400 / (Math.max(1, cards.length) * 316)));
      var group = ''; for (var i = 0; i < per; i++) group += cards.join('');
      var secs = Math.max(24, Math.round(Math.max(1, cards.length) * per * 316 / 42));
      list.innerHTML = '<div class="rev-track" style="--dur:' + secs + 's">' + group + group.replace(/<article /g, '<article aria-hidden="true" ') + '</div>';
      return;
    }
    list.className = 'rev-list';
    page = Math.min(page, pagesCount() - 1);
    list.innerHTML = allRev.slice(page * PER, page * PER + PER).map(card).join('');
    drawPager();
    lockHeight();
  }
  /* Desktop: the list always has the height of its tallest page, so the page selector below it stays in the same place
     on every page (the last page has fewer / shorter cards and used to pull it upwards). */
  function lockHeight() {
    list.style.minHeight = '';
    if (mq.matches || pagesCount() < 2 || !list.clientWidth) return;
    var m = document.createElement('div'), h = 0, i;
    m.className = 'rev-list'; m.setAttribute('aria-hidden', 'true');
    m.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;width:' + list.clientWidth + 'px';
    list.parentNode.appendChild(m);
    for (i = 0; i < pagesCount(); i++) { m.innerHTML = allRev.slice(i * PER, i * PER + PER).map(card).join(''); h = Math.max(h, m.offsetHeight); }
    list.parentNode.removeChild(m);
    list.style.minHeight = h + 'px';
  }
  var lhT = 0, lhSoon = function () { clearTimeout(lhT); lhT = setTimeout(function () { if (!mq.matches) { lockHeight(); if (!pager.hidden) placeInd(false); } }, 150); };
  addEventListener('resize', lhSoon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lhSoon);
  var lastInd = null;                                            /* where the liquid indicator was, so it can glide to the new page */
  function clearAnims() {                                        /* the "out" animation uses fill:forwards (opacity 0): it MUST be cancelled or the list stays invisible */
    anim = null;
    if (list.getAnimations) list.getAnimations().forEach(function (a) { try { a.cancel(); } catch (e) {} });
  }
  function placeInd(glide) {
    var on = pager.querySelector('.pg.on'), ind = pager.querySelector('.pg-ind'); if (!on || !ind) return;
    var pr = pager.getBoundingClientRect(), r = on.getBoundingClientRect();
    var x = Math.round((r.left - pr.left - pager.clientLeft) * 10) / 10, w = Math.round(r.width * 10) / 10;
    if (glide && lastInd && (lastInd.x !== x || lastInd.w !== w)) {
      ind.style.transition = 'none'; ind.style.width = lastInd.w + 'px'; ind.style.transform = 'translateX(' + lastInd.x + 'px)';
      void ind.offsetWidth; ind.style.transition = '';
      ind.classList.remove('go'); void ind.offsetWidth; ind.classList.add('go');
    } else { ind.style.transition = 'none'; }
    ind.style.width = w + 'px'; ind.style.transform = 'translateX(' + x + 'px)';
    if (!glide) { void ind.offsetWidth; ind.style.transition = ''; }
    ind.classList.add('ready'); lastInd = { x: x, w: w };
  }
  function drawPager() {
    var n = pagesCount(); pager.hidden = n < 2; if (n < 2) { pager.innerHTML = ''; lastInd = null; return; }
    var chev = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', nums = [], out = '<span class="pg-ind" aria-hidden="true"></span>';
    for (var p = 0; p < n; p++) if (n <= 7 || p === 0 || p === n - 1 || Math.abs(p - page) <= 1) nums.push(p);
    out += '<button type="button" class="pg pg-arrow" data-go="' + (page - 1) + '" aria-label="' + esc(t('صفحهٔ قبل')) + '"' + (page === 0 ? ' disabled' : '') + '>' + chev + '</button>';
    nums.forEach(function (p, i) {
      if (i && p - nums[i - 1] > 1) out += '<span class="pg-gap" aria-hidden="true">…</span>';
      out += '<button type="button" class="pg' + (p === page ? ' on' : '') + '" data-go="' + p + '"' + (p === page ? ' aria-current="page"' : '') + '>' + fa(p + 1) + '</button>';
    });
    out += '<button type="button" class="pg pg-arrow pg-next" data-go="' + (page + 1) + '" aria-label="' + esc(t('صفحهٔ بعد')) + '"' + (page === n - 1 ? ' disabled' : '') + '>' + chev + '</button>';
    pager.innerHTML = out;
    placeInd(!RMQ.matches && !!lastInd);
  }
  function goPage(p) {
    var n = pagesCount(); if (p < 0 || p >= n || p === page) return;
    var dir = p > page ? 1 : -1; page = p; drawPager();
    var html = allRev.slice(page * PER, page * PER + PER).map(card).join('');
    clearAnims();
    if (RMQ.matches || !list.animate) { list.innerHTML = html; return; }
    var s = (document.documentElement.dir === 'ltr' ? 1 : -1) * dir;
    var out = list.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateX(' + (-s * 56) + 'px) scale(.96)', filter: 'blur(8px)' }], { duration: 240, easing: 'ease-in', fill: 'forwards' });
    anim = out;
    out.onfinish = function () {
      if (anim !== out) return;
      list.innerHTML = html;
      out.cancel();                                              /* release the fill:forwards BEFORE the entrance animation, otherwise the list stays at opacity 0 */
      var inn = list.animate([{ opacity: 0, transform: 'translateX(' + (s * 56) + 'px) scale(.96)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 520, easing: 'cubic-bezier(.22,1.2,.4,1)' });
      anim = inn;
      inn.onfinish = function () { if (anim === inn) anim = null; };
    };
  }
  pager.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b && !b.disabled) goPage(parseInt(b.getAttribute('data-go'), 10)); });
  pager.addEventListener('pointermove', function (e) { var r = pager.getBoundingClientRect(); pager.style.setProperty('--mx', (e.clientX - r.left) + 'px'); });
  addEventListener('resize', function () { if (!pager.hidden) placeInd(false); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!pager.hidden) placeInd(false); });
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () { draw(); });

  function render() {
    var all = mine.map(function (r) { return Object.assign({ local: true }, r); }).concat(remote, base.filter(function (r) { return !(remote.length && r.sample); }));
    allRev = all;
    draw();
    var real = base.filter(function (r) { return !r.sample; }).concat(remote);
    var avg = real.length ? real.reduce(function (a, r) { return a + r.rating; }, 0) / real.length : 0;
    document.getElementById('revAvg').textContent = real.length ? fa(avg.toFixed(1)) : '—';
    document.getElementById('revCount').textContent = real.length ? (EN() ? real.length + (real.length === 1 ? ' review' : ' reviews') : fa(real.length) + ' نظر') : (EN() ? 'No reviews yet' : 'هنوز نظری ثبت نشده');
    [].forEach.call(document.querySelectorAll('#revStars svg'), function (s, i) { s.classList.toggle('on', i < Math.round(avg)); });
  }

  /* Cloudflare Turnstile. The script is loaded as soon as the review form comes near the screen (or the visitor touches it),
     so the check is usually finished before "send" is pressed. The widget is always visible (it used to be "interaction-only",
     which hid it). If "send" is pressed too early the form simply waits for the token instead of failing. */
  var tsId = null, tsToken = '', tsLoading = false, tsWaiters = [];
  function tsSet(tok) {
    tsToken = tok || '';
    if (tsToken) tsWaiters.splice(0).forEach(function (f) { f(tsToken); });
  }
  function waitToken(ms) {
    return new Promise(function (resolve) {
      if (tsToken) return resolve(tsToken);
      var done = false, fin = function (v) { if (!done) { done = true; resolve(v); } };
      tsWaiters.push(fin); setTimeout(function () { fin(''); }, ms);
    });
  }
  function tsReset() { if (tsId !== null && window.turnstile) { try { window.turnstile.reset(tsId); } catch (er) {} } }
  function loadTurnstile() {
    if (!API || !cfg.turnstileSiteKey || tsLoading) return; tsLoading = true;
    window.__meloTs = function () {
      var box = document.getElementById('revTs');
      tsId = window.turnstile.render(box, {
        sitekey: cfg.turnstileSiteKey, action: 'review', appearance: 'always', retry: 'auto', 'refresh-expired': 'auto',
        theme: (document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'), language: EN() ? 'en' : 'fa',
        callback: function (tk) { tsSet(tk); },
        'expired-callback': function () { tsToken = ''; },
        'timeout-callback': function () { tsToken = ''; tsReset(); },
        'error-callback': function () { tsToken = ''; setTimeout(tsReset, 1500); }
      });
    };
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__meloTs'; s.async = true; s.defer = true;
    s.onerror = function () { tsLoading = false; msg.textContent = t('بررسی امنیتی بارگذاری نشد؛ اتصال اینترنت یا فیلترشکن رو بررسی کن و دوباره امتحان کن.'); };
    document.head.appendChild(s);
  }

  var val = 0, pick = [].slice.call(document.querySelectorAll('#starPick button')), msg = document.getElementById('revMsg'), form = document.getElementById('revForm');
  pick.forEach(function (b) {
    b.addEventListener('click', function () {
      val = +b.getAttribute('data-v');
      pick.forEach(function (x, i) { x.classList.toggle('on', i < val); x.setAttribute('aria-checked', String(i + 1 === val)); });
    });
  });
  /* Turnstile is loaded and shown only when the visitor starts filling in the form (first focus on any field, e.g. the name);
     the submit handler also calls loadTurnstile() as a fallback. */
  form.addEventListener('focusin', loadTurnstile, { once: true });

  var ERR = {
    captcha: 'تأیید «ربات نبودن» انجام نشد؛ چند ثانیه صبر کن و دوباره امتحان کن.',
    rate_limited: 'تعداد ارسال‌ها زیاد بود؛ کمی بعد دوباره تلاش کن.',
    no_links: 'لطفاً توی نظر لینک یا آدرس سایت نذار.',
    too_short: 'نظرت خیلی کوتاهه.',
    bad_rating: 'لطفاً امتیاز بده.'
  };      /* shown through t(...) so they follow the page language */
  var sending = false;
  function post(name, text, tk, btn) {
    fetch(API + '/review', {
      method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name, rating: val, text: text, token: tk, website: (document.getElementById('revWebsite') || {}).value || '' })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (d) { return { ok: res.ok, d: d }; });
    }).then(function (r) {
      if (r.ok) {
        msg.textContent = t('ممنون! نظرت برای بررسی ارسال شد و بعد از تأیید نمایش داده می‌شه.');
        form.reset(); val = 0; pick.forEach(function (x) { x.classList.remove('on'); });
      } else msg.textContent = t(ERR[r.d && r.d.error] || 'ارسال نشد؛ کمی بعد دوباره تلاش کن.');
    }).catch(function () { msg.textContent = t('ارسال نشد؛ اتصال اینترنت رو بررسی کن.'); })
      .then(function () { sending = false; btn.disabled = false; tsToken = ''; tsReset(); });   /* a token works only once */
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    var name = document.getElementById('revName').value.trim(), text = document.getElementById('revText').value.trim();
    if (!val || text.length < 5) { msg.textContent = t('لطفاً امتیاز بده و نظرت رو بنویس.'); return; }
    if (!API) {                                                  /* local test mode (no server configured) */
      mine.unshift({ name: name || t('کاربر ملوگلس'), rating: val, text: text });
      try { localStorage.setItem(KEY, JSON.stringify(mine.slice(0, 20))); } catch (er) {}
      msg.textContent = t('ممنون! نظرت روی همین دستگاه ذخیره شد.');
      form.reset(); val = 0; pick.forEach(function (x) { x.classList.remove('on'); }); render(); return;
    }
    if (!cfg.turnstileSiteKey) {                                 /* without the public key no token can exist and the server would answer "captcha" */
      console.error('MeloGlass: set turnstileSiteKey in js/config.js (public Turnstile site key).');
      msg.textContent = t('ارسال نظر موقتاً در دسترس نیست؛ کمی بعد دوباره امتحان کن.'); return;
    }
    var btn = form.querySelector('button[type=submit]');
    sending = true; btn.disabled = true;
    if (tsToken) { msg.textContent = t('در حال ارسال...'); post(name, text, tsToken, btn); return; }
    loadTurnstile(); msg.textContent = t('در حال بررسی امنیتی...');
    waitToken(25000).then(function (tk) {
      if (!tk) { sending = false; btn.disabled = false; msg.textContent = t('بررسی امنیتی کامل نشد؛ تیک «ربات نیستم» رو بزن و دوباره امتحان کن.'); return; }
      msg.textContent = t('در حال ارسال...'); post(name, text, tk, btn);
    });
  });
  addEventListener('melo:lang', function () { msg.textContent = ''; render(); });
  render(); loadRemote();
})();
