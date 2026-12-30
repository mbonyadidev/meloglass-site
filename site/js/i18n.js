/* Bilingual site (Persian <-> English).
   The HTML is written in Persian (good for SEO and for visitors without JS). This file holds the English texts:
   every Persian text that appears in the dictionary below is swapped for its English version when the language is English,
   and swapped back when it is Persian. To add or fix a translation just edit/add a "persian text": "English text" pair.
   Exposes window.MELO_I18N = { lang, t(text), num(n), phrases(), set(lang), refresh() } and fires a "melo:lang" event on change. */
(function () {
  'use strict';
  var EN = {
 "پرش به محتوا": "Skip to content",
 "منوی اصلی": "Main menu",
 "خانه": "Home",
 "معرفی": "About",
 "ویژگی‌ها": "Features",
 "نظرات": "Reviews",
 "دانلود": "Download",
 "ملوگلس (MeloGlass) – موزیک پلیر آفلاین اندروید": "MeloGlass – Offline Android Music Player",
 "موزیک پلیر اندروید با طراحی شیشه‌ای": "An Android music player with a glass design",
 "موزیک پلیر اندروید با": "An Android music player with",
 "دانلود ملوگلس": "Download MeloGlass",
 "ملوگلس چیه؟": "What is MeloGlass?",
 "پلیر موسیقی برای اندروید": "A music player for Android",
 "فارسی و English": "Persian & English",
 "۵ باند اکولایزر": "5-band equalizer",
 "اندروید ۸ به بالا": "Android 8 and up",
 "ویژگی‌ها و قابلیت‌های ملوگلس": "MeloGlass features and capabilities",
 "هر چیزی که در آخرین به‌روزرسانی ملوگلس منتشر شده.": "Everything shipped in the latest MeloGlass update.",
 "دسته‌بندی ویژگی‌ها": "Feature categories",
 "پخش و ظاهر": "Playback & Look",
 "Playback & Look": "پخش و ظاهر",
 "حالت رانندگی با دکمه‌های بزرگ": "Driving mode with big buttons",
 "کتابخانه و سازمان‌دهی": "Library & Organization",
 "Library": "کتابخانه و سازمان‌دهی",
 "پخش تصادفی هوشمند": "Smart shuffle",
 "جست‌وجو": "Search",
 "Smart Search": "جست‌وجو",
 "استودیو صدا": "Audio Studio",
 "Audio Studio": "استودیو صدا",
 "اکولایزر ۵ باند، تقویت بیس، صدای فراگیر و پژواک": "5-band equalizer, bass boost, surround sound and echo",
 "پروفایل صدای جدا برای هر آهنگ، سرعت و زیر و بمی": "A separate sound profile for each song, plus speed and pitch",
 "ابزارها": "Tools",
 "Tools": "ابزارها",
 "ویرایش اطلاعات آهنگ، کاور، متن آهنگ و LRC، و نوشتن تگ داخل خود فایل": "Edit song info, cover and lyrics (including LRC), and write tags into the file itself",
 "آمار شنیدن با کارت اشتراک مناسب استوری": "Listening stats with a share card that fits stories",
 "اشتراک‌گذاری": "Sharing",
 "Sharing": "اشتراک‌گذاری",
 "دیگر ویژگی‌ها": "More",
 "More": "دیگر ویژگی‌ها",
 "اعلان با کنترل کامل، ویجت، تایمر خواب": "Notifications with full control, a widget, and a sleep timer",
 "پشتیبان‌گیری و بازنشانی تنظیمات": "Backup and restore of settings",
 "نظرات کاربران": "User reviews",
 "تجربهٔ خودت از ملوگلس رو با بقیه به اشتراک بذار.": "Share your MeloGlass experience with everyone else.",
 "هنوز نظری ثبت نشده": "No reviews yet",
 "نام شما": "Your name",
 "امتیاز": "Rating",
 "1 ستاره": "1 star",
 "2 ستاره": "2 stars",
 "3 ستاره": "3 stars",
 "4 ستاره": "4 stars",
 "5 ستاره": "5 stars",
 "متن نظر": "Review text",
 "نظرت دربارهٔ ملوگلس...": "Your thoughts on MeloGlass...",
 "وب‌سایت": "Website",
 "ثبت نظر": "Submit review",
 "سوالات متداول": "FAQ",
 "جواب چند سوال رایج دربارهٔ ملوگلس.": "Answers to a few common questions about MeloGlass.",
 "ملوگلس چیست؟": "What is MeloGlass?",
 "ملوگلس یک موزیک پلیر آفلاین برای اندروید با ظاهر شیشه‌ای (Liquid Glass) است. آهنگ‌های حافظهٔ گوشی رو پیدا و مرتب می‌کنه و با ویژوالایزر، استودیو صدا و جست‌وجوی هوشمند فارسی و فینگلیش پخش می‌کنه.": "MeloGlass is an offline Android music player with a glass (Liquid Glass) look. It finds and organizes the songs on your phone and plays them with a visualizer, an audio studio and smart search in Persian and Finglish.",
 "ملوگلس روی چه نسخه‌ای از اندروید نصب می‌شه؟": "Which Android versions does MeloGlass support?",
 "ملوگلس روی اندروید ۸ و بالاتر کار می‌کنه.": "MeloGlass works on Android 8 and above.",
 "ملوگلس چه مجوزهایی می‌خواد؟": "What permissions does MeloGlass need?",
 "مجوزها فقط برای موسیقی و اعلان هستن؛ میکروفون برای ویژوالایزر صدا و اثر انگشت برای قفل گروه‌ها استفاده می‌شه.": "Permissions are only for music and notifications; the microphone is used for the sound visualizer and the fingerprint for group locks.",
 "آیا می‌شه آهنگ فارسی رو با حروف انگلیسی (فینگلیش) جست‌وجو کرد؟": "Can I search Persian songs using English letters (Finglish)?",
 "بله. فارسی و فینگلیش همدیگه رو پیدا می‌کنن (مثلاً «ستاره» ⇄ Setare) و جست‌وجو غلط تایپی، «ي/ك» عربی، اعراب و نیم‌فاصله رو هم تحمل می‌کنه.": "Yes. Persian and Finglish find each other (for example “ستاره” ⇄ Setare), and search tolerates typos, Arabic “ي/ك”, diacritics and half-spaces.",
 "ملوگلس چه امکانات صدایی داره؟": "What audio features does MeloGlass have?",
 "اکولایزر ۵ باند، تقویت بیس، صدای فراگیر، پژواک، حالت 8k، DJ برای وصل کردن دو آهنگ سر بیت، و پروفایل صدای جدا برای هر آهنگ.": "5-band equalizer, bass boost, surround sound, echo, 8k mode, DJ mode to join two songs on the beat, and a separate sound profile for each song.",
 "از دانلود مستقیم یا لینک‌های دیگر استفاده کن.": "Use the direct download or one of the other links.",
 "دانلود مستقیم": "Direct download",
 "فایل برنامه به‌صورت مستقیم از همین سایت.": "The app file, straight from this site.",
 "به‌زودی": "Coming soon",
 "لینک دانلود ۱": "Download link 1",
 "لینک دانلود ۲": "Download link 2",
 "لینک دانلود ۳": "Download link 3",
 "سیستم‌عامل": "Operating system",
 "زبان": "Language",
 "مجوزها": "Permissions",
 "موسیقی، اعلان، میکروفون (ویژوالایزر) و اثر انگشت": "Music, notifications, microphone (visualizer) and fingerprint",
 "لوگوی ملوگلس": "MeloGlass logo",
 "دسترسی سریع": "Quick links",
 "مشخصات": "Specs",
 "پخش و مدیریت آهنگ‌های گوشی": "Plays and manages your phone's songs",
 "تمامی حقوق این وب‌سایت برای ملوگلس محفوظ است.": "All rights of this website are reserved for MeloGlass.",
 "توسعه‌دهنده و برنامه‌نویس": "Developer & programmer",
 "سیاست حریم خصوصی": "Privacy Policy",
 "تغییر زبان به انگلیسی": "Switch language to Persian",
 "تغییر حالت روز و شب": "Toggle light / dark mode",
 "نمونه": "Sample",
 "فقط روی این دستگاه": "This device only",
 "کاربر": "User",
 "کاربر ملوگلس": "MeloGlass user",
 "دانلود APK": "Download APK",
 "باز کردن لینک": "Open link",
 "تأیید «ربات نبودن» انجام نشد؛ چند ثانیه صبر کن و دوباره امتحان کن.": "The “I’m not a robot” check failed; wait a few seconds and try again.",
 "تعداد ارسال‌ها زیاد بود؛ کمی بعد دوباره تلاش کن.": "Too many submissions; please try again in a little while.",
 "لطفاً توی نظر لینک یا آدرس سایت نذار.": "Please don’t put links or website addresses in your review.",
 "نظرت خیلی کوتاهه.": "Your review is too short.",
 "لطفاً امتیاز بده.": "Please give a rating.",
 "لطفاً امتیاز بده و نظرت رو بنویس.": "Please give a rating and write your review.",
 "ممنون! نظرت روی همین دستگاه ذخیره شد.": "Thanks! Your review was saved on this device.",
 "چند ثانیه صبر کن تا بررسی امنیتی تموم بشه، بعد دوباره بزن.": "Wait a few seconds for the security check to finish, then press again.",
 "در حال ارسال...": "Sending...",
 "در حال بررسی امنیتی...": "Running the security check...",
 "بررسی امنیتی بارگذاری نشد؛ اتصال اینترنت یا فیلترشکن رو بررسی کن و دوباره امتحان کن.": "The security check could not load; check your internet connection or VPN and try again.",
 "بررسی امنیتی کامل نشد؛ تیک «ربات نیستم» رو بزن و دوباره امتحان کن.": "The security check did not finish; tick “I’m not a robot” and try again.",
 "ارسال نظر موقتاً در دسترس نیست؛ کمی بعد دوباره امتحان کن.": "Sending reviews is temporarily unavailable; please try again shortly.",
 "ممنون! نظرت برای بررسی ارسال شد و بعد از تأیید نمایش داده می‌شه.": "Thanks! Your review was sent for approval and will appear once approved.",
 "ارسال نشد؛ کمی بعد دوباره تلاش کن.": "Could not send; please try again shortly.",
 "ارسال نشد؛ اتصال اینترنت رو بررسی کن.": "Could not send; check your internet connection.",
 "ملوگلس یک موزیک پلیر برای اندروید است که با ظاهر شیشه‌ای و امکانات شخصی‌سازی فراوان، تجربهٔ شنیدن موسیقی رو دلپذیرتر می‌کنه. جست‌وجوی هوشمند بین آهنگ‌ها، حالت DJ، استایل‌های متنوع پخش، اشتراک‌گذاری درون‌برنامه‌ای آهنگ‌ها و ساخت اتاق آهنگ برای گوش دادن با دوستان، از جمله امکانات پیشرفتهٔ ملوگلس هستن.": "MeloGlass is an Android music player that makes listening more enjoyable with its glass look and extensive personalization. Smart search across your songs, DJ mode, a variety of player styles, in-app song sharing and song rooms for listening with friends are among its advanced features.",
 "طراحی شیشه‌ای": "Glass design",
 "تم و رنگ دلخواه، امکان گذاشتن پس‌زمینه از گالری گوشی، قابلیت موشن بلور": "Custom theme and colors, a background from your phone's gallery, and a motion blur effect",
 "امکان انتخاب استایل‌های مختلف پخش به همراه شخصی‌سازی ویژوالایزر صدا": "Choose from different player styles, plus visualizer customization",
 "مینی‌پلیر شیشه‌ای همراه با اکولایزر": "Glass mini player with an equalizer",
 "دسته‌بندی‌های آماده در صفحهٔ خانه": "Ready-made categories on the home screen",
 "امکان ایجاد گروه‌های تو در تو": "Create nested groups",
 "امکان قفل کردن گروه با پین و اثر انگشت": "Lock groups with a PIN or fingerprint",
 "صف پخش با قابلیت جابه‌جایی دستی آهنگ‌ها": "Play queue with manual reordering of songs",
 "فیلتر کردن فایل‌های صوتی ضبط‌شده و نشان ندادن در لیست آهنگ‌ها": "Recorded audio files are filtered out and kept out of your song list",
 "جست‌وجوی هوشمند بین آهنگ‌ها با امکان پیدا کردن آهنگ حتی با غلط املایی": "Smart search across your songs that finds a track even with a spelling mistake",
 "امکان پیدا کردن آهنگ‌ها با جست‌وجوی فینگلیش": "Find songs by searching in Finglish",
 "حالت 8k با چرخش نرم صدا بین چپ و راست به همراه پژواک": "8k mode with smooth left–right sound rotation plus echo",
 "قابلیت DJ با امکان اتصال دو آهنگ به یکدیگر و حذف اضافه‌بیت‌های بینشان": "DJ mode: join two songs together and trim the extra beats between them",
 "قابلیت اصلاح گروهی اسم خواننده‌ها (نشان ندادن اسم سایت‌ها و کانال‌های پخش آهنگ در اسم و خوانندهٔ هر آهنگ)": "Bulk-edit artist names (keeps website and music-channel names out of each song's title and artist)",
 "استخراج صدا از ویدیو": "Extract audio from video",
 "ساخت آهنگ تماس": "Make call ringtones",
 "قابلیت ایجاد اتاق آهنگ بین دوستان و گوش دادن همزمان به یک آهنگ": "Create a song room for friends and listen to the same song at the same time",
 "امکان ارسال درون‌برنامه‌ای آهنگ‌ها": "In-app song sending",
 "ملوگلس؛ موزیک پلیر اندروید با طراحی شیشه‌ای، با ظاهری که از شنیدن آهنگ‌هات لذت ببری.": "MeloGlass: an Android music player with a glass design, with a look that makes you enjoy your songs.",
 "صفحه‌بندی نظرات": "Reviews pagination",
 "صفحهٔ قبل": "Previous page",
 "صفحهٔ بعد": "Next page"
};
  var PH = { fa: ["طراحی شیشه‌ای", "جست‌وجوی هوشمند فارسی و فینگلیش", "اکولایزر ۵ باند و استودیو صدا", "ویژوالایزر هم‌رنگ تم", "حالت DJ و اتصال دو آهنگ", "اتاق آهنگ برای گوش دادن با دوستان", "حالت رانندگی با دکمه‌های بزرگ"], en: ["a glass design", "smart Persian & Finglish search", "a 5-band equalizer and audio studio", "a visualizer that matches your theme", "DJ mode to join two songs", "a song room to listen with friends", "a driving mode with big buttons"] };
  var META = {"title": "MeloGlass – Offline Android Music Player with Equalizer & Visualizer", "desc": "MeloGlass is an offline Android music player with a glass design, smart Persian and Finglish search, a 5-band equalizer and a sound visualizer.", "ogtitle": "MeloGlass – Offline Android Music Player"};

  var root = document.documentElement;
  var I = { lang: root.lang === 'en' ? 'en' : 'fa' };
  I.t = function (s) { return I.lang === 'en' && Object.prototype.hasOwnProperty.call(EN, s) ? EN[s] : s; };
  I.num = function (n) { n = String(n); return I.lang === 'en' ? n : n.replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.charAt(+d); }); };
  I.phrases = function () { return PH[I.lang]; };
  window.MELO_I18N = I;

  var SKIP = { typed: 1, year: 1, revAvg: 1, revCount: 1, revMsg: 1, revList: 1, fTabs: 1 };   /* filled in by scripts */
  var ATT = ['aria-label', 'placeholder', 'title', 'alt'];
  var texts = new WeakMap(), attrs = new WeakMap();
  function skipped(el) { while (el && el !== document.body) { if (el.id && SKIP[el.id]) return true; el = el.parentNode; } return false; }
  function has(k) { return Object.prototype.hasOwnProperty.call(EN, k); }

  var translated = false;
  function translate(lang) {
    if (lang !== 'en' && !translated) return;        /* page is already Persian and was never switched: nothing to restore */
    translated = true;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (n) {
      var p = n.parentNode;
      if (!p || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.nodeName) || skipped(p)) return;
      var orig = texts.has(n) ? texts.get(n) : n.nodeValue, key = orig.trim();
      if (!key || !has(key)) return;
      texts.set(n, orig);
      n.nodeValue = lang === 'en' ? orig.replace(key, function () { return EN[key]; }) : orig;
    });
    [].forEach.call(document.querySelectorAll('[aria-label],[placeholder],[title],[alt]'), function (el) {
      var o = attrs.get(el) || {};
      ATT.forEach(function (a) {
        if (!el.hasAttribute(a)) return;
        var cur = o.hasOwnProperty(a) ? o[a] : el.getAttribute(a);
        if (!has(cur.trim())) return;
        o[a] = cur; el.setAttribute(a, lang === 'en' ? EN[cur.trim()] : cur);
      });
      attrs.set(el, o);
    });
  }

  /* <title> and meta tags */
  var M = {
    title: document.title,
    desc: (document.querySelector('meta[name="description"]') || {}).content,
    ogt: (document.querySelector('meta[property="og:title"]') || {}).content,
    ogd: (document.querySelector('meta[property="og:description"]') || {}).content,
    twt: (document.querySelector('meta[name="twitter:title"]') || {}).content,
    twd: (document.querySelector('meta[name="twitter:description"]') || {}).content,
    loc: (document.querySelector('meta[property="og:locale"]') || {}).content
  };
  function setMeta(sel, v) { var e = document.querySelector(sel); if (e && v) e.setAttribute('content', v); }
  function meta(lang) {
    var en = lang === 'en';
    document.title = en ? META.title : M.title;
    setMeta('meta[name="description"]', en ? META.desc : M.desc);
    setMeta('meta[property="og:title"]', en ? META.ogtitle : M.ogt);
    setMeta('meta[property="og:description"]', en ? META.desc : M.ogd);
    setMeta('meta[name="twitter:title"]', en ? META.ogtitle : M.twt);
    setMeta('meta[name="twitter:description"]', en ? META.desc : M.twd);
    setMeta('meta[property="og:locale"]', en ? 'en_US' : M.loc);
  }

  I.refresh = function () { translate(I.lang); };
  I.set = function (lang) {
    lang = lang === 'en' ? 'en' : 'fa';
    I.lang = lang; root.lang = lang; root.dir = lang === 'en' ? 'ltr' : 'rtl';
    try { localStorage.setItem('meloglass_lang', lang); } catch (e) {}
    translate(lang); meta(lang);
    window.dispatchEvent(new CustomEvent('melo:lang', { detail: { lang: lang } }));
  };

  /* first paint in the saved language (no event: the other scripts start afterwards and read I.lang) */
  root.lang = I.lang; root.dir = I.lang === 'en' ? 'ltr' : 'rtl';
  if (I.lang === 'en') { translate('en'); meta('en'); }
})();
