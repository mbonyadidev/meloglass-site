/**
 * MeloGlass reviews API (Cloudflare Worker).
 *
 *   site (meloglass.ir)  --POST /review-->  Worker  --sendMessage-->  your bot (with ✅ / ❌ buttons)
 *   you press ✅  -->  bot webhook  -->  Worker moves the review to the "approved" list (KV)
 *   site  --GET /reviews-->  Worker  -->  approved reviews only
 *
 * Nothing is published without your approval, and only YOUR account can approve (OWNER_ID).
 * Secrets (BOT_TOKEN, OWNER_ID, WEBHOOK_SECRET, TURNSTILE_SECRET, IP_SALT) live in Cloudflare, never in the repo.
 */

const MAX_BODY = 4096;                 // bytes accepted from the browser
const PER_IP_PER_HOUR = 3;             // submissions per visitor per hour
const PER_DAY_TOTAL = 100;             // global safety cap per day
const PENDING_TTL = 14 * 24 * 3600;    // a review that you never answer expires after 14 days
const MAX_APPROVED = 300;
const LINK_RE = /(https?:\/\/|www\.|t\.me\/|\.(com|ir|net|org|io|me|xyz|top|ru|ly)\b)/i;
// control characters + bidi overrides / isolates (they can be used to spoof text)
const BAD_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (req.method === 'OPTIONS') return preflight(req, env);
      if (url.pathname === '/reviews' && req.method === 'GET') return getReviews(req, env);
      if (url.pathname === '/review' && req.method === 'POST') return postReview(req, env);
      if (url.pathname.startsWith('/hook/') && req.method === 'POST') return webhook(req, env, url);
      return reply(req, env, { error: 'not_found' }, 404);
    } catch (err) {
      console.error('unhandled', err && err.message);
      return reply(req, env, { error: 'server_error' }, 500);
    }
  },
};

/* ---------------------------------------------------------------- helpers */

function allowedOrigin(req, env) {
  const o = req.headers.get('Origin');
  const list = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  return o && list.includes(o) ? o : null;
}

function reply(req, env, data, status = 200, extra = {}) {
  const h = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
    ...extra,
  };
  const o = allowedOrigin(req, env);
  if (o) h['Access-Control-Allow-Origin'] = o;
  return new Response(JSON.stringify(data), { status, headers: h });
}

function preflight(req, env) {
  const o = allowedOrigin(req, env);
  if (!o) return new Response(null, { status: 403 });
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': o,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    },
  });
}

function safeEq(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

async function sha256Hex(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function newId() {
  const b = crypto.getRandomValues(new Uint8Array(9));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_');   // 12 url-safe chars
}

function cleanLine(s, max) {
  return String(s ?? '').normalize('NFC').replace(BAD_CHARS, '').replace(/\s+/g, ' ').trim().slice(0, max);
}
function cleanText(s, max) {
  return String(s ?? '').normalize('NFC').replace(/\r/g, '').replace(BAD_CHARS, '')
    .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
}

async function bot(env, method, body) {
  const r = await fetch(`${env.BOT_API || 'https://api.telegram.org'}/bot${env.BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`bot ${method} -> ${r.status}`);
  return r.json();
}

async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) throw new Error('TURNSTILE_SECRET is not set');
  if (typeof token !== 'string' || token.length < 10 || token.length > 2048) return false;
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  const d = await r.json();
  return !!d.success;
}

async function rateLimited(env, ip) {
  const day = new Date().toISOString().slice(0, 10);
  const dayKey = `day:${day}`;
  const total = parseInt((await env.REVIEWS.get(dayKey)) || '0', 10);
  if (total >= PER_DAY_TOTAL) return true;
  const h = (await sha256Hex(`${ip}|${env.IP_SALT || ''}`)).slice(0, 24);   // the IP itself is never stored
  const key = `rl:${h}:${Math.floor(Date.now() / 3600000)}`;
  const n = parseInt((await env.REVIEWS.get(key)) || '0', 10);
  if (n >= PER_IP_PER_HOUR) return true;
  await env.REVIEWS.put(key, String(n + 1), { expirationTtl: 7200 });
  await env.REVIEWS.put(dayKey, String(total + 1), { expirationTtl: 172800 });
  return false;
}

/* ---------------------------------------------------------------- public API */

async function getReviews(req, env) {
  const list = (await env.REVIEWS.get('approved', 'json')) || [];
  const out = list.slice(0, 60).map((r) => ({ n: r.n, r: r.r, t: r.t, d: r.d }));
  return reply(req, env, { reviews: out }, 200, { 'Cache-Control': 'public, max-age=60' });
}

async function postReview(req, env) {
  if (!allowedOrigin(req, env)) return reply(req, env, { error: 'forbidden' }, 403);
  if (!(req.headers.get('Content-Type') || '').toLowerCase().startsWith('application/json')) return reply(req, env, { error: 'bad_type' }, 415);
  if ((parseInt(req.headers.get('Content-Length') || '0', 10)) > MAX_BODY) return reply(req, env, { error: 'too_large' }, 413);
  const raw = await req.text();
  if (raw.length > MAX_BODY) return reply(req, env, { error: 'too_large' }, 413);

  let b;
  try { b = JSON.parse(raw); } catch { return reply(req, env, { error: 'bad_json' }, 400); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return reply(req, env, { error: 'bad_json' }, 400);

  if (b.website) return reply(req, env, { ok: true });          // honeypot field filled in -> bot; pretend success

  const name = cleanLine(b.name, 40) || 'کاربر ملوگلس';
  const text = cleanText(b.text, 600);
  const rating = Number(b.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return reply(req, env, { error: 'bad_rating' }, 400);
  if (text.length < 5) return reply(req, env, { error: 'too_short' }, 400);
  if (LINK_RE.test(text) || LINK_RE.test(name)) return reply(req, env, { error: 'no_links' }, 400);

  const ip = req.headers.get('CF-Connecting-IP') || '';
  if (!(await verifyTurnstile(env, b.token, ip))) return reply(req, env, { error: 'captcha' }, 403);
  if (await rateLimited(env, ip)) return reply(req, env, { error: 'rate_limited' }, 429);

  const id = newId();
  const item = { n: name, r: rating, t: text, d: new Date().toISOString().slice(0, 10) };
  await env.REVIEWS.put(`pending:${id}`, JSON.stringify(item), { expirationTtl: PENDING_TTL });

  try {
    await bot(env, 'sendMessage', {
      chat_id: env.OWNER_ID,
      text: `📝 نظر جدید برای ملوگلس\n\n👤 ${name}\n⭐ ${rating}/5\n\n💬 ${text}\n\n🆔 ${id}`,   // plain text: no markup, nothing to inject
      reply_markup: { inline_keyboard: [[{ text: '✅ تایید', callback_data: `a:${id}` }, { text: '❌ رد', callback_data: `r:${id}` }]] },
    });
  } catch (err) {
    console.error('send failed', err.message);
    await env.REVIEWS.delete(`pending:${id}`);
    return reply(req, env, { error: 'upstream' }, 502);
  }
  return reply(req, env, { ok: true });
}

/* ---------------------------------------------------------------- bot webhook (only you can approve) */

async function webhook(req, env, url) {
  if (!env.WEBHOOK_SECRET || !safeEq(url.pathname.slice('/hook/'.length), env.WEBHOOK_SECRET)) return new Response('not found', { status: 404 });
  const hdr = req.headers.get('X-Telegram-Bot-Api-Secret-Token');
  if (hdr !== null && !safeEq(hdr, env.WEBHOOK_SECRET)) return new Response('unauthorized', { status: 401 });

  let upd;
  try { upd = await req.json(); } catch { return new Response('ok'); }
  const cq = upd && upd.callback_query;
  if (!cq) return new Response('ok');

  if (String(cq.from && cq.from.id) !== String(env.OWNER_ID)) {               // anyone else pressing a button is ignored
    await bot(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: '⛔' }).catch(() => {});
    return new Response('ok');
  }

  const [act, id] = String(cq.data || '').split(':');
  if (!['a', 'r', 'd'].includes(act) || !/^[A-Za-z0-9_-]{8,24}$/.test(id || '')) {
    await bot(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'نامعتبر' }).catch(() => {});
    return new Response('ok');
  }

  let status = '', keep = false;
  if (act === 'a') {
    const p = await env.REVIEWS.get(`pending:${id}`, 'json');
    if (!p) status = '⚠️ قبلاً بررسی شده یا منقضی شده';
    else {
      const list = (await env.REVIEWS.get('approved', 'json')) || [];
      list.unshift({ id, n: p.n, r: p.r, t: p.t, d: p.d });
      await env.REVIEWS.put('approved', JSON.stringify(list.slice(0, MAX_APPROVED)));
      await env.REVIEWS.delete(`pending:${id}`);
      status = '✅ تایید شد و روی سایت منتشر می‌شه (تا ۱ دقیقه)'; keep = true;
    }
  } else if (act === 'r') {
    await env.REVIEWS.delete(`pending:${id}`);
    status = '❌ رد شد';
  } else {
    const list = (await env.REVIEWS.get('approved', 'json')) || [];
    await env.REVIEWS.put('approved', JSON.stringify(list.filter((r) => r.id !== id)));
    status = '🗑 از سایت حذف شد';
  }

  await bot(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: status.slice(0, 60) }).catch(() => {});
  const m = cq.message;
  if (m && m.chat) {
    await bot(env, 'editMessageText', {
      chat_id: m.chat.id, message_id: m.message_id,
      text: `${m.text || ''}\n\n${status}`,
      reply_markup: { inline_keyboard: keep ? [[{ text: '🗑 حذف از سایت', callback_data: `d:${id}` }]] : [] },
    }).catch(() => {});
  }
  return new Response('ok');
}
