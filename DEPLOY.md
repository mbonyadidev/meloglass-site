# راه‌اندازی و امنیت (GitHub Pages + Cloudflare)

معماری:

```
مرورگر ──► meloglass.ir (GitHub Pages، پشت Cloudflare)
   │
   └─ ارسال نظر ──► api.meloglass.ir (Cloudflare Worker)
                       ├─ بررسی Turnstile، محدودیت تعداد، اعتبارسنجی
                       ├─ ارسال به ربات تو با دکمه‌های ✅ تایید / ❌ رد
                       └─ بعد از تایید تو: ذخیره در KV ──► نمایش روی سایت (GET /reviews)
```

هیچ نظری بدون تایید تو منتشر نمی‌شه و فقط اکانت خودت (`OWNER_ID`) می‌تونه تایید کنه.
توکن ربات و کلیدهای مخفی فقط توی Cloudflare ذخیره می‌شن؛ هیچ‌کدوم توی مخزن گیت‌هاب نیستن.

---

## ۱) گیت‌هاب

1. مخزن رو بساز و push کن (شاخهٔ `main`).
2. **Settings ← Pages ← Source = GitHub Actions**.
3. **Settings ← Pages ← Custom domain** = `meloglass.ir` (فایل `site/CNAME` هم همین رو داره).
4. دامنه رو **Verify** کن (Account Settings ← Pages ← Add a domain؛ یک رکورد TXT می‌خواد). این کار جلوی hijack شدن دامنه رو می‌گیره.
5. روی اکانت گیت‌هاب 2FA فعال کن و برای شاخهٔ `main` یک Branch protection بذار.
6. بعد از صدور گواهی، **Enforce HTTPS** رو تیک بزن.

## ۲) Cloudflare (DNS و SSL)

رکوردهای DNS برای `meloglass.ir`:

| نوع | نام | مقدار |
| --- | --- | --- |
| A | `@` | `185.199.108.153` و `185.199.109.153` و `185.199.110.153` و `185.199.111.153` (چهار رکورد) |
| CNAME | `www` | `USERNAME.github.io` |

- موقع اولین صدور گواهی توسط گیت‌هاب، رکوردها رو **DNS only** (ابر خاکستری) بذار. بعد از اینکه گواهی صادر شد، روی **Proxied** (ابر نارنجی) بزن.
- **SSL/TLS ← Overview = Full (strict)**
- **SSL/TLS ← Edge Certificates**: Always Use HTTPS = روشن، Minimum TLS = 1.2، Automatic HTTPS Rewrites = روشن، **HSTS** رو فعال کن.
- یک Redirect Rule: `www.meloglass.ir` ← `https://meloglass.ir` (301).
- **Security ← Bots**: Bot Fight Mode = روشن.

### هدرهای امنیتی
گیت‌هاب پیج‌ها اجازهٔ تنظیم هدر نمی‌ده، پس از Cloudflare اضافه‌شون کن:
**Rules ← Transform Rules ← Modify Response Header** (روی `meloglass.ir`):

| هدر | مقدار |
| --- | --- |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://api.meloglass.ir https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` |

(یک نسخهٔ `<meta>` از همین CSP، بدون `frame-ancestors`، توی `index.html` هست.)

## ۳) Turnstile (کپچای رایگان کلودفلر)

1. **Turnstile ← Add widget**؛ Domain: `meloglass.ir` و `www.meloglass.ir`؛ Mode: Managed.
2. **Site key** رو (عمومی) توی `site/js/config.js` در `turnstileSiteKey` بذار.
3. **Secret key** رو فقط به‌عنوان secret به Worker بده (مرحلهٔ بعد).

## ۴) Worker و ربات

نیازمندی: Node.js و حساب Cloudflare. همهٔ دستورها داخل پوشهٔ `worker`:

```bash
cd worker
npm install -g wrangler        # یا npx wrangler ...
wrangler login

# دیتابیس KV (آی‌دی خروجی رو توی wrangler.toml جایگزین PASTE_YOUR_KV_NAMESPACE_ID_HERE کن)
wrangler kv namespace create REVIEWS

# کلیدهای مخفی (هر کدوم مقدارش رو می‌پرسه)
wrangler secret put BOT_TOKEN          # توکن ربات از BotFather (یا بله)
wrangler secret put OWNER_ID           # آی‌دی عددی اکانت تو
wrangler secret put WEBHOOK_SECRET     # یک رشتهٔ تصادفی بلند، فقط A-Z a-z 0-9 _ -
wrangler secret put TURNSTILE_SECRET   # Secret key ویجت Turnstile
wrangler secret put IP_SALT            # یک رشتهٔ تصادفی (برای هش کردن IP؛ خود IP ذخیره نمی‌شه)

wrangler deploy
```

ساخت رشتهٔ تصادفی: `openssl rand -hex 24`

اگه ربات **بله** هست، توی `wrangler.toml` مقدار `BOT_API` رو `https://tapi.bale.ai` بذار (و مطمئن شو ربات بله webhook رو پشتیبانی می‌کنه؛ اگه نه، با ربات تلگرام کار کن).

### وصل کردن webhook ربات

تلگرام:
```bash
curl "https://api.telegram.org/bot<BOT_TOKEN>/setWebhook" \
  -d "url=https://api.meloglass.ir/hook/<WEBHOOK_SECRET>" \
  -d "secret_token=<WEBHOOK_SECRET>" \
  -d 'allowed_updates=["callback_query"]'
```
بله: همین دستور با `https://tapi.bale.ai/bot<BOT_TOKEN>/setWebhook` (بدون `secret_token` اگه پشتیبانی نمی‌شه؛ آدرس مخفی هم محافظ هست).

قبل از این، توی ربات یک بار `/start` بزن تا ربات اجازهٔ پیام دادن به تو رو داشته باشه.

## ۵) تست

1. توی سایت یک نظر بفرست ← باید توی ربات پیام با دکمه‌های ✅ / ❌ بیاد.
2. ✅ رو بزن ← بعد از حداکثر ۱ دقیقه روی سایت نمایش داده می‌شه (کش ۶۰ ثانیه‌ای).
3. بعد از تایید، دکمهٔ «🗑 حذف از سایت» توی همون پیام می‌مونه؛ برای برداشتن نظر ازش استفاده کن.
4. تست خودکار منطق Worker: `cd worker && npm test`

## لایه‌های امنیتی که فعاله

- هیچ نظری بدون تایید خودت منتشر نمی‌شه، و تایید فقط از `OWNER_ID` پذیرفته می‌شه
- آدرس webhook مخفی + بررسی هدر secret
- Turnstile + فیلد honeypot + محدودیت ۳ نظر در ساعت برای هر بازدیدکننده و ۱۰۰ نظر در روز کل
- فقط origin خود سایت (`ALLOWED_ORIGINS`) اجازهٔ ارسال داره (CORS)
- اعتبارسنجی سمت سرور: طول، امتیاز ۱ تا ۵، حذف کاراکترهای کنترلی و bidi، رد لینک
- متن‌ها فقط با `textContent` توی صفحه می‌شن (XSS ممکن نیست) و پیام ربات متن ساده است
- IP کاربر ذخیره نمی‌شه (فقط هش نمک‌دار برای محدودیت، با انقضای ۲ ساعته)
- CSP، HSTS و بقیهٔ هدرهای امنیتی
- نظرهای تاییدنشده بعد از ۱۴ روز خودکار پاک می‌شن
