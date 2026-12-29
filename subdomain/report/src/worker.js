/**
 * MeloGlass report -> Telegram
 * One Cloudflare Worker: serves the static site (public/) and receives the form on POST /api/report,
 * checks it (origin, size, Turnstile, validation) and sends it to a Telegram chat.
 *
 * Secrets (never put in code):  BOT_TOKEN, CHAT_ID, TURNSTILE_SECRET
 * Variable (wrangler.toml):     ALLOWED_ORIGIN   e.g. https://report.meloglass.ir
 * Optional binding:             RATE_LIMITER     (Workers Rate Limiting, see wrangler.toml)
 */

const MAX_BODY = 16 * 1024; // bytes
const MAX = { name: 80, email: 120, subject: 120, message: 3000, short: 80 };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Everything except the API is the static site (public/ folder)
    if (url.pathname !== "/api/report") return env.ASSETS.fetch(request);

    const allowed = (env.ALLOWED_ORIGIN || "").split(",").map((s) => s.trim().replace(/\/$/, "")).filter(Boolean);
    const origin = request.headers.get("Origin") || "";
    const originOk = origin !== "" && allowed.includes(origin);

    const base = {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Vary": "Origin",
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), {
        status,
        headers: originOk ? { ...base, "Access-Control-Allow-Origin": origin } : base,
      });

    if (request.method === "OPTIONS") {
      if (!originOk) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin",
        },
      });
    }
    if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);

    // Browsers always send Origin on a cross/same-origin POST. No match (or none) = not our page.
    if (!originOk) return json({ ok: false, error: "forbidden_origin" }, 403);
    if (!(request.headers.get("Content-Type") || "").toLowerCase().includes("application/json"))
      return json({ ok: false, error: "bad_content_type" }, 415);

    const declared = Number(request.headers.get("Content-Length") || 0);
    if (declared > MAX_BODY) return json({ ok: false, error: "payload_too_large" }, 413);

    if (!env.BOT_TOKEN || !env.CHAT_ID || !env.TURNSTILE_SECRET)
      return json({ ok: false, error: "server_not_configured" }, 500);

    const ip = request.headers.get("CF-Connecting-IP") || "";

    // Optional rate limit per IP
    if (env.RATE_LIMITER) {
      try {
        const { success } = await env.RATE_LIMITER.limit({ key: ip || "unknown" });
        if (!success) return json({ ok: false, error: "rate_limited" }, 429);
      } catch (_) { /* never block users because of the limiter itself */ }
    }

    let d;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY) return json({ ok: false, error: "payload_too_large" }, 413);
      d = JSON.parse(raw);
      if (!d || typeof d !== "object" || Array.isArray(d)) throw new Error("not object");
    } catch {
      return json({ ok: false, error: "bad_json" }, 400);
    }

    // Honeypot: bots fill hidden fields. Pretend success, send nothing.
    if (typeof d.website === "string" && d.website.trim() !== "") return json({ ok: true });

    // Cloudflare Turnstile
    const token = typeof d.turnstileToken === "string" ? d.turnstileToken.slice(0, 2048) : "";
    if (!token) return json({ ok: false, error: "turnstile_failed" }, 403);
    try {
      const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });
      if (ip) body.set("remoteip", ip);
      const vr = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
      const v = await vr.json();
      const hostOk = !v.hostname || allowed.some((o) => { try { return new URL(o).hostname === v.hostname; } catch { return false; } });
      if (!v.success || !hostOk) return json({ ok: false, error: "turnstile_failed" }, 403);
    } catch {
      return json({ ok: false, error: "turnstile_unreachable" }, 502);
    }

    const clean = (v, n) =>
      String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, "").trim().slice(0, n);

    const shareDevice = d.shareDevice !== false;
    const r = {
      name: clean(d.name, MAX.name),
      email: clean(d.email, MAX.email),
      subject: clean(d.subject, MAX.subject),
      message: clean(d.message, MAX.message),
      platform: shareDevice && ["android", "other"].includes(d.platform) ? d.platform : "",
      osVersion: shareDevice ? clean(d.osVersion, MAX.short) : "",
      deviceModel: shareDevice ? clean(d.deviceModel, MAX.short) : "",
      appVersion: shareDevice ? clean(d.appVersion, 30) : "",
      infoSource: shareDevice && ["app", "browser", "manual"].includes(d.infoSource) ? d.infoSource : "",
    };

    if (r.name.length < 2 || r.subject.length < 3 || r.message.length < 10 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email)) {
      return json({ ok: false, error: "invalid_input" }, 422);
    }

    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const time = new Date().toLocaleString("fa-IR", { timeZone: "Asia/Tehran" });

    const head =
      `📩 <b>گزارش جدید ملوگلس</b>\n\n` +
      `👤 <b>نام:</b> ${esc(r.name)}\n` +
      `✉️ <b>ایمیل:</b> <code>${esc(r.email)}</code>\n` +
      `📝 <b>موضوع:</b> ${esc(r.subject)}\n\n` +
      `<b>مشکل:</b>\n`;

    let tail;
    if (shareDevice) {
      const sourceFa = { app: "اپلیکیشن", browser: "مرورگر", manual: "ورود دستی" }[r.infoSource] || "نامشخص";
      const platformFa = r.platform === "android" ? "اندروید" : r.platform === "other" ? "سایر" : "—";
      tail =
        `\n\n📱 <b>اطلاعات دستگاه</b> (منبع: ${sourceFa})\n` +
        `• دستگاه: ${platformFa}\n` +
        `• سیستم‌عامل: <code>${esc(r.osVersion || "—")}</code>\n` +
        `• مدل: <code>${esc(r.deviceModel || "—")}</code>\n` +
        (r.appVersion ? `• نسخه اپ: <code>${esc(r.appVersion)}</code>\n` : "") +
        `\n🕒 ${time}`;
    } else {
      tail = `\n\n📱 کاربر ارسال اطلاعات دستگاه را غیرفعال کرده است.\n\n🕒 ${time}`;
    }

    // Telegram limit is 4096 chars; trim the message body if needed
    const room = 4096 - head.length - tail.length - 20;
    let body = esc(r.message);
    if (body.length > room) body = body.slice(0, Math.max(0, room)) + "…";
    const text = head + body + tail;

    try {
      const tg = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: env.CHAT_ID, text, parse_mode: "HTML", disable_web_page_preview: true }),
      });
      if (!tg.ok) {
        console.log("telegram error", tg.status);
        return json({ ok: false, error: "telegram_failed" }, 502);
      }
    } catch (e) {
      console.log("telegram fetch failed");
      return json({ ok: false, error: "telegram_unreachable" }, 502);
    }

    return json({ ok: true });
  },
};
