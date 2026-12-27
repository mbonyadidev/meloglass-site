import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

class KV {
  constructor() { this.m = new Map(); }
  async get(k, type) { const v = this.m.get(k); if (v === undefined) return null; return type === 'json' ? JSON.parse(v) : v; }
  async put(k, v) { this.m.set(k, String(v)); }
  async delete(k) { this.m.delete(k); }
}
const ORIGIN = 'https://meloglass.ir';
const mkEnv = () => ({ REVIEWS: new KV(), ALLOWED_ORIGINS: `${ORIGIN},https://www.meloglass.ir`, BOT_API: 'https://bot.test', BOT_TOKEN: 'T', OWNER_ID: '111', WEBHOOK_SECRET: 'sec_123', TURNSTILE_SECRET: 'ts', IP_SALT: 'salt' });

let botCalls = [];
globalThis.fetch = async (url, init) => {
  if (String(url).includes('turnstile')) {
    const tok = init.body.get('response');
    return new Response(JSON.stringify({ success: tok === 'good-token-123' }));
  }
  botCalls.push({ url: String(url), body: JSON.parse(init.body) });
  return new Response(JSON.stringify({ ok: true }));
};

const post = (env, body, { origin = ORIGIN, ip = '1.2.3.4', raw } = {}) =>
  worker.fetch(new Request('https://api.meloglass.ir/review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(origin ? { Origin: origin } : {}), 'CF-Connecting-IP': ip },
    body: raw ?? JSON.stringify(body),
  }), env);
const good = { name: 'علی', rating: 5, text: 'برنامه خیلی خوبیه، ممنون', token: 'good-token-123' };

test('valid review goes to the bot with approve/reject buttons, not to the site', async () => {
  botCalls = []; const env = mkEnv();
  const r = await post(env, good);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.equal(botCalls.length, 1);
  assert.equal(botCalls[0].body.chat_id, '111');
  assert.match(botCalls[0].body.reply_markup.inline_keyboard[0][0].callback_data, /^a:/);
  assert.equal(botCalls[0].body.parse_mode, undefined);
  const pub = await (await worker.fetch(new Request('https://api.meloglass.ir/reviews', { headers: { Origin: ORIGIN } }), env)).json();
  assert.deepEqual(pub.reviews, []);
});

test('rejects: foreign origin, bad captcha, links, bad rating, big body, wrong content-type', async () => {
  const env = mkEnv();
  assert.equal((await post(env, good, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await post(env, good, { origin: null })).status, 403);
  assert.equal((await post(env, { ...good, token: 'nope-nope-nope' })).status, 403);
  assert.equal((await post(env, { ...good, text: 'سایت من http://spam.example' })).status, 400);
  assert.equal((await post(env, { ...good, text: 'بیا www.spam.io' })).status, 400);
  assert.equal((await post(env, { ...good, rating: 9 })).status, 400);
  assert.equal((await post(env, { ...good, rating: '5; DROP' })).status, 400);
  assert.equal((await post(env, { ...good, text: 'ab' })).status, 400);
  assert.equal((await post(env, null, { raw: 'x'.repeat(5000) })).status, 413);
  assert.equal((await post(env, null, { raw: '{bad json' })).status, 400);
  const r = await worker.fetch(new Request('https://api.meloglass.ir/review', { method: 'POST', headers: { 'Content-Type': 'text/plain', Origin: ORIGIN }, body: '{}' }), env);
  assert.equal(r.status, 415);
});

test('honeypot is silently accepted but never reaches the bot', async () => {
  botCalls = []; const env = mkEnv();
  const r = await post(env, { ...good, website: 'http://bot.example' });
  assert.equal(r.status, 200); assert.equal(botCalls.length, 0);
});

test('rate limit: 3 per hour per visitor', async () => {
  const env = mkEnv();
  for (let i = 0; i < 3; i++) assert.equal((await post(env, good, { ip: '9.9.9.9' })).status, 200);
  assert.equal((await post(env, good, { ip: '9.9.9.9' })).status, 429);
  assert.equal((await post(env, good, { ip: '8.8.8.8' })).status, 200);
});

test('control and bidi characters are stripped', async () => {
  botCalls = []; const env = mkEnv();
  await post(env, { ...good, name: 'a\u202Ebc\u0007d', text: 'متن\u2066 تست\u200F معمولی' });
  const t = botCalls[0].body.text;
  assert.ok(!/[\u202E\u0007\u2066\u200F]/.test(t));
});

test('only the owner can approve; approved review is public; owner can remove it', async () => {
  botCalls = []; const env = mkEnv();
  await post(env, { ...good, text: '<img src=x onerror=alert(1)> نظر تست' });
  const id = botCalls[0].body.reply_markup.inline_keyboard[0][0].callback_data.slice(2);
  const hook = (secret, from, data) => worker.fetch(new Request(`https://api.meloglass.ir/hook/${secret}`, {
    method: 'POST', body: JSON.stringify({ callback_query: { id: 'q', from: { id: from }, data, message: { chat: { id: 111 }, message_id: 5, text: 'orig' } } }),
  }), env);
  const list = async () => (await (await worker.fetch(new Request('https://api.meloglass.ir/reviews'), env)).json()).reviews;

  assert.equal((await hook('wrong', 111, `a:${id}`)).status, 404);
  await hook('sec_123', 999, `a:${id}`);                       // someone else
  assert.equal((await list()).length, 0);
  await hook('sec_123', 111, `a:${id}`);                       // the owner
  const l = await list();
  assert.equal(l.length, 1);
  assert.equal(l[0].r, 5);
  assert.equal(l[0].id, undefined);                            // ids are not exposed
  assert.ok(l[0].t.includes('<img'));                          // stored as plain data; the site renders it with textContent
  await hook('sec_123', 111, `a:${id}`);                       // pressing twice does nothing
  assert.equal((await list()).length, 1);
  await hook('sec_123', 111, `d:${id}`);
  assert.equal((await list()).length, 0);
});

test('reject removes the pending review', async () => {
  botCalls = []; const env = mkEnv();
  await post(env, good);
  const id = botCalls[0].body.reply_markup.inline_keyboard[0][1].callback_data.slice(2);
  await worker.fetch(new Request('https://api.meloglass.ir/hook/sec_123', { method: 'POST', body: JSON.stringify({ callback_query: { id: 'q', from: { id: 111 }, data: `r:${id}`, message: { chat: { id: 111 }, message_id: 1, text: 'x' } } }) }), env);
  assert.equal(await env.REVIEWS.get(`pending:${id}`), null);
});

test('CORS preflight only for the real site', async () => {
  const env = mkEnv();
  const ok = await worker.fetch(new Request('https://api.meloglass.ir/review', { method: 'OPTIONS', headers: { Origin: ORIGIN } }), env);
  assert.equal(ok.status, 204);
  const bad = await worker.fetch(new Request('https://api.meloglass.ir/review', { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } }), env);
  assert.equal(bad.status, 403);
});
