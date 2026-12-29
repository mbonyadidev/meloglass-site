/**
 * MeloGlass report -> Telegram
 * One Cloudflare Worker: serves the static site (public/) and receives the form on POST /api/report,
 * then sends it to a Telegram chat.
 *
 * Secrets (never put in code):  BOT_TOKEN, CHAT_ID
 * Variable (wrangler.toml):     ALLOWED_ORIGIN   e.g. https://report.meloglass.ir
 */

const MAX = { name: 80, email: 120, subject: 120, message: 3000, short: 80 };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Everything except the API is the static site (public/ folder)
    if (url.pathname !== "/api/report") return env.ASSETS.fetch(request);

    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);
    const originOk = allowed.length === 0 || allowed.includes(origin);

    const cors = {
      "Access-Control-Allow-Origin": originOk && origin ? origin : allowed[0] || "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin",
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), {
        status,
        headers: { "Content-Type": "application/json; charset=utf-8", ...cors },
      });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
    if (!originOk) return json({ ok: false, error: "forbidden_origin" }, 403);

    let d;
    try {
      d = await request.json();
    } catch {
      return json({ ok: false, error: "bad_json" }, 400);
    }

    const clean = (v, n) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, n);
    const r = {
      name: clean(d.name, MAX.name),
      email: clean(d.email, MAX.email),
      subject: clean(d.subject, MAX.subject),
      message: clean(d.message, MAX.message),
      platform: clean(d.platform, 20),
      osVersion: clean(d.osVersion, MAX.short),
      deviceModel: clean(d.deviceModel, MAX.short),
      appVersion: clean(d.appVersion, 30),
      infoSource: clean(d.infoSource, 20),
      language: clean(d.language, 20),
    };

    if (r.name.length < 2 || r.subject.length < 3 || r.message.length < 10 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email)) {
      return json({ ok: false, error: "invalid_input" }, 422);
    }

    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const sourceFa = { app: "اپلیکیشن", browser: "مرورگر", manual: "ورود دستی" }[r.infoSource] || "نامشخص";
    const platformFa = r.platform === "android" ? "اندروید" : "سایر";
    const time = new Date().toLocaleString("fa-IR", { timeZone: "Asia/Tehran" });

    const head =
      `📩 <b>گزارش جدید ملوگلس</b>\n\n` +
      `👤 <b>نام:</b> ${esc(r.name)}\n` +
      `✉️ <b>ایمیل:</b> <code>${esc(r.email)}</code>\n` +
      `📝 <b>موضوع:</b> ${esc(r.subject)}\n\n` +
      `<b>مشکل:</b>\n`;
    const tail =
      `\n\n📱 <b>اطلاعات دستگاه</b> (منبع: ${sourceFa})\n` +
      `• دستگاه: ${platformFa}\n` +
      `• سیستم‌عامل: <code>${esc(r.osVersion || "—")}</code>\n` +
      `• مدل: <code>${esc(r.deviceModel || "—")}</code>\n` +
      (r.appVersion ? `• نسخه اپ: <code>${esc(r.appVersion)}</code>\n` : "") +
      `\n🕒 ${time}`;

    // Telegram limit is 4096 chars; trim the message body if needed
    const room = 4096 - head.length - tail.length - 20;
    let body = esc(r.message);
    if (body.length > room) body = body.slice(0, Math.max(0, room)) + "…";
    const text = head + body + tail;

    if (!env.BOT_TOKEN || !env.CHAT_ID) return json({ ok: false, error: "server_not_configured" }, 500);

    try {
      const tg = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.CHAT_ID,
          text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      });
      if (!tg.ok) {
        console.log("telegram error", tg.status, await tg.text());
        return json({ ok: false, error: "telegram_failed" }, 502);
      }
    } catch (e) {
      console.log("telegram fetch failed", String(e));
      return json({ ok: false, error: "telegram_unreachable" }, 502);
    }

    return json({ ok: true });
  },
};
