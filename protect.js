// =====================================================
//  protect.js — حماية المحتوى للطلاب (الأستاذ غير مشمول)
//  يمنع: تحديد النص ونسخه، الضغط المطوّل لحفظ الصور، القائمة، السحب، الطباعة
//  ويضيف علامة مائية خفيفة باسم الطالب على الشاشة، حتى لو صوّر الشاشة يبين منو
//  ويخفي المحتوى لما يطلع الطالب من التطبيق (صورة التطبيقات الأخيرة)
//  يشتغل تلقائياً من firebase-config.js لحسابات الطلاب (اسم مستخدم) فقط
// =====================================================
(function () {
  let on = false, mark = null;
  const root = document.documentElement;

  const css = document.createElement("style");
  css.textContent =
    "html.aj-protect body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
    "html.aj-protect input,html.aj-protect textarea,html.aj-protect select,html.aj-protect [contenteditable=true]" +
    "{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}" +
    "html.aj-protect img{-webkit-user-drag:none;user-drag:none}" +
    "#ajMark{position:fixed;inset:0;pointer-events:none;z-index:2147483000;background-repeat:repeat;opacity:.08}" +
    "html.dark #ajMark{opacity:.11}" +
    "html.aj-protect.aj-away body>*:not(#ajMark){filter:blur(22px)}" +
    "@media print{html.aj-protect body{display:none!important}}";
  (document.head || root).appendChild(css);

  const editable = t => t && t.closest && t.closest("input,textarea,select,[contenteditable=true]");
  const block = e => { if (on && !editable(e.target)) e.preventDefault(); };
  ["copy", "cut", "contextmenu", "dragstart", "selectstart"].forEach(ev =>
    document.addEventListener(ev, block, true));
  // Ctrl+C / Ctrl+P / Ctrl+S على الكمبيوتر
  document.addEventListener("keydown", e => {
    if (!on || !(e.ctrlKey || e.metaKey)) return;
    const k = (e.key || "").toLowerCase();
    if (k === "p" || k === "s" || ((k === "c" || k === "x" || k === "a") && !editable(e.target))) e.preventDefault();
  }, true);
  addEventListener("beforeprint", () => { if (on) root.classList.add("aj-away"); });
  addEventListener("afterprint", () => root.classList.remove("aj-away"));
  document.addEventListener("visibilitychange", () => {
    if (on) root.classList.toggle("aj-away", document.visibilityState === "hidden");
  });

  const xml = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
  function tile(label) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="260" height="160">' +
      '<text x="130" y="80" text-anchor="middle" transform="rotate(-25 130 80)" fill="#808080" ' +
      'font-family="Tajawal,Arial,sans-serif" font-size="15">' + xml(label) + '</text></svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }

  window.AJProtect = {
    start(label) {
      on = true;
      root.classList.add("aj-protect");
      if (!mark) { mark = document.createElement("div"); mark.id = "ajMark"; mark.setAttribute("aria-hidden", "true"); }
      mark.style.backgroundImage = tile(String(label || "AJ English").slice(0, 60));
      if (!mark.isConnected) document.body.appendChild(mark);
    },
    stop() {
      on = false;
      root.classList.remove("aj-protect", "aj-away");
      if (mark) mark.remove();
    }
  };
})();
