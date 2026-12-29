/* MeloGlass report form
 *
 * 1) Set REPORT_ENDPOINT to the URL that receives the report (JSON POST).
 * 2) The app opens this page with query parameters (see README.md):
 *      ?platform=android&os=14&model=Pixel%207&app=1.0.4.10
 *    Anything the app sends wins; whatever is missing is detected from the browser.
 */
const REPORT_ENDPOINT = "https://meloglass-report.m-bonyadi-dev.workers.dev"; 

const $ = (id) => document.getElementById(id);
const form = $("reportForm");
const fields = {
  platform: $("platform"),
  osVersion: $("osVersion"),
  deviceModel: $("deviceModel"),
};
const touched = { platform: false, osVersion: false, deviceModel: false };

$("year").textContent = new Date().getFullYear();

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
  const n = $("sourceNote");
  n.dataset.state = state;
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
    // Chrome freezes the UA model to "K" — ignore that placeholder
    if (m[2] && m[2].trim() !== "K") model = m[2].trim();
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

(async function initDevice() {
  if (fromApp()) {
    setSource("app", "این اطلاعات به‌صورت خودکار از طریق اپلیکیشن ملوگلس پر شده است.");
    return;
  }
  const ok = await fromBrowser();
  if (ok) setSource("browser", "این اطلاعات از مرورگر شما تشخیص داده شد؛ اگر درست نیست اصلاحش کنید.");
  else setSource("manual", "اطلاعات دستگاه تشخیص داده نشد؛ لطفاً در صورت امکان خودتان وارد کنید.");
})();

Object.keys(fields).forEach((k) =>
  fields[k].addEventListener("input", () => {
    touched[k] = true;
    if ($("sourceNote").dataset.state !== "manual") setSource("manual", "اطلاعات دستگاه را خودتان ویرایش کرده‌اید.");
  })
);

/* ---------- validation + submit ---------- */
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

const status = $("status");
const btn = $("sendBtn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  status.textContent = ""; status.className = "status";
  if (!validate()) return;
  if ($("website").value) return; // honeypot

  const data = Object.fromEntries(new FormData(form).entries());
  delete data.website;
  data.userAgent = navigator.userAgent;
  data.language = navigator.language;
  data.sentAt = new Date().toISOString();

  btn.classList.add("loading");
  try {
    if (REPORT_ENDPOINT) {
      const r = await fetch(REPORT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
    } else {
      console.info("Demo mode, report not sent:", data);
      await new Promise((r) => setTimeout(r, 600));
    }
    $("reportCard").hidden = true;
    $("doneCard").hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    status.textContent = "ارسال انجام نشد. اتصال اینترنت را بررسی کنید و دوباره امتحان کنید.";
    status.classList.add("bad");
  } finally {
    btn.classList.remove("loading");
  }
});

$("againBtn").addEventListener("click", () => {
  form.reset();
  $("count").textContent = "0";
  $("doneCard").hidden = true;
  $("reportCard").hidden = false;
  fields.platform.value = "android";
  fromApp() || fromBrowser();
});
