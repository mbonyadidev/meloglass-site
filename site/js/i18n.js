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
 "طراحی شیشه‌ای": "glass design",
 "دانلود ملوگلس": "Download MeloGlass",
 "ملوگلس چیه؟": "What is MeloGlass?",
 "پلیر موسیقی برای اندروید": "A music player for Android",
 "ملوگلس یک موزیک پلیر برای اندروید است با ظاهر شیشه‌ای (Liquid Glass). آهنگ‌های خودت رو از حافظهٔ گوشی پیدا می‌کنه، مرتب می‌کنه و با ویژوالایزر، استودیو صدا و جست‌وجوی هوشمند فارسی و فینگلیش پخش می‌کنه؛ بدون ثبت‌نام.": "MeloGlass is an Android music player with a glass (Liquid Glass) look. It finds the songs on your phone, organizes them, and plays them with a visualizer, an audio studio and smart search in Persian and Finglish (Persian typed in Latin letters), with no sign-up.",
 "بدون ثبت‌نام": "No sign-up",
 "فارسی و English": "Persian & English",
 "۵ باند اکولایزر": "5-band equalizer",
 "اندروید ۸ به بالا": "Android 8 and up",
 "ویژگی‌ها و قابلیت‌های ملوگلس": "MeloGlass features and capabilities",
 "هر چیزی که در آخرین به‌روزرسانی ملوگلس منتشر شده.": "Everything shipped in the latest MeloGlass update.",
 "دسته‌بندی ویژگی‌ها": "Feature categories",
 "پخش و ظاهر": "Playback & Look",
 "Playback & Look": "پخش و ظاهر",
 "طراحی شیشه‌ای (Liquid Glass) با نوار پایین دایره‌ای که موقع جابه‌جایی خم می‌شه": "Liquid Glass design with a round bottom bar that bends as you move around",
 "تم و رنگ دلخواه، پس‌زمینه از گالری با برش عکس، و حرکت پس‌زمینه با تکان گوشی": "Custom theme and colors, a gallery background with photo cropping, and background motion that follows your phone's tilt",
 "چند استایل برای صفحهٔ پخش و ویژوالایزر صدا (میله‌ای، مداری، موج، طیف، حلقه و ...)، همه هم‌رنگ تم": "Several styles for the player screen and the sound visualizer (bars, orbital, wave, spectrum, ring and more), all matching your theme",
 "مینی‌پلیر با انیمیشن تبدیل از صفحهٔ پخش، اسم متحرک مثل زیرنویس اخبار، و دکمهٔ پخش/توقف که با انیمیشن تغییر شکل می‌ده": "A mini player with a morphing transition from the player screen, a scrolling title like a news ticker, and a play/pause button that animates its shape",
 "حالت رانندگی با دکمه‌های بزرگ": "Driving mode with big buttons",
 "فارسی و انگلیسی کامل، راست‌به‌چپ، با پیش‌فرضِ زبان گوشی": "Full Persian and English, right-to-left support, defaulting to your phone's language",
 "کتابخانه و سازمان‌دهی": "Library & Organization",
 "Library": "کتابخانه و سازمان‌دهی",
 "صفحهٔ خانه با کارت‌های کناری: پیشنهاد این ساعت، آخرین پخش، تازه‌ها، پرپخش، فراموش‌شده و محبوب": "A home screen with side cards: suggested for this hour, last played, new, most played, forgotten and favorites",
 "گروه و زیرگروه برای آهنگ‌ها، با عکس و مسیر کامل": "Groups and subgroups for songs, with pictures and full paths",
 "قفل گروه با پین یا اثر انگشت؛ پین با باکس‌های جدا مثل کد ورود تلگرام": "Group lock with a PIN or fingerprint; the PIN uses separate boxes like Telegram's login code",
 "صف پخش با کشیدن برای جابه‌جایی، «پخش بعدی»، و انتخاب چندتایی": "Play queue with drag to reorder, “Play next”, and multi-select",
 "پخش تصادفی هوشمند": "Smart shuffle",
 "اسکن عمیق پوشه‌های تلگرام، شیرایت، بلوتوث، دانلود و پیام‌رسان‌ها (پیام‌های صوتی فیلتر می‌شن)": "Deep scan of Telegram, SHAREit, Bluetooth, Downloads and messenger folders (voice messages are filtered out)",
 "جست‌وجو": "Search",
 "Smart Search": "جست‌وجو",
 "جست‌وجوی هوشمند که غلط تایپی، «ي/ك» عربی، اعراب و نیم‌فاصله رو تحمل می‌کنه": "Smart search that tolerates typos, Arabic “ي/ك”, diacritics and half-spaces",
 "فارسی و فینگلیش همدیگه رو پیدا می‌کنن («ستاره» ⇄ Setare)": "Persian and Finglish find each other (“ستاره” ⇄ Setare)",
 "جست‌وجوی صوتی («Hey Google, play ...»)": "Voice search (“Hey Google, play ...”)",
 "استودیو صدا": "Audio Studio",
 "Audio Studio": "استودیو صدا",
 "اکولایزر ۵ باند، تقویت بیس، صدای فراگیر و پژواک": "5-band equalizer, bass boost, surround sound and echo",
 "حالت 8k با چرخش نرم صدا بین چپ و راست و پژواک": "8k mode with smooth left–right sound rotation and echo",
 "DJ: وصل کردن دو آهنگ سر بیت، با افکت اتصال و فید قابل‌تنظیم": "DJ: join two songs on the beat, with a join effect and an adjustable fade",
 "پروفایل صدای جدا برای هر آهنگ، سرعت و زیر و بمی": "A separate sound profile for each song, plus speed and pitch",
 "ابزارها": "Tools",
 "Tools": "ابزارها",
 "ویرایش اطلاعات آهنگ، کاور، متن آهنگ و LRC، و نوشتن تگ داخل خود فایل": "Edit song info, cover and lyrics (including LRC), and write tags into the file itself",
 "اصلاح گروهی اسم خواننده‌ها (پاکسازی @آیدی و اسم سایت)": "Bulk-fix artist names (cleans up @ids and site names)",
 "استخراج صدا از ویدیو با کاتر و پیش‌شنیدن": "Extract audio from video with a cutter and preview",
 "ساخت رینگتون": "Make ringtones",
 "آمار شنیدن با کارت اشتراک مناسب استوری": "Listening stats with a share card that fits stories",
 "اشتراک‌گذاری": "Sharing",
 "Sharing": "اشتراک‌گذاری",
 "اتاق آهنگ: گوش دادن همزمان با دوستان، با ساعت مشترک": "Song Room: listen together with friends on a shared clock",
 "انتقال آهنگ: فرستادن آهنگ به دوست": "Song transfer: send a song to a friend",
 "دیگر ویژگی‌ها": "More",
 "More": "دیگر ویژگی‌ها",
 "اعلان با کنترل کامل، ویجت، تایمر خواب": "Notifications with full control, a widget, and a sleep timer",
 "پشتیبان‌گیری و بازنشانی تنظیمات": "Backup and restore of settings",
 "بدون نیاز به ثبت‌نام (مجوزها فقط برای موسیقی، اعلان و میکروفون برای ویژوالایزر و اثر انگشت)": "No sign-up needed (permissions are only for music, notifications, and the microphone for the visualizer and fingerprint)",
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
 "برای استفاده از ملوگلس باید ثبت‌نام کنم؟": "Do I need to sign up to use MeloGlass?",
 "نه. ملوگلس بدون ثبت‌نام و بدون ساخت حساب کاربری کار می‌کنه.": "No. MeloGlass works without sign-up and without creating an account.",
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
 "حساب کاربری": "Account",
 "بدون نیاز به ثبت‌نام": "No sign-up needed",
 "زبان": "Language",
 "مجوزها": "Permissions",
 "موسیقی، اعلان، میکروفون (ویژوالایزر) و اثر انگشت": "Music, notifications, microphone (visualizer) and fingerprint",
 "لوگوی ملوگلس": "MeloGlass logo",
 "ملوگلس؛ موزیک پلیر اندروید با طراحی شیشه‌ای. بدون ثبت‌نام، با ظاهری که از آهنگ‌هات لذت ببری.": "MeloGlass: an Android music player with a glass design. No sign-up, and a look that makes you enjoy your songs.",
 "دسترسی سریع": "Quick links",
 "مشخصات": "Specs",
 "پخش و مدیریت آهنگ‌های گوشی": "Plays and manages your phone's songs",
 "تمامی حقوق این وب‌سایت برای ملوگلس محفوظ است.": "All rights of this website are reserved for MeloGlass.",
 "توسعه‌دهنده و برنامه‌نویس": "Developer & programmer",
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
 "ممنون! نظرت برای بررسی ارسال شد و بعد از تأیید نمایش داده می‌شه.": "Thanks! Your review was sent for approval and will appear once approved.",
 "ارسال نشد؛ کمی بعد دوباره تلاش کن.": "Could not send; please try again shortly.",
 "ارسال نشد؛ اتصال اینترنت رو بررسی کن.": "Could not send; check your internet connection."
};
  var PH = { fa: ["طراحی شیشه‌ای", "جست‌وجوی هوشمند فارسی و فینگلیش", "اکولایزر ۵ باند و استودیو صدا", "ویژوالایزر هم‌رنگ تم", "حالت DJ و اتصال دو آهنگ", "اتاق آهنگ برای گوش دادن با دوستان", "حالت رانندگی با دکمه‌های بزرگ", "بدون نیاز به ثبت‌نام"], en: ["a glass design", "smart Persian & Finglish search", "a 5-band equalizer and audio studio", "a visualizer that matches your theme", "DJ mode to join two songs", "a song room to listen with friends", "a driving mode with big buttons", "no sign-up needed"] };
  var META = {"title": "MeloGlass – Offline Android Music Player with Equalizer & Visualizer", "desc": "MeloGlass is an offline Android music player with a glass design, smart Persian and Finglish search, a 5-band equalizer and a sound visualizer. No sign-up needed.", "ogtitle": "MeloGlass – Offline Android Music Player"};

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

  function translate(lang) {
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
