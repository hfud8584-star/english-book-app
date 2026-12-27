// =====================================================
//  sw.js — يحفظ ملفات التطبيق في الهاتف ليعمل بدون إنترنت
//  مهم: كلما عدّلت ملفات التطبيق غيّر رقم النسخة (v3 → v4) ليصل التحديث للطلاب
//  (محتوى الكتاب لا يحتاج ذلك؛ يأتي من Firebase)
// =====================================================
const VERSION = "english-book-v49";
const FILES = ["./", "index.html", "sullam.html", "app.js", "auth.js", "ai.js", "classroom.js", "firebase-config.js",
               "grades-import-data.js", "manifest.json", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  // cache: "reload" = نجيب الملفات الجديدة من السيرفر، مو النسخة القديمة المخزّنة بالمتصفح
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
  self.skipWaiting();
});

// حذف النسخ القديمة
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});

// نحفظ فقط ملفات التطبيق ومكتبة Firebase، ولا نتدخل في اتصالات Firebase نفسها
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  const ours = url.origin === location.origin || url.hostname === "www.gstatic.com" ||
               url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (e.request.method !== "GET" || !ours) return;
  // من المحفوظ أولاً (فتح فوري)، ونحدّث النسخة المحفوظة بالخلفية للمرة الجاية
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request);
    // ملفاتنا نتأكد منها من السيرفر كل مرة (no-cache)، حتى التحديث يوصل بأول فتحة بعده
    const req = url.origin === location.origin && e.request.mode !== "navigate" ? new Request(e.request, { cache: "no-cache" }) : e.request;
    const net = fetch(req).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; });
    if (hit) { net.catch(() => {}); return hit; }
    return net.catch(() => caches.match(e.request));
  }))
});
