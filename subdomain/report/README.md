# report.meloglass (ساب‌دامین گزارش)

## ساختار
- index.html — صفحه و فرم
- css/style.css — تم ملوگلس
- js/main.js — دریافت اطلاعات دستگاه، اعتبارسنجی، ارسال
- fonts/ — فایل IRANSans.woff2 را اینجا بگذارید (همان فایل سایت اصلی)

## ارسال اطلاعات از اپ به سایت
اپ باید صفحه را با پارامتر در لینک باز کند:

https://report.meloglass.ir/?platform=android&os=14&model=Pixel%207&app=1.0.4.10

- platform: android یا other
- os: عدد نسخه اندروید (مثلاً 14)
- model: مدل دستگاه (URL-encoded)
- app: نسخه اپ (اختیاری)

مثال Kotlin:
val url = "https://report.meloglass.ir/?platform=android" +
  "&os=" + Build.VERSION.RELEASE +
  "&model=" + Uri.encode(Build.MANUFACTURER + " " + Build.MODEL) +
  "&app=" + Uri.encode(BuildConfig.VERSION_NAME)

## مقصد فرم
در js/main.js مقدار REPORT_ENDPOINT را به آدرس بک‌اند بدهید. فرم یک JSON با POST می‌فرستد:
name, email, subject, message, platform, osVersion, deviceModel, appVersion, infoSource, userAgent, language, sentAt

## ورکر کلودفلر (worker/)
فرم -> Cloudflare Worker -> ربات تلگرام

1. در تلگرام از @BotFather ربات بسازید و توکن را بگیرید.
2. به ربات پیام بدهید (یا اگر گروه/کانال است، ربات را ادمین کنید) و chat id را بگیرید.
3. در پوشه worker:
   npm i -g wrangler
   wrangler login
   wrangler secret put BOT_TOKEN
   wrangler secret put CHAT_ID
   wrangler deploy
4. آدرس ورکر (مثلاً https://meloglass-report.USERNAME.workers.dev) را در js/main.js داخل REPORT_ENDPOINT بگذارید.
5. در wrangler.toml مقدار ALLOWED_ORIGIN را به آدرس واقعی ساب‌دامین گزارش تغییر دهید.
