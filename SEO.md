# سئو (SEO)

## قبل از انتشار
آدرس واقعی سایت رو جایگزین `https://YOUR-DOMAIN.example` کن (canonical، Open Graph، JSON-LD، robots.txt و sitemap.xml):

```bash
python3 scripts/set-site-url.py https://username.github.io/meloglass
```

بعد از انتشار، `sitemap.xml` رو توی Google Search Console ثبت کن و آدرس صفحه رو در URL Inspection تست کن.

## کلمات کلیدی هدف
| گروه | کلمات |
| --- | --- |
| برند | ملوگلس، MeloGlass |
| اصلی | موزیک پلیر اندروید، موزیک پلیر آفلاین، پخش‌کنندهٔ موسیقی اندروید، موزیک پلیر فارسی، دانلود موزیک پلیر اندروید |
| ویژگی | پلیر شیشه‌ای، Liquid Glass، اکولایزر اندروید، اکولایزر ۵ باند، تقویت بیس، ویژوالایزر صدا، استودیو صدا |
| جست‌وجو | جست‌وجوی فینگلیش، جست‌وجوی هوشمند آهنگ فارسی |
| ابزار | DJ اندروید، اتاق آهنگ، تایمر خواب، ویرایش تگ آهنگ، ساخت رینگتون، متن آهنگ LRC |
| انگلیسی | Android music player, offline music player, Persian music player, music player with equalizer |

این کلمات در `title`، `meta description`، `meta keywords`، تیترها، متن بخش‌ها و بخش «سوالات متداول» استفاده شدن. `meta keywords` رو گوگل نادیده می‌گیره و بیشتر برای بعضی موتورهای جست‌وجوی دیگه مفیده؛ تأثیر اصلی از متن و ساختار صفحه میاد.

## چی انجام شده
- عنوان و توضیحات یکتا، `canonical`، `robots` و `theme-color`
- Open Graph و Twitter Card با تصویر `assets/img/og-image.png` (۱۲۰۰×۶۳۰)
- داده ساختاریافته JSON-LD: `WebSite`، `SoftwareApplication` و `FAQPage` (سوالات با متن قابل‌مشاهدهٔ صفحه یکی هستن)
- بخش «سوالات متداول» برای عبارت‌های پرسشی و جست‌وجوهای طولانی
- `robots.txt`، `sitemap.xml` (همراه با تصویر) و `manifest.webmanifest`
- preload فونت‌های اصلی برای سرعت بهتر، و `alt` برای تصاویر

## پیشنهادهای بعدی
- بعد از فعال شدن لینک‌های دانلود، `offers` (قیمت/رایگان بودن) رو به JSON-LD اضافه کن تا نتیجهٔ غنی‌تری نمایش داده بشه.
- با ثبت نظرهای واقعی می‌تونی `aggregateRating` اضافه کنی (نظرهای «نمونه» رو در داده ساختاریافته نذار).
- اگه سایت رو روی دامنهٔ اختصاصی می‌ذاری، HTTPS رو فعال کن و یک نسخهٔ واحد (با یا بدون `www`) رو نگه دار.
