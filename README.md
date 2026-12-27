# MeloGlass Website

وب‌سایت معرفی **ملوگلس (MeloGlass)**؛ موزیک پلیر آفلاین اندروید با طراحی شیشه‌ای.
سایت کاملاً استاتیک است (HTML / CSS / JavaScript خالص)، بدون بیلد و بدون وابستگی.

## امکانات صفحه

- انیمیشن ابتدای صفحه: میله‌های شیشه‌ای ← لوگو ← نوشته‌شدن اسم؛ هر ۵ ثانیه می‌ترکه و از اول شروع می‌شه
- بخش معرفی: حلقهٔ CD به یک باکس تبدیل می‌شه، CD به گوشهٔ بالا-راست می‌ره و بعد متن‌ها ظاهر می‌شن
- تیتر با افکت تایپ که ویژگی‌های مختلف ملوگلس رو یکی‌یکی می‌نویسه و پاک می‌کنه
- متن‌ها و باکس‌ها با اسکرول با انیمیشن ظاهر می‌شن
- ویژگی‌ها به‌صورت تب و نوار کشویی (swipe در موبایل)
- نظرات کاربران، سوالات متداول، دانلود
- فوتر با اکولایزر شیشه‌ای و بازتاب آینه‌ای
- راست‌به‌چپ، ریسپانسیو، پشتیبانی از `prefers-reduced-motion`

## ساختار پروژه

```
site/
├─ index.html  robots.txt  sitemap.xml  manifest.webmanifest
├─ css/      fonts.css  base.css  hero.css  sections.css  footer.css
├─ js/       config.js        تنظیم لینک‌های دانلود و آدرس ثبت نظر
│            reviews-data.js  نظرات
│            hero.js          انیمیشن ابتدای صفحه (لوپ ۵ ثانیه‌ای)
│            about.js         صحنهٔ CD و باکس
│            features.js     تب‌ها و نوار کشویی ویژگی‌ها
│            foot-eq.js      اکولایزر شیشه‌ای فوتر
│            bg-icons.js  logo-text.js  ui.js  reviews.js
└─ assets/   fonts/  img/
```

## اجرا روی کامپیوتر

فایل `site/index.html` رو مستقیم توی مرورگر باز کن، یا اگه سرور محلی می‌خوای:

```bash
cd site
python3 -m http.server 8080
# http://localhost:8080
```

## تنظیمات

- لینک‌های دانلود: `site/js/config.js`
- نظرات کاربران: `site/js/reviews-data.js` (موارد `sample:true` با برچسب «نمونه» نمایش داده می‌شن؛ با نظرات واقعی جایگزینشون کن)

> فایل‌های `.apk` و `.zip` در `.gitignore` هستن. پیشنهاد می‌شه APK رو از بخش **Releases** گیت‌هاب منتشر کنی و لینکش رو توی `config.js` بذاری.

## سئو

جزئیات و کلمات کلیدی در [SEO.md](SEO.md). قبل از انتشار آدرس سایت رو با `python3 scripts/set-site-url.py <آدرس>` جایگزین کن.

## انتشار روی GitHub Pages

1. پروژه رو روی یک مخزن گیت‌هاب push کن (شاخهٔ `main`).
2. در مخزن: **Settings ← Pages ← Source** رو روی **GitHub Actions** بذار.
3. با هر push، workflow فایل `.github/workflows/pages.yml` پوشهٔ `site` رو منتشر می‌کنه.

## فونت‌ها و مجوز

کد وب‌سایت با مجوز [MIT](LICENSE) منتشر شده. فونت‌ها (IRANSans، Quicksand، Pacifico) و نام و لوگوی ملوگلس مجوز و حقوق خودشون رو دارن و مشمول مجوز MIT نیستن.

توسعه‌دهنده: [thebonyadi.ir](https://thebonyadi.ir)
