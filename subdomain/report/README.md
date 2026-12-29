# report.meloglass (Worker + static site)

subdomain/report/
- wrangler.toml
- src/worker.js   -> API: POST /api/report -> Telegram
- public/         -> the website (index.html, css, js, fonts)

## Cloudflare (Workers Builds)
- Root directory: subdomain/report
- Build command: (empty)
- Deploy command: npx wrangler deploy
- Secrets (Settings > Variables and Secrets): BOT_TOKEN, CHAT_ID
- Domain: Settings > Domains & Routes > Add > Custom domain > report.meloglass.ir

## App -> site
https://report.meloglass.ir/?platform=android&os=14&model=Pixel%207&app=1.0.4.10
