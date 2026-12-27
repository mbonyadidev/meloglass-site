/* Reviews: list, rating summary and a submit form (local, or POSTed to MELO_CONFIG.reviewsEndpoint). */
(function () {
  'use strict';
  var list = document.getElementById('revList'); if (!list) return;
  var KEY = 'meloglass_reviews', cfg = window.MELO_CONFIG || {};
  var fa = function (n) { return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };
  var base = (window.MELO_REVIEWS || []).slice(), mine = [];
  try { mine = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { mine = []; }
  var STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
  function stars(n) { var s = ''; for (var i = 1; i <= 5; i++) s += STAR.replace('<svg', '<svg class="' + (i <= n ? 'on' : '') + '"'); return '<div class="stars" aria-label="' + fa(n) + ' از ۵">' + s + '</div>'; }
  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }

  function render() {
    var all = mine.map(function (r) { return Object.assign({ local: true }, r); }).concat(base);
    list.innerHTML = all.map(function (r, ix) {
      var tag = r.sample ? '<span class="tag">نمونه</span>' : (r.local ? '<span class="tag">فقط روی این دستگاه</span>' : '');
      return '<article class="glass rev rv" style="--i:' + (ix % 3) + '"><div>' + stars(r.rating) + '</div><p>' + esc(r.text) + '</p><footer><span class="avatar">' +
        esc((r.name || '؟').trim().charAt(0).toUpperCase()) + '</span>' + esc(r.name || 'کاربر') + tag + '</footer></article>';
    }).join('');
    var real = base.filter(function (r) { return !r.sample; }).concat(cfg.reviewsEndpoint ? mine : []);
    var avg = real.length ? real.reduce(function (a, r) { return a + r.rating; }, 0) / real.length : 0;
    document.getElementById('revAvg').textContent = real.length ? fa(avg.toFixed(1)) : '—';
    document.getElementById('revCount').textContent = real.length ? fa(real.length) + ' نظر' : 'هنوز نظری ثبت نشده';
    [].forEach.call(document.querySelectorAll('#revStars svg'), function (s, i) { s.classList.toggle('on', i < Math.round(avg)); });
  }

  var val = 0, pick = [].slice.call(document.querySelectorAll('#starPick button')), msg = document.getElementById('revMsg');
  pick.forEach(function (b) {
    b.addEventListener('click', function () {
      val = +b.getAttribute('data-v');
      pick.forEach(function (x, i) { x.classList.toggle('on', i < val); x.setAttribute('aria-checked', String(i + 1 === val)); });
    });
  });
  document.getElementById('revForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('revName').value.trim(), text = document.getElementById('revText').value.trim();
    if (!val || text.length < 5) { msg.textContent = 'لطفاً امتیاز بده و نظرت رو بنویس.'; return; }
    var rev = { name: name || 'کاربر ملوگلس', rating: val, text: text };
    if (cfg.reviewsEndpoint) {
      fetch(cfg.reviewsEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rev) })
        .then(function () { msg.textContent = 'ممنون! نظرت بعد از بررسی نمایش داده می‌شه.'; })
        .catch(function () { msg.textContent = 'ارسال نشد؛ دوباره تلاش کن.'; });
    } else {
      mine.unshift(rev);
      try { localStorage.setItem(KEY, JSON.stringify(mine.slice(0, 20))); } catch (er) {}
      msg.textContent = 'ممنون! نظرت روی همین دستگاه ذخیره شد.';
    }
    e.target.reset(); val = 0; pick.forEach(function (x) { x.classList.remove('on'); }); render();
  });
  render();
})();
