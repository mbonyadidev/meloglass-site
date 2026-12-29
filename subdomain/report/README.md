# report.meloglass (Worker + static site)

subdomain/report/
- wrangler.toml
- src/worker.js   -> API: POST /api/report -> checks -> Telegram
- public/         -> the website (index.html, css, js, fonts, _headers)

## Cloudflare (Workers Builds)
- Root directory: subdomain/report
- Build command: (empty)
- Deploy command: npx wrangler deploy
- Secrets (Settings > Variables and secrets): BOT_TOKEN, CHAT_ID, TURNSTILE_SECRET
- Domain: Settings > Domains & Routes > Add > Custom domain > report.meloglass.ir

## Turnstile
1. Dashboard > Turnstile > Add widget. Hostnames: report.meloglass.ir (add the workers.dev host while testing).
2. Site key  -> public/index.html, data-sitekey="..."
3. Secret key -> Worker secret TURNSTILE_SECRET

## App -> site
https://report.meloglass.ir/?platform=android&os=14&model=Pixel%207&app=1.0.4.10
