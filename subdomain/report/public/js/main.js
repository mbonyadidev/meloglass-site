/* MeloGlass report form
 *
 * The app opens this page with query parameters (see README.md):
 *   ?platform=android&os=14&model=Pixel%207&app=1.0.4.10
 * Anything the app sends wins; whatever is missing is detected from the browser.
 * The user can switch device info off; then nothing about the device is sent.
 */
const REPORT_ENDPOINT = "/api/report"; // same Worker serves the site and the API

// "Back to the app" button.
// APP_PACKAGE must be the exact applicationId of the Android app (see android/app/build.gradle). If it is wrong the app cannot be launched.
// APP_FALLBACK_URL is opened ONLY on desktop browsers (a phone never goes to the website, it only tries to open the app).
const APP_PACKAGE = "io.meloglass";
const APP_FALLBACK_URL = "https://meloglass.ir";

const $ = (id) => document.getElementById(id);
const form = $("reportForm");
const fields = { platform: $("platform"), osVersion: $("osVersion"), deviceModel: $("deviceModel") };
const touched = { platform: false, osVersion: false, deviceModel: false };

try { $("year").textContent = new Date().toLocaleDateString("fa-IR-u-ca-persian", { year: "numeric" }); }
catch (_) { $("year").textContent = new Date().getFullYear(); }

/* ---------- device info ---------- */
const params = new URLSearchParams(location.search);
const pick = (...keys) => {
  for (const k of keys) {
    const v = params.get(k);
    if (v && v.trim()) return v.trim().slice(0, 80);
  }
  return "";
};

function setSource(state, text) {
  $("sourceNote").dataset.state = state;
  $("sourceText").textContent = text;
  $("infoSource").value = state;
}

function fromApp() {
  const platform = pick("platform", "device").toLowerCase();
  const os = pick("os", "os_version", "osVersion", "android");
  const model = pick("model", "device_model", "deviceModel");
  const app = pick("app", "app_version", "appVersion");
  if (app) $("appVersion").value = app;

  if (!platform && !os && !model) return false;
  fields.platform.value = platform && platform !== "android" ? "other" : "android";
  if (os) fields.osVersion.value = /^\d/.test(os) && fields.platform.value === "android" ? "Android " + os : os;
  if (model) fields.deviceModel.value = model;
  return true;
}

async function fromBrowser() {
  const ua = navigator.userAgent || "";
  const isAndroid = /Android/i.test(ua);
  fields.platform.value = isAndroid || !/Windows|iPhone|iPad|Mac|Linux/i.test(ua) ? "android" : "other";

  let os = "", model = "";
  const m = ua.match(/Android\s([\d.]+)(?:;\s*([^;)]+?))?(?:\sBuild|\)|;)/i);
  if (m) {
    os = "Android " + m[1];
    if (m[2] && m[2].trim() !== "K") model = m[2].trim(); // Chrome freezes the model to "K"
  }
  try {
    if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
      const h = await navigator.userAgentData.getHighEntropyValues(["model", "platformVersion", "platform"]);
      if (h.model) model = h.model;
      if (h.platformVersion && /android/i.test(h.platform || "")) os = "Android " + h.platformVersion.split(".")[0];
      if (h.platform && !/android/i.test(h.platform)) fields.platform.value = "other";
    }
  } catch (_) { /* not supported */ }

  if (!isAndroid && !os) os = (ua.match(/(Windows NT [\d.]+|iPhone OS [\d_]+|Mac OS X [\d_.]+)/) || [""])[0].replace(/_/g, ".");
  if (os && !touched.osVersion) fields.osVersion.value = os;
  if (model && !touched.deviceModel) fields.deviceModel.value = model;
  return Boolean(os || model);
}

async function initDevice() {
  if (fromApp()) {
    setSource("app", "این اطلاعات به‌صورت خودکار از طریق اپلیکیشن ملوگلس پر شده است.");
    return;
  }
  const ok = await fromBrowser();
  if (ok) setSource("browser", "این اطلاعات از مرورگر شما تشخیص داده شد؛ اگر درست نیست اصلاحش کنید.");
  else setSource("manual", "اطلاعات دستگاه تشخیص داده نشد؛ لطفاً در صورت امکان خودتان وارد کنید.");
}
initDevice();

Object.keys(fields).forEach((k) =>
  fields[k].addEventListener("input", () => {
    touched[k] = true;
    if ($("sourceNote").dataset.state !== "manual") setSource("manual", "اطلاعات دستگاه را خودتان ویرایش کرده‌اید.");
  })
);

/* ---------- share-device switch ---------- */
const share = $("shareDevice");
function syncShare() {
  $("deviceFields").disabled = !share.checked;
  $("switchText").textContent = share.checked ? "ارسال: فعال" : "ارسال: غیرفعال";
}
share.addEventListener("change", syncShare);
syncShare();

/* ---------- validation ---------- */
$("message").addEventListener("input", (e) => ($("count").textContent = e.target.value.length));

const rules = {
  name: (v) => (v.trim().length >= 2 ? "" : "نام را وارد کنید."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "یک ایمیل معتبر وارد کنید."),
  subject: (v) => (v.trim().length >= 3 ? "" : "موضوع را بنویسید."),
  message: (v) => (v.trim().length >= 10 ? "" : "مشکل را کمی کامل‌تر توضیح دهید (حداقل ۱۰ حرف)."),
};

function validate() {
  let ok = true;
  for (const k in rules) {
    const el = $(k);
    const msg = rules[k](el.value);
    el.closest(".field").classList.toggle("invalid", Boolean(msg));
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    document.querySelector(`.err[data-for="${k}"]`).textContent = msg;
    if (msg && ok) { el.focus(); ok = false; }
  }
  return ok;
}

/* ---------- progress button ---------- */
const btn = $("sendBtn");
const label = $("sendLabel");
const faNum = (n) => Number(n).toLocaleString("fa-IR");
let timer = null, progress = 0;

function setProgress(p) {
  progress = p;
  btn.style.setProperty("--p", p);
  label.textContent = "در حال ارسال… " + faNum(Math.round(p)) + "٪";
}
function startProgress() {
  btn.classList.add("loading");
  btn.disabled = true;
  setProgress(3);
  // fetch gives no upload progress for such a tiny request, so the bar eases toward 90%
  // and jumps to 100% when the server answers
  timer = setInterval(() => setProgress(Math.min(90, progress + (92 - progress) * 0.07 + 0.4)), 120);
}
function finishProgress(success) {
  clearInterval(timer);
  if (success) {
    setProgress(100);
    return new Promise((r) => setTimeout(r, 450));
  }
  btn.classList.remove("loading");
  btn.disabled = false;
  btn.style.setProperty("--p", 0);
  label.textContent = "ارسال";
  return Promise.resolve();
}

/* ---------- submit ---------- */
const status = $("status");
const errorText = {
  turnstile_failed: "تأیید امنیتی ناموفق بود. دوباره تیک امنیتی را بزنید.",
  rate_limited: "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.",
  invalid_input: "اطلاعات واردشده معتبر نیست. فرم را بررسی کنید.",
  payload_too_large: "متن بیش از حد طولانی است.",
};

/* Cloudflare Turnstile, rendered explicitly so its theme follows the page theme (light / dark) */
const TURNSTILE_SITE_KEY = "0x4AAAAAAHHXriJ2aVMZybgk"; // public key of the widget (same one that was in index.html)
let tsId = null;
const pageTheme = () => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
function renderTurnstile() {
  if (!window.turnstile) return;
  if (tsId !== null) { try { window.turnstile.remove(tsId); } catch (_) {} tsId = null; }
  tsId = window.turnstile.render("#tsBox", {
    sitekey: TURNSTILE_SITE_KEY, theme: pageTheme(), language: "fa", action: "report",
    "error-callback": () => { $("tsErr").textContent = "بارگذاری تأیید امنیتی ناموفق بود؛ صفحه را دوباره باز کنید."; },
    callback: () => { $("tsErr").textContent = ""; },
  });
}
window.__meloReportTs = renderTurnstile;
{
  const sc = document.createElement("script");
  sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__meloReportTs";
  sc.async = true; sc.defer = true;
  sc.onerror = () => { $("tsErr").textContent = "تأیید امنیتی بارگذاری نشد؛ اتصال اینترنت یا فیلترشکن را بررسی کنید."; };
  document.head.appendChild(sc);
}
// re-draw the widget in the matching colours when the visitor switches light / dark (only if it is not solved yet)
new MutationObserver(() => {
  const solved = (form.querySelector('[name="cf-turnstile-response"]') || {}).value;
  if (!solved) renderTurnstile();
}).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

function resetTurnstile() {
  try { if (window.turnstile && tsId !== null) window.turnstile.reset(tsId); } catch (_) {}
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  status.textContent = ""; status.className = "status";
  $("tsErr").textContent = "";
  if (!validate()) return;

  const token = (form.querySelector('[name="cf-turnstile-response"]') || {}).value || "";
  if (!token) {
    $("tsErr").textContent = "لطفاً تیک تأیید امنیتی را کامل کنید.";
    return;
  }

  const data = {
    name: $("name").value, email: $("email").value, subject: $("subject").value, message: $("message").value,
    website: $("hp_c").value, // honeypot, the server drops the request if filled
    turnstileToken: token,
    language: navigator.language,
    shareDevice: share.checked,
  };
  if (share.checked) {
    data.platform = fields.platform.value;
    data.osVersion = fields.osVersion.value;
    data.deviceModel = fields.deviceModel.value;
    data.appVersion = $("appVersion").value;
    data.infoSource = $("infoSource").value;
  }

  startProgress();
  try {
    const r = await fetch(REPORT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const res = await r.json().catch(() => ({}));
    if (!r.ok || !res.ok) {
      const err = new Error(res.error || "HTTP " + r.status);
      err.code = res.error;
      throw err;
    }
    await finishProgress(true);
    $("reportCard").hidden = true;
    $("doneCard").hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    await finishProgress(false);
    status.textContent = errorText[err.code] || "ارسال انجام نشد. اتصال اینترنت را بررسی کنید و دوباره امتحان کنید.";
    status.classList.add("bad");
    resetTurnstile();
  }
});

$("againBtn").addEventListener("click", () => {
  form.reset();
  $("count").textContent = "0";
  $("doneCard").hidden = true;
  $("reportCard").hidden = false;
  btn.classList.remove("loading");
  btn.disabled = false;
  btn.style.setProperty("--p", 0);
  label.textContent = "ارسال";
  syncShare();
  resetTurnstile();
  fields.platform.value = "android";
  fromApp() || fromBrowser();
});

/* ---------- back to the app ---------- */
const openBtn = $("openAppBtn");
const openLabel = $("openAppLabel");
const openNote = $("openAppNote");
const UA = navigator.userAgent || "";
const isAndroid = /Android/i.test(UA) || params.get("platform") === "android";
const isWebView = /Android/i.test(UA) && /;\s*wv\)/.test(UA);

// phones/tablets: "Back to the app"; desktop: "Back to the MeloGlass website"
openLabel.textContent = isAndroid ? "بازگشت به برنامه" : "بازگشت به سایت ملوگلس";

openBtn.addEventListener("click", () => {
  openNote.textContent = "";

  // desktop: there is no app to return to, so go to the website
  if (!isAndroid) { location.href = APP_FALLBACK_URL; return; }

  // the report page is shown inside a WebView of the app itself: just close / go back to the app screen
  if (isWebView) {
    try { window.close(); } catch (_) {}
    if (history.length > 1) history.back();
    openNote.textContent = "برای بازگشت به برنامه از دکمهٔ «بازگشت» گوشی استفاده کنید.";
    return;
  }

  // Android browser: launch the app's main screen. No browser_fallback_url on purpose: the user must never end up on the website.
  location.href =
    "intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;" +
    "package=" + APP_PACKAGE + ";end";

  // if the page is still in front after a moment, the app did not open (not installed / wrong package)
  setTimeout(() => {
    if (document.visibilityState === "visible") {
      openNote.textContent = "برنامه باز نشد. لطفاً ملوگلس را به‌صورت دستی از صفحهٔ اصلی گوشی باز کنید.";
    }
  }, 2000);
});
