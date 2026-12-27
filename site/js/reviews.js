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
  function stars(n) { n = Math.max(0, Math.min(5, n | 0)); var s = ''; for (var i = 1; i <= 5; i++) s += STAR.replace('<svg', '<svg class="' + (i <= n ? 'on' : '') + '"'); return '<div class="stars" aria-label="' + (EN() ? n + ' out of 5' : fa(n) + ' از ۵') + '">' + s + '</div>'; }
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

  function render() {
    var all = mine.map(function (r) { return Object.assign({ local: true }, r); }).concat(remote, base.filter(function (r) { return !(remote.length && r.sample); }));
    list.innerHTML = all.map(function (r, ix) {
      var tag = r.sample ? '<span class="tag">' + esc(t('نمونه')) + '</span>' : (r.local ? '<span class="tag">' + esc(t('فقط روی این دستگاه')) + '</span>' : '');
      var nm = (EN() && r.name_en) || r.name, tx = (EN() && r.text_en) || r.text;
      return '<article class="glass rev rv" style="--i:' + (ix % 3) + '"><div>' + stars(r.rating) + '</div><p>' + esc(tx) + '</p><footer><span class="avatar">' +
        esc((nm || (EN() ? '?' : '؟')).trim().charAt(0).toUpperCase()) + '</span>' + esc(nm || t('کاربر')) + tag + '</footer></article>';
    }).join('');
    var real = base.filter(function (r) { return !r.sample; }).concat(remote);
    var avg = real.length ? real.reduce(function (a, r) { return a + r.rating; }, 0) / real.length : 0;
    document.getElementById('revAvg').textContent = real.length ? fa(avg.toFixed(1)) : '—';
    document.getElementById('revCount').textContent = real.length ? (EN() ? real.length + (real.length === 1 ? ' review' : ' reviews') : fa(real.length) + ' نظر') : (EN() ? 'No reviews yet' : 'هنوز نظری ثبت نشده');
    [].forEach.call(document.querySelectorAll('#revStars svg'), function (s, i) { s.classList.toggle('on', i < Math.round(avg)); });
  }

  /* Cloudflare Turnstile (loaded only when the visitor starts to fill in the form) */
  var tsId = null, tsToken = '', tsLoading = false;
  function loadTurnstile() {
    if (!API || !cfg.turnstileSiteKey || tsLoading) return; tsLoading = true;
    window.__meloTs = function () {
      tsId = window.turnstile.render('#revTs', {
        sitekey: cfg.turnstileSiteKey, theme: (document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'), language: EN() ? 'en' : 'fa', appearance: 'interaction-only',
        callback: function (t) { tsToken = t; }, 'expired-callback': function () { tsToken = ''; }, 'error-callback': function () { tsToken = ''; }
      });
    };
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__meloTs'; s.async = true; s.defer = true;
    document.head.appendChild(s);
  }

  var val = 0, pick = [].slice.call(document.querySelectorAll('#starPick button')), msg = document.getElementById('revMsg'), form = document.getElementById('revForm');
  pick.forEach(function (b) {
    b.addEventListener('click', function () {
      val = +b.getAttribute('data-v');
      pick.forEach(function (x, i) { x.classList.toggle('on', i < val); x.setAttribute('aria-checked', String(i + 1 === val)); });
    });
  });
  form.addEventListener('focusin', loadTurnstile, { once: true });
  form.addEventListener('pointerenter', loadTurnstile, { once: true });

  var ERR = {
    captcha: 'تأیید «ربات نبودن» انجام نشد؛ چند ثانیه صبر کن و دوباره امتحان کن.',
    rate_limited: 'تعداد ارسال‌ها زیاد بود؛ کمی بعد دوباره تلاش کن.',
    no_links: 'لطفاً توی نظر لینک یا آدرس سایت نذار.',
    too_short: 'نظرت خیلی کوتاهه.',
    bad_rating: 'لطفاً امتیاز بده.'
  };      /* shown through t(...) so they follow the page language */
  var sending = false;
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
    if (cfg.turnstileSiteKey && !tsToken) { loadTurnstile(); msg.textContent = t('چند ثانیه صبر کن تا بررسی امنیتی تموم بشه، بعد دوباره بزن.'); return; }
    sending = true; msg.textContent = t('در حال ارسال...');
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    fetch(API + '/review', {
      method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name, rating: val, text: text, token: tsToken, website: (document.getElementById('revWebsite') || {}).value || '' })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (d) { return { ok: res.ok, d: d }; });
    }).then(function (r) {
      if (r.ok) {
        msg.textContent = t('ممنون! نظرت برای بررسی ارسال شد و بعد از تأیید نمایش داده می‌شه.');
        form.reset(); val = 0; pick.forEach(function (x) { x.classList.remove('on'); });
      } else msg.textContent = t(ERR[r.d && r.d.error] || 'ارسال نشد؛ کمی بعد دوباره تلاش کن.');
    }).catch(function () { msg.textContent = t('ارسال نشد؛ اتصال اینترنت رو بررسی کن.'); })
      .then(function () {
        sending = false; btn.disabled = false; tsToken = '';
        if (tsId !== null && window.turnstile) { try { window.turnstile.reset(tsId); } catch (er) {} }
      });
  });
  addEventListener('melo:lang', function () { msg.textContent = ''; render(); });
  render(); loadRemote();
})();
