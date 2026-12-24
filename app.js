// =====================================================
//  app.js — طريقة عمل التطبيق (الصفحات، الاختبار، الحفظ)
//  المحتوى يأتي من Firebase بعد تسجيل الدخول (انظر auth.js)
// =====================================================

const app   = document.getElementById("app");
const title = document.getElementById("title");
const back  = document.getElementById("back");

// الوحدات — يملؤها auth.js بعد موافقة الأستاذ على الطالب
let UNITS = [];

// ---------- حفظ تقدّم الطالب ----------
// progress.quiz[رقم الوحدة] = أعلى درجة (نسبة مئوية)
// progress.known[الكلمة]    = true إذا قال الطالب إنه يعرفها
// يُحفظ على الجهاز، ويُرسل أيضاً إلى حساب الطالب ليراه الأستاذ
const SAVE_KEY = "english-book-progress";
// ملفات «تدريب» و«من الحياة»: السادس بمجلده القديم، وباقي الصفوف بمجلد g<رقم>/
const gradeDir = () => { const g = window.EB && EB.grade ? EB.grade() : 6; return g === 6 ? "" : `g${g}/`; };
let progress = JSON.parse(localStorage.getItem(SAVE_KEY) || '{"quiz":{},"known":{}}');
function save() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  if (EB.onProgressSave) EB.onProgressSave(progress);
}

const openUnits = () => UNITS.filter(u => !u.locked);

// آخر مكان فتحه الطالب (الوحدة والتبويب وصفحة الكتاب) — يُحفظ على الجهاز فقط
const LAST_KEY = "aj-last-place";
let lastPlace = {};
try { lastPlace = JSON.parse(localStorage.getItem(LAST_KEY) || "{}") || {}; } catch (e) {}
function rememberPlace(unit, tab, page) {
  lastPlace = { unit, tab, page: page || (lastPlace.unit === unit ? lastPlace.page : 0) };
  try { localStorage.setItem(LAST_KEY, JSON.stringify(lastPlace)); } catch (e) {}
}

// نسبة إنجاز وحدة واحدة = متوسط (درجة الاختبار + نسبة الكلمات المحفوظة)
function unitPercent(u) {
  const quiz  = progress.quiz[u.number] || 0;
  const known = u.words.filter(w => progress.known[w.en]).length;
  const words = u.words.length ? known / u.words.length * 100 : 0;
  return Math.round((quiz + words) / 2);
}
function totalPercent() {
  const list = openUnits();
  if (!list.length) return 0;
  return Math.round(list.reduce((s, u) => s + unitPercent(u), 0) / list.length);
}

// ---------- الأيقونات (رسومات بسيطة بدل الإيموجي) ----------
const ICON_PATHS = {
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  stop:   '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  book:   '<path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5a2.5 2.5 0 0 1 2.5 2.5z"/>',
  teach:  '<rect x="3" y="3" width="18" height="12" rx="2"/><path d="M7 21l3-6M17 21l-3-6M8 8h8M8 11h5"/>',
  words:  '<path d="M4 20 9 5h1l5 15M5.5 15h8"/><path d="M17 11.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM19.5 11v6"/>',
  video:  '<rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3z"/>',
  quiz:   '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  notes:  '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  lock:   '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  unlock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
  check:  '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x:      '<path d="M6 6l12 12M18 6 6 18"/>',
  bell:   '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  chart:  '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>',
  clock:  '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  exam:   '<path d="M9 3h6l1 2h3v16H5V5h3z"/><path d="M9 12l2 2 4-4"/>',
  pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  list:   '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  down:   '<path d="m6 9 6 6 6-6"/>',
  up:     '<path d="m6 15 6-6 6 6"/>',
  back:   '<path d="M5 12h14M13 6l6 6-6 6"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  star:   '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  install:'<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
  ban:    '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
  alert:  '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  plus:   '<path d="M12 5v14M5 12h14"/>',
  dice:   '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1"/><circle cx="15.5" cy="15.5" r="1"/><circle cx="12" cy="12" r="1"/>',
  upload: '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 21h14"/>',
  flame:  '<path d="M12 2c1 3.5 5 5.5 5 10.5A5 5 0 0 1 7 12.5C7 10 8.5 8.5 9.5 7.5 9.5 10 11 11 12 11c0-3-1.5-5.5 0-9z"/><path d="M12 21a2.5 2.5 0 0 1-2.5-2.5c0-1.6 1.5-2.5 2.5-4 1 1.5 2.5 2.4 2.5 4A2.5 2.5 0 0 1 12 21z"/>',
  bolt:   '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  play:   '<path d="M7 4v16l13-8z"/>',
  pages:  '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H11v18H5.5A1.5 1.5 0 0 1 4 19.5z"/><path d="M20 4.5A1.5 1.5 0 0 0 18.5 3H13v18h5.5a1.5 1.5 0 0 0 1.5-1.5z"/><path d="M7 7h1.5M7 10h1.5M15.5 7H17M15.5 10H17"/>',
  prev:   '<path d="m9 6 6 6-6 6"/>',
  next:   '<path d="m15 6-6 6 6 6"/>',
  zoom:   '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',
  trash:  '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M9 7V4h6v3"/>'
};
function ic(name, size) {
  const st = size ? ` style="width:${size}px;height:${size}px"` : "";
  return `<svg class="ic"${st} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name] || ""}</svg>`;
}
window.ic = ic;

// ---------- شكل موحّد للتحميل والصفحات الفارغة والأخطاء ----------
// kind: "loading" | "empty" | "error"، والأيقونة اختيارية للصفحات الفارغة
function stateCard(kind, msg, icon) {
  if (kind === "error") setTimeout(() => report(String(msg).replace(/<[^>]+>/g, ""), "shown"), 0);
  const sign = kind === "loading" ? `<span class="spin" aria-hidden="true"></span>`
    : `<span class="state-ic">${ic(kind === "error" ? "alert" : (icon || "notes"), 30)}</span>`;
  return `<div class="card state ${kind}" ${kind === "loading" ? 'role="status"' : kind === "error" ? 'role="alert"' : ""}>${sign}<p>${msg}</p></div>`;
}
window.stateCard = stateCard;

// =====================================================
//  سجل المشاكل: كل خطأ يصير عند الطالب ينحفظ ويوصل للأستاذ (صفحة «المشاكل»)
//  إذا الطالب بعده ما داخل، ينحفظ بالجهاز ويوصل أول ما يدخل
// =====================================================
const APP_V = "v48";
const probSeen = new Set();
function report(msg, kind = "error") {
  msg = String(msg || "").replace(/\s+/g, " ").trim().slice(0, 500);
  if (!msg || /ResizeObserver|^Script error\.?$|fonts\.g|AbortError/i.test(msg)) return;
  if (probSeen.has(msg) || probSeen.size > 25) return; probSeen.add(msg);
  const p = { msg, kind, where: (document.getElementById("title") || {}).textContent || "", t: Date.now(), v: APP_V };
  try { const q = JSON.parse(localStorage.getItem("probQ") || "[]"); q.push(p); localStorage.setItem("probQ", JSON.stringify(q.slice(-20))); } catch (e) {}
  flushProblems();
}
async function flushProblems() {
  if (!window.EB || !EB.sendProblem) return;
  let q = [];
  try { q = JSON.parse(localStorage.getItem("probQ") || "[]"); localStorage.setItem("probQ", "[]"); } catch (e) {}
  for (const p of q) { try { await EB.sendProblem(p); } catch (e) {} }
}
addEventListener("error", e => {
  if (e.target && e.target !== window && (e.target.src || e.target.href)) {
    const u = e.target.src || e.target.href;
    if (!u || u.startsWith("data:") || u === location.href || /fonts\.g/.test(u) || (e.target.tagName === "IMG" && !e.target.getAttribute("src"))) return;
    return report("ملف ما تحمّل: " + u.split("?")[0].split("/").pop(), "load"); }
  report((e.message || "خطأ") + (e.filename ? ` (${e.filename.split("/").pop()}:${e.lineno})` : ""));
}, true);
addEventListener("unhandledrejection", e => report(e.reason && (e.reason.code ? e.reason.code + " " : "") + (e.reason && e.reason.message || e.reason)));

// مراقب «جارٍ التحميل…» داخل التطبيق: إذا بقيت شاشة تحميل أكثر من 25 ثانية
// يطلع للطالب زر «حاول مرة ثانية» بدل الانتظار للأبد، ويوصل للأستاذ بلاغ بوين علق
setInterval(() => {
  document.querySelectorAll(".state.loading").forEach(el => {
    if (el.id === "boot" || el.dataset.stuck) return;   // شاشة فتح التطبيق لها مراقب بـ index.html
    if (!el.dataset.seen) { el.dataset.seen = Date.now(); return; }
    if (Date.now() - el.dataset.seen < 25000) return;
    el.dataset.stuck = "1";
    const c = navigator.connection || {};
    report(`علق على «${(el.textContent || "").trim()}» · ` +
      (navigator.onLine === false ? "بدون إنترنت" : "متصل" + (c.effectiveType ? " " + c.effectiveType : "")), "shown");
    el.insertAdjacentHTML("beforeend", `<p>التحميل طوّل. تأكد من الإنترنت.</p>
      <button class="secondary" onclick="location.reload()">حاول مرة ثانية</button>`);
  });
}, 5000);

// =====================================================
//  النقاط (XP) وسلسلة الأيام والهدف اليومي — مثل تطبيقات تعلّم اللغات
// =====================================================
const DAILY_GOAL = 50;                       // هدف اليوم بالنقاط
const XP = { correct: 10, lessonDone: 20, wordKnown: 5 };
const today = () => new Date().toLocaleDateString("en-CA");          // مثل 2026-12-02
const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
function game() {
  progress.xp = progress.xp || 0;
  progress.streak = progress.streak || { count: 0, last: "", best: 0 };
  if (!progress.daily || progress.daily.date !== today()) progress.daily = { date: today(), xp: 0 };
  return progress;
}
// السلسلة تبقى إذا درس الطالب اليوم أو أمس، وتصير صفراً إذا غاب يوماً كاملاً
function streakNow() {
  const st = game().streak;
  return st.last && dayDiff(st.last, today()) <= 1 ? st.count : 0;
}
function addXP(n) {
  const g = game(), t = today(), st = g.streak;
  g.xp += n; g.daily.xp += n;
  let newDay = false;
  if (st.last !== t) {
    st.count = st.last && dayDiff(st.last, t) === 1 ? st.count + 1 : 1;
    st.last = t; st.best = Math.max(st.best || 0, st.count); newDay = true;
  }
  save(); updateChips();
  return newDay;
}
// الشارات الصغيرة أعلى الشاشة: السلسلة والنقاط
function updateChips(show) {
  const box = document.getElementById("chips");
  if (!box) return;
  if (show !== undefined) box.style.display = show ? "" : "none";
  game();
  box.innerHTML = `<span class="chip fire ${streakNow() ? "" : "off"}">${ic("flame")}<b class="en">${streakNow()}</b></span>
    <span class="chip xp">${ic("bolt")}<b class="en">${progress.xp}</b></span>`;
}

// ---------- أصوات قصيرة (بدون ملفات) ----------
let audioCtx = null;
function sfx(kind) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === "good" ? [660, 880] : kind === "win" ? [523, 659, 784, 1047] : [220, 180];
    notes.forEach((f, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      const t = audioCtx.currentTime + i * (kind === "win" ? 0.11 : 0.09);
      o.type = kind === "bad" ? "triangle" : "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g).connect(audioCtx.destination); o.start(t); o.stop(t + 0.25);
    });
  } catch (e) {}
}

// ---------- احتفال (قصاصات ملوّنة) ----------
function confetti() {
  const c = document.createElement("canvas");
  c.className = "confetti"; document.body.appendChild(c);
  const x = c.getContext("2d"), W = c.width = innerWidth, H = c.height = innerHeight;
  const colors = ["#c9a54e", "#ead7a4", "#2b2a28", "#4f8a5b", "#ffffff"];
  const ps = Array.from({ length: 120 }, () => ({
    x: W / 2 + (Math.random() - .5) * 80, y: H * .35, r: 3 + Math.random() * 4,
    vx: (Math.random() - .5) * 12, vy: -6 - Math.random() * 9, a: Math.random() * 6,
    c: colors[Math.random() * colors.length | 0] }));
  let f = 0;
  (function draw() {
    x.clearRect(0, 0, W, H);
    ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.a += .2;
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); });
    if (++f < 110) requestAnimationFrame(draw); else c.remove();
  })();
}

// ---------- أدوات صغيرة ----------
// النطق: الضغطة الأولى تشغّل الصوت، والضغطة الثانية على نفس الزر توقفه
// النص الطويل يُقسَّم إلى جمل، لأن بعض هواتف أندرويد تقطع الصوت في النصوص الطويلة
let speakingText = "", speakingBtn = null, speakTimer = null, sawSpeaking = false;
function setBtn(btn, playing) {
  if (!btn) return;
  if (btn.classList.contains("hot")) { btn.classList.toggle("playing", playing); return; }
  const label = btn.dataset.label;
  btn.innerHTML = ic(playing ? "stop" : "volume") + (label ? " " + (playing ? "إيقاف" : label) : "");
  btn.classList.toggle("playing", playing);
}
// أوضح صوت إنكليزي موجود في الجهاز (الأصوات الطبيعية Neural/Natural/Google أولاً)
let bestV = null;
function pickVoice() {
  const vs = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
  if (!vs.length) return null;
  const score = v => {
    const n = v.name; let s = 0;
    if (/natural|neural|online|enhanced|premium/i.test(n)) s += 50;
    if (/google us english/i.test(n)) s += 45;
    if (/samantha|ava|aria|jenny|guy|zira|allison|susan|google uk english female/i.test(n)) s += 30;
    if (/google/i.test(n)) s += 20;
    if (/en[-_]US/i.test(v.lang)) s += 10; else if (/en[-_]GB/i.test(v.lang)) s += 8;
    if (/compact|novelty|whisper|bad|bells|zarvox|trinoids|albert|jester/i.test(n)) s -= 60;
    return s;
  };
  return vs.sort((a, b) => score(b) - score(a))[0];
}
if ("speechSynthesis" in window) {
  bestV = pickVoice();
  speechSynthesis.addEventListener?.("voiceschanged", () => { bestV = pickVoice(); });
}
function utter(text, rate) {
  const s = new SpeechSynthesisUtterance(text);
  if (!bestV) bestV = pickVoice();
  if (bestV) s.voice = bestV;
  s.lang = bestV ? bestV.lang : "en-US";
  s.rate = rate; s.pitch = 1; s.volume = 1;
  return s;
}
function stopSpeak() {
  speechSynthesis.cancel();
  clearInterval(speakTimer);
  setBtn(speakingBtn, false);
  speakingText = ""; speakingBtn = null; sawSpeaking = false;
}
function speak(text, btn) {
  // ضغطة ثانية على نفس الزر (أو نفس النص) أثناء التشغيل = إيقاف
  // نعتمد على حالتنا نحن، لأن بعض هواتف أندرويد لا تخبر بدقة هل الصوت شغّال
  const again = speakingText === text && (!btn || !speakingBtn || speakingBtn === btn);
  stopSpeak();
  if (again) return;
  speakingText = text;
  speakingBtn = btn || null;
  setBtn(btn, true);
  const plain = String(text).replace(/<[^>]+>/g, " ");
  const parts = (plain.match(/[^.!?]+[.!?]*/g) || [plain]).map(p => p.trim()).filter(Boolean);
  const done = () => { if (speakingText === text) stopSpeak(); };
  parts.forEach((p, i) => {
    const s = utter(p, 0.88); // أبطأ قليلاً وواضح
    if (i === parts.length - 1) s.onend = done;
    s.onerror = e => { if (e.error !== "interrupted" && e.error !== "canceled") done(); };
    speechSynthesis.speak(s);
  });
  // احتياط: إذا انتهى الصوت ولم يصل خبر الانتهاء، نرجّع الزر لحالته
  speakTimer = setInterval(() => {
    if (speechSynthesis.speaking || speechSynthesis.pending) sawSpeaking = true;
    else if (sawSpeaking) done();
  }, 400);
}
// يتوقف الصوت إذا خرج الطالب من التطبيق أو أغلق الشاشة
document.addEventListener("visibilitychange", () => { if (document.hidden) { stopSpeak(); stopListen(); } });
// =====================================================
//  الفظ أنت: الطالب يلفظ الكلمة والتطبيق ينطيه درجة وضوح لفظه
//  يستعمل التعرّف على الصوت الموجود بالمتصفح (مجاني، ولا نحفظ أي تسجيل)
//  الدرجة = هل انفهمت الكلمة من لفظه، مو تحليل لكل صوت
// =====================================================
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
let recog = null;
function stopListen() { if (recog) { const r = recog; recog = null; try { r.abort(); } catch (e) {} r.cleanup && r.cleanup(); } }
// كلمات تنلفظ نفس الشي وتنكتب مختلف: ما نحاسب الطالب عليها
const SAME_SOUND = ["see sea", "two to too", "four for", "one won", "right write", "know no", "our hour", "buy by bye", "their there they're",
  "here hear", "week weak", "meet meat", "son sun", "eight ate", "wear where", "whether weather", "piece peace", "break brake", "whole hole",
  "new knew", "road rode", "sail sale", "tail tale", "wait weight", "way weigh", "through threw", "blue blew", "red read", "be bee",
  "mail male", "plane plain", "principal principle", "site sight cite", "flour flower", "war wore", "wood would", "steel steal", "stair stare",
  "fair fare", "pair pear", "bored board", "allowed aloud", "scene seen", "waste waist", "past passed", "role roll", "cell sell", "sent cent scent"];
const NUMS = { 0: "zero", 1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten" };
function sndWord(w) {
  w = NUMS[w] || w;
  const g = SAME_SOUND.find(x => x.split(" ").includes(w));
  if (g) return g.split(" ")[0];
  // الإملاء البريطاني والأمريكي سوا
  return w.replace(/isation/, "ization").replace(/is(e|ed|es|ing)$/, "iz$1").replace(/our(s|ed|ing|ite|ful)?$/, "or$1").replace(/tre(s)?$/, "ter$1").replace(/ll(ed|ing|er)$/, "l$1");
}
const sndNorm = t => String(t || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/\(.*?\)/g, " ").replace(/&/g, " and ").replace(/[^a-z0-9' ]+/g, " ")
  .split(/\s+/).filter(Boolean).map(sndWord).join(" ");
function editDist(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return row[b.length];
}
// أول احتمال مطابق = 100، احتمال بعده = 85، وغيرها حسب القرب (لحد 70)
function scoreSay(target, alts) {
  const t = sndNorm(target), tt = t.replace(/ /g, "");
  let score = 0;
  alts.forEach((a, i) => {
    const s = sndNorm(a), ss = s.replace(/ /g, "");
    const hit = ss === tt || (" " + s + " ").includes(" " + t + " ");
    const v = hit ? (i === 0 ? 100 : 85) : Math.round(70 * Math.max(0, 1 - editDist(ss, tt) / Math.max(ss.length, tt.length, 1)));
    if (v > score) score = v;
  });
  return { score, said: alts[0] || "" };
}
function sayCheck(target, btn, out) {
  const show = html => { out.hidden = false; out.innerHTML = html; };
  if (recog && recog.btn === btn) { try { recog.stop(); } catch (e) {} return; }   // ضغطة ثانية = خلصت
  stopListen(); stopSpeak();
  if (!SpeechRec) { show(`<div class="say-msg">التسجيل ما يشتغل بهذا المتصفح. افتح التطبيق من Chrome.</div>`); return; }
  const r = new SpeechRec(), label = btn.innerHTML;
  let over = false;
  r.btn = btn; r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 5;
  const limit = setTimeout(() => { try { r.stop(); } catch (e) {} }, 7000);
  r.cleanup = () => { clearTimeout(limit); btn.classList.remove("rec"); btn.innerHTML = label; if (!over) { over = true; out.hidden = true; } };
  const end = html => { if (over) return; over = true; if (recog === r) recog = null; r.cleanup(); show(html); };
  r.onresult = e => {
    const alts = [...e.results[0]].map(a => a.transcript.trim()).filter(Boolean);
    if (!alts.length) return;
    const { score, said } = scoreSay(target, alts);
    const [cls, msg] = score >= 85 ? ["ok", "ممتاز! لفظك واضح"] : score >= 50 ? ["mid", "قريب، اسمعها ببطء وعيد"] : ["no", "اسمعها مرة ثانية وعيد"];
    end(`<div class="say-res ${cls}"><b class="say-pct">${pct(score)}</b><div><b>${msg}</b>
      ${score < 100 && said ? `<div class="say-said">سمعت: <bdi class="en">${esc(said)}</bdi></div>` : ""}</div></div>`);
  };
  r.onerror = e => {
    if (e.error === "aborted") return;
    end(`<div class="say-msg">${{ "not-allowed": "اسمح للتطبيق باستعمال المايكروفون من إعدادات المتصفح.", "service-not-allowed": "التسجيل ما يشتغل هنا. افتح التطبيق من Chrome.",
      "audio-capture": "ما لكينا مايكروفون بالجهاز.", "network": "التسجيل يحتاج إنترنت.", "language-not-supported": "الإنكليزي غير مدعوم للتسجيل بهذا الجهاز." }[e.error] || "ما سمعت صوتك. قرّب التلفون وعيد."}</div>`);
  };
  r.onend = () => end(`<div class="say-msg">ما سمعت صوتك. قرّب التلفون وعيد.</div>`);
  recog = r;
  btn.classList.add("rec"); btn.innerHTML = ic("mic") + (btn.dataset.short ? "" : " احچي…");
  out.hidden = true;
  try { r.start(); } catch (e) { end(`<div class="say-msg">ما كدرنا نشغّل المايكروفون. عيد المحاولة.</div>`); }
}
// النسبة المئوية تُكتب من اليسار حتى تظهر 50% وليس %50
function pct(n) { return `<bdi dir="ltr">${n}%</bdi>`; }
// دائرة التقدّم
function ring(p, size = 84, stroke = 8) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - p / 100);
  return `<div class="ring" style="width:${size}px;height:${size}px">
    <svg viewBox="0 0 ${size} ${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" class="ring-bg" stroke-width="${stroke}"/>
    <circle cx="${size/2}" cy="${size/2}" r="${r}" class="ring-fg" stroke-width="${stroke}" stroke-dasharray="${c}" stroke-dashoffset="${off}"/></svg>
    <span>${p}<small>%</small></span></div>`;
}
const CHEV = `<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>`;
function bar(p) { return `<div class="bar"><span style="width:${p}%"></span></div>`; }

// =====================================================
//  الرجوع والتقدم: سجل للصفحات اللي فتحها المستخدم
//  زر → يرجع للصفحة السابقة، وزر ← يتقدم، وزر الرجوع بالتلفون يرجع بدل ما يطلّع من التطبيق
// =====================================================
const fwd = document.getElementById("fwd");
let navNext = null, navStack = [], navIdx = -1, navReplay = false, navBack = null;
// يغلّف دالة صفحة حتى نقدر نعيد فتحها بنفس المعطيات
function track(fn) {
  return function (...a) { navNext = { fn, run: () => fn.apply(this, a) }; return fn.apply(this, a); };
}
function navRecord() {
  const e = navNext; navNext = null;
  if (navReplay) { navReplay = false; return; }
  if (!e) return;
  if (navIdx >= 0 && navStack[navIdx].fn === e.fn) { navStack[navIdx] = e; return; } // نفس الصفحة (تبويب/تحديث)
  navStack = navStack.slice(0, navIdx + 1); navStack.push(e); navIdx = navStack.length - 1;
  if (navStack.length > 40) { navStack.shift(); navIdx--; }
}
function navButtons() {
  back.style.display = navIdx > 0 || navBack ? "block" : "none";
  fwd.style.display = navIdx < navStack.length - 1 ? "block" : "none";
  document.querySelector("header").classList.toggle("navon", back.style.display === "block" || fwd.style.display === "block");
}
function closeOverlay() {   // يغلق أي نافذة فوق الصفحة (تكبير صورة، لوح القراءة، شريط النتيجة)
  const o = document.querySelector(".notes-zoom, #reader, .modal-bg, .zoom-view");
  if (o) { o.remove(); stopSpeak(); return true; }
  return false;
}
function goBack() {
  if (closeOverlay()) return true;
  if (navIdx > 0) { navIdx--; navReplay = true; navStack[navIdx].run(); return true; }
  if (navBack) { navBack(); return true; }
  return false;
}
function goForward() {
  if (navIdx < navStack.length - 1) { navIdx++; navReplay = true; navStack[navIdx].run(); }
}
back.onclick = () => goBack();
fwd.onclick = () => goForward();
// زر الرجوع بالتلفون: نحتفظ بخطوة إضافية بالسجل، وكل ضغطة ترجع داخل التطبيق
try {
  history.replaceState({ aj: 0 }, "");
  history.pushState({ aj: 1 }, "");
  window.addEventListener("popstate", () => {
    if (goBack()) history.pushState({ aj: 1 }, "");   // بقينا بالتطبيق
    // بالصفحة الرئيسية: ما نرجّع الخطوة، فالضغطة الجاية تطلّع من التطبيق
  });
} catch (e) {}

// إعداد رأس الصفحة وتمييز زر الشريط السفلي
function setPage(text, navPage, backTo) {
  stopSpeak(); // يتوقف الصوت عند الانتقال لصفحة ثانية
  updateChips(!!navPage && navPage !== "teacher");
  closeReader();
  title.textContent = text;
  navBack = backTo || null;
  navRecord();
  if (navIdx <= 0 && !backTo) { try { if (history.state && history.state.aj !== 1) history.pushState({ aj: 1 }, ""); } catch (e) {} }
  navButtons();
  document.querySelectorAll("nav button").forEach(b =>
    b.classList.toggle("active", b.dataset.page === navPage));
  window.scrollTo(0, 0);
}

// =====================================================
//  الصفحة الرئيسية
// =====================================================
function showHome() {
  setPage("AJ English", "home");
  const p = totalPercent();
  if (!UNITS.length) {
    app.innerHTML = stateCard("empty", "لم يُرفع محتوى الكتاب بعد. سيظهر هنا عندما يرفعه الأستاذ.", "book");
    return;
  }
  game();
  const goal = Math.min(100, Math.round(progress.daily.xp / DAILY_GOAL * 100));
  const streak = streakNow();
  const lastU = UNITS.find(u => !u.locked && u.number === lastPlace.unit);
  const current = lastU || UNITS.find(u => !u.locked && unitPercent(u) < 80) || UNITS.find(u => !u.locked);
  const lastTab = lastU && TABS.find(t => t[0] === lastPlace.tab);
  const where = lastTab ? `آخر مكان: ${lastTab[1]}${lastTab[0] === "book" && lastPlace.page > 1 ? ` · صفحة <bdi>${lastPlace.page}</bdi>` : ""}` : "";
  const cp = current ? unitPercent(current) : 0;
  const lessons = u => (u.reading || []).length;
  app.innerHTML = `
    <div class="card aj-banner">
      <div class="ajb-txt">
        <span class="ajb-logo">AJ ENGLISH</span>
        <b>للصف ${(EB.GRADES && EB.GRADES[EB.grade()]) || "السادس الإعدادي"}</b>
        <span class="ajb-line"></span>
        <span class="t-name">الأستاذ أحمد العلي</span>
        <small>Your Success… Our Mission</small>
      </div>
      <img class="ajb-logo-img" src="icon-512.png" alt="">
    </div>
    <div id="ann"></div>
    <div id="tasks"></div>
    <div id="mist"></div>
    <div class="ftiles"><button class="card" id="fRev"><span class="qi">${ic("target", 24)}</span><b>المراجعة المركّزة</b><small>أهم شي بالوحدة بنص ساعة</small></button>
      <button class="card" id="fEx"><span class="qi">${ic("exam", 24)}</span><b>الامتحان المركّز</b><small>المتكرر بالوزاري وأخطاؤك</small></button></div>
    <div class="card hero home-hero">
      <div class="hero-row">
        <div style="flex:1;min-width:0">
          <div class="eyebrow">${new Date().getHours() < 12 ? "صباح الخير" : "مساء الخير"}</div>
          <h2>أهلاً${EB.firstName ? "، " + EB.firstName : " بك"}</h2>
          <div class="muted">${p ? "استمر، أنت تتقدّم بشكل جيد." : "ابدأ بأول وحدة وتابع تقدّمك هنا."}</div>
        </div>
        ${ring(p, 76, 7)}
      </div>
      <div class="hstats">
        <div><i class="fire ${streak ? "" : "off"}">${ic("flame")}</i><b class="en">${streak}</b><span>أيام متتالية</span></div>
        <div><i class="xp">${ic("bolt")}</i><b class="en">${progress.xp}</b><span>النقاط</span></div>
        <div><i class="goal">${ic("target")}</i><b class="en">${Math.min(progress.daily.xp, DAILY_GOAL)}<small>/${DAILY_GOAL}</small></b><span>هدف اليوم</span></div>
      </div>
      <div class="goal-line">${bar(goal)}<span class="en">${goal}%</span></div>
    </div>
    ${current ? `<div class="sect-h"><h2>تابع التعلّم</h2></div>
    <button class="card continue" id="cont">
      <span class="cnum en">${current.number}</span>
      <span class="info"><b class="en">Unit ${current.number}${current.name ? " · " + current.name : ""}</b>
        <span class="muted">${where || `${lessons(current)} دروس · ${current.words.length} كلمة`}</span>
        ${bar(cp)}</span>
      <span class="go">${cp || lastTab ? "تابع" : "ابدأ"}</span>
    </button>
    <div class="sect-h qh"><h2>أقسام الوحدة <span class="en">${current.number}</span></h2></div>
    <div class="qgrid">${QUICK.map(([id, label, icon]) =>
      `<button class="qtile" data-q="${id}"><span class="qi">${ic(icon, 24)}</span>${label}</button>`).join("")}</div>
    <button class="card ai-card" id="aiHome">
      <span class="ai-ic"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01M10 17h4"/></svg></span>
      <span class="info"><b>المدرس الذكي</b><span>اسأله أي سؤال عن الدرس</span></span>
      <span class="go">اسأل الآن</span>
    </button>` : ""}
    <div class="sect-h"><h2>الوحدات</h2><span class="muted">${UNITS.length} وحدات</span></div>
    <div class="ugrid" id="path"></div>
    <div class="sect-h"><h2>أدوات إضافية</h2></div>
    <div id="install"></div>`;

  if (current) {
    document.getElementById("cont").onclick = () => showUnit(current, lastTab ? lastTab[0] : "book");
    app.querySelectorAll(".qtile").forEach(b => b.onclick = () => showUnit(current, b.dataset.q));
    document.getElementById("aiHome").onclick = () => openAssistant(current);
  }
  const grid = document.getElementById("path");
  UNITS.forEach(u => {
    const pc = u.locked ? 0 : unitPercent(u);
    const state = u.locked ? "locked" : u === current ? "current" : pc >= 80 ? "done" : "open";
    const t = document.createElement("button");
    t.className = "utile " + state;
    t.disabled = !!u.locked;
    t.innerHTML = `<span class="utop"><span class="unum en">${u.number}</span>
        <span class="ust">${state === "done" ? ic("check", 18) : u.locked ? ic("lock", 16) : `<bdi dir="ltr">${pc}%</bdi>`}</span></span>
      <b class="en">Unit ${u.number}</b>
      <span class="muted">${u.name ? `<span class="en">${u.name}</span>` : `${lessons(u)} دروس`}</span>
      ${bar(pc)}`;
    if (!u.locked) t.onclick = () => showUnit(u, "book");
    grid.appendChild(t);
  });
  mistakesCard(document.getElementById("mist"));
  document.getElementById("fRev").onclick = () => showFocusReview(current && current.number);
  document.getElementById("fEx").onclick = () => showFocusExam();
  showInstallButton();
  loadHomeExtras();
}

// ---------- الإعلانات والمهام في الرئيسية ----------
const ANN_KEY = "aj-ann-hidden";
async function loadHomeExtras() {
  const [anns, hws, mine] = await Promise.all([
    EB.loadAnnouncements ? EB.loadAnnouncements() : [], EB.loadHomework ? EB.loadHomework() : [],
    EB.loadMyResults ? EB.loadMyResults() : []]);
  const annBox = document.getElementById("ann"), taskBox = document.getElementById("tasks");
  if (!annBox || !taskBox) return; // انتقل الطالب لصفحة ثانية
  let hidden = []; try { hidden = JSON.parse(localStorage.getItem(ANN_KEY) || "[]"); } catch (e) {}
  anns.filter(a => !hidden.includes(a.id)).slice(0, 2).forEach(a => {
    const el = document.createElement("div");
    el.className = "card ann";
    el.innerHTML = `<span class="ann-ic">${ic("bell")}</span><div class="ann-t"><b>إعلان من الأستاذ</b><div></div></div>
      <button class="ann-x" aria-label="إخفاء">${ic("x")}</button>`;
    el.querySelector(".ann-t div").textContent = a.text;
    el.querySelector(".ann-x").onclick = () => { hidden.push(a.id); localStorage.setItem(ANN_KEY, JSON.stringify(hidden.slice(-50))); el.remove(); };
    annBox.appendChild(el);
  });
  const done = new Set(mine.filter(r => r.kind === "hw").map(r => r.hwId));
  const todayStr = new Date().toLocaleDateString("en-CA");
  const open = hws.filter(h => !done.has(h.id));
  const exams = mine.filter(r => r.kind === "exam");
  const best = exams.length ? Math.max(...exams.map(r => r.percent || 0)) : null;
  taskBox.innerHTML = `<div class="sect-h"><h2>مهامك</h2>${open.length ? `<span class="pill gold">${open.length} واجب</span>` : ""}</div>`;
  open.forEach(h => {
    const late = h.due && h.due < todayStr;
    const b = document.createElement("button");
    b.className = "card continue task";
    b.innerHTML = `<span class="cnum" style="font-size:16px">${ic("list", 24)}</span>
      <span class="info"><b>واجب: <span class="en">${esc(h.title)}</span></b>
      <span class="muted">${h.qs.length} أسئلة · ${late ? `<span style="color:var(--bad)">متأخر — كان آخر موعد <bdi>${esc(h.due)}</bdi></span>` : `آخر موعد <bdi>${esc(h.due || "")}</bdi>`}</span></span>
      <span class="go">حل</span>`;
    b.onclick = () => runTest({ title: "واجب: " + h.title, questions: h.qs, kind: "hw", hwId: h.id, back: showHome });
    taskBox.appendChild(b);
  });
  const ex = document.createElement("button");
  ex.className = "card continue task";
  ex.innerHTML = `<span class="cnum">${ic("exam", 26)}</span>
    <span class="info"><b>الامتحان الشامل</b><span class="muted">${EXAM_N} سؤال من كل الوحدات · ${EXAM_MIN} دقيقة${best !== null ? ` · أعلى درجة ${pct(best)}` : ""}</span></span>
    <span class="go">ابدأ</span>`;
  ex.onclick = startExam;
  taskBox.appendChild(ex);
}

// ---------- الامتحان الشامل (مثل الوزاري): أسئلة من كل الوحدات بوقت محدد ----------
const EXAM_N = 40, EXAM_MIN = 45;
function startExam() {
  const units = openUnits().filter(u => u.quiz.length);
  if (!units.length) return;
  const shuffle = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const per = Math.ceil(EXAM_N / units.length);
  const qs = shuffle(units.flatMap(u => shuffle(u.quiz).slice(0, per).map(q => ({ ...q, unit: u.number })))).slice(0, EXAM_N);
  setPage("الامتحان الشامل", "home", showHome);
  app.innerHTML = `<div class="card hero"><div class="eyebrow">مثل الامتحان الوزاري</div><h2>الامتحان الشامل</h2>
      <div class="muted"><bdi>${qs.length}</bdi> سؤال من <bdi>${units.length}</bdi> وحدات · الوقت <bdi>${EXAM_MIN}</bdi> دقيقة</div></div>
    <div class="card"><b>التعليمات</b><ul class="muted" style="margin:6px 0 0;padding-right:18px;line-height:1.9">
      <li>ما تشوف الجواب الصحيح إلا بنهاية الامتحان، مثل الامتحان الحقيقي.</li>
      <li>تگدر ترجع للأسئلة وتغيّر جوابك قبل التسليم.</li>
      <li>إذا خلص الوقت، يتسلّم الامتحان تلقائياً.</li>
      <li>درجتك توصل للأستاذ.</li></ul></div>
    <button class="primary" id="go">ابدأ الامتحان</button>`;
  app.querySelector("#go").onclick = () => runTest({ title: "الامتحان الشامل", questions: qs, kind: "exam", minutes: EXAM_MIN, back: showHome });
}

// اختبار بأسلوب الامتحان: بدون تصحيح فوري، مع تنقّل بين الأسئلة ومؤقّت اختياري
function runTest({ title, questions, kind, hwId, minutes, back }) {
  setPage(title.length > 22 ? title.slice(0, 22) + "…" : title, "home", () => { if (!submitted && answers.some(a => a !== null) && !confirm("تطلع بدون تسليم؟ راح تضيع إجاباتك.")) return; clearInterval(tm); back(); });
  const answers = questions.map(() => null);
  const isOk = (q, a) => a !== null && (q.options ? a === q.answer : q.t.some(x => normAns(x) === normAns(a)) || (q.p ? wizCorrect({ a: q.t, p: q.p }, a) : false));
  const rightOf = q => q.options ? q.options[q.answer] : q.t[0];
  let i = 0, submitted = false, tm = null;
  const end = minutes ? Date.now() + minutes * 60000 : 0;
  const draw = () => {
    const q = questions[i];
    const left = end ? Math.max(0, Math.round((end - Date.now()) / 1000)) : 0;
    app.innerHTML = `<div class="card">
        <div class="title-row"><span class="muted">السؤال <bdi>${i + 1}</bdi> من <bdi>${questions.length}</bdi>${q.unit ? ` · <span class="en">Unit ${q.unit}</span>` : ""}</span>
          ${end ? `<span class="timer en" id="tmr">${ic("clock")} ${String(left / 60 | 0).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}</span>` : ""}</div>
        ${bar(answers.filter(a => a !== null).length / questions.length * 100)}
        ${q.sc ? `<button class="secondary" id="tPlay" data-label="استمع">${ic("volume")} استمع</button>` : ""}
        <h3 class="en"></h3>${q.box ? `<div class="ex-box en">${esc(q.box)}</div>` : ""}<div id="opts"></div></div>
      <div class="qnav">${questions.map((_, k) => `<button class="${k === i ? "cur" : ""} ${answers[k] !== null ? "ans" : ""}" data-k="${k}">${k + 1}</button>`).join("")}</div>
      <div class="row2"><button class="secondary" id="prev" ${i ? "" : "disabled"}>السابق</button>
        ${i < questions.length - 1 ? `<button class="primary" id="next">التالي</button>` : `<button class="primary" id="sub">تسليم</button>`}</div>
      ${i < questions.length - 1 ? `<button class="secondary" id="sub">تسليم الآن</button>` : ""}`;
    app.querySelector("h3").textContent = q.q;
    if (q.sc) app.querySelector("#tPlay").onclick = e => speak(q.sc, e.currentTarget);
    if (!q.options) {
      const inp = document.createElement("input");
      inp.className = "field en"; inp.dir = "ltr"; inp.autocomplete = "off"; inp.spellcheck = false; inp.setAttribute("autocapitalize", "off");
      inp.placeholder = "اكتب الجواب…"; inp.setAttribute("aria-label", "جوابك"); inp.value = answers[i] || "";
      inp.oninput = () => { answers[i] = inp.value.trim() || null; app.querySelector(`[data-k="${i}"]`).classList.toggle("ans", answers[i] !== null); };
      inp.onkeydown = e => { if (e.key === "Enter" && i < questions.length - 1) { i++; draw(); } };
      app.querySelector("#opts").appendChild(inp);
    }
    (q.options || []).forEach((o, k) => {
      const b = document.createElement("button");
      b.className = "option" + (answers[i] === k ? " picked" : "");
      b.innerHTML = `<span class="letter">${"ABCD"[k] || k + 1}</span><span class="opt-t"></span>`;
      b.querySelector(".opt-t").textContent = o;
      b.onclick = () => { answers[i] = k; if (i < questions.length - 1) { i++; } draw(); };
      app.querySelector("#opts").appendChild(b);
    });
    app.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { i = +b.dataset.k; draw(); });
    app.querySelector("#prev").onclick = () => { i--; draw(); };
    const nx = app.querySelector("#next"); if (nx) nx.onclick = () => { i++; draw(); };
    app.querySelectorAll("#sub").forEach(b => b.onclick = () => {
      const empty = answers.filter(a => a === null).length;
      if (empty && !confirm(`باقي ${empty} سؤال بدون جواب. تسلّم؟`)) return;
      finish();
    });
  };
  async function finish() {
    if (submitted) return; submitted = true; clearInterval(tm);
    const score = questions.filter((q, k) => isOk(q, answers[k])).length;
    // المتروك بدون جواب ما ينحسب غلط، بس اللي جاوبه غلط ينضاف لدفتر أخطائي
    questions.forEach((q, k) => { if (answers[k] !== null && !isOk(q, answers[k])) addMistake({ q: q.q, o: q.options, a: q.answer, t: q.t, p: q.p, sc: q.sc, box: q.box, src: q.src || (kind === "hw" ? "واجب" : "الامتحان الشامل"), u: q.unit }); });
    const percent = Math.round(score / questions.length * 100);
    addXP(score * 2 + (percent >= 50 ? XP.lessonDone : 0));
    if (percent >= 50) { confetti(); sfx("win"); }
    app.innerHTML = `<div class="card result">${ring(percent, 110, 10)}
        <h2 style="margin:12px 0 2px">${percent >= 90 ? "ممتاز!" : percent >= 50 ? "ناجح، أحسنت" : "تحتاج مراجعة"}</h2>
        <div class="muted">صح <bdi>${score}</bdi> من <bdi>${questions.length}</bdi></div>
        <div class="muted" id="sv" style="margin-top:6px">⏳ جارٍ إرسال الدرجة للأستاذ…</div></div>
      <h2>مراجعة الإجابات</h2>
      ${questions.map((q, k) => { const ok = isOk(q, answers[k]); return `<div class="card en rv ${ok ? "ok" : "no"}">
        <div>${esc(q.q)}</div>
        ${ok ? `<b style="color:var(--good)">${ic("check")} ${esc(rightOf(q))}</b>` :
          `<div style="color:var(--bad)">${ic("x")} ${answers[k] === null ? "بدون جواب" : esc(q.options ? q.options[answers[k]] : answers[k])}</div>
           <b style="color:var(--good)">${ic("check")} ${esc(rightOf(q))}</b>`}</div>`; }).join("")}
      <button class="primary" id="home">الرجوع للرئيسية</button>`;
    app.querySelector("#home").onclick = back;
    const sv = app.querySelector("#sv");
    try {
      const r = EB.submitResult ? await EB.submitResult({ kind, hwId: hwId || "", score, total: questions.length, percent, title }) : "none";
      sv.textContent = r === "ok" ? "✓ وصلت درجتك للأستاذ" : "حساب الأستاذ: الدرجة ما تنحفظ";
    } catch (e) {
      sv.textContent = kind === "hw" ? "سبق وحليت هذا الواجب، الدرجة الأولى هي المحسوبة" : "تعذّر إرسال الدرجة، تأكد من الإنترنت";
    }
  }
  if (end) tm = setInterval(() => {
    const el = document.getElementById("tmr");
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    if (el) el.innerHTML = `${ic("clock")} ${String(left / 60 | 0).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
    if (!left) finish();
  }, 1000);
  draw();
}
function esc(s) { return String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

// =====================================================
//  صفحة الوحدة مع التبويبات
// =====================================================
const TABS = [
  ["guide", "كيف أدرس", "target"], ["book", "الكتاب", "pages"], ["life", "من الحياة", "volume"], ["practice", "تدريب", "check"], ["activity", "النشاط", "pencil"], ["wizari", "وزاري", "exam"], ["reading", "قراءة", "book"], ["explain", "شرح", "teach"], ["words", "كلمات", "words"],
  ["video", "فيديو", "video"], ["quiz", "اختبار", "quiz"], ["summary", "ملخص", "notes"]
];

// أقسام سريعة بالصفحة الرئيسية (تفتح الوحدة الحالية على التبويب)
const QUICK = [["book", "الكتاب", "pages"], ["explain", "الشرح", "teach"], ["words", "الكلمات", "words"],
               ["life", "من الحياة", "volume"], ["quiz", "الاختبار", "quiz"], ["wizari", "وزاري", "exam"]];

function showUnit(u, tab) {
  rememberPlace(u.number, tab);
  setPage("Unit " + u.number, "home", showHome);
  app.innerHTML = `<div class="card unit-banner">
      <div style="flex:1;min-width:0">${u.name ? `<div class="eyebrow en">UNIT ${u.number}</div>` : ""}
      <h2 class="en">${u.name || "Unit " + u.number}</h2>
      <div class="muted">${u.words.length} كلمة · ${u.quiz.length} سؤال</div></div>
      ${ring(unitPercent(u), 50, 5)}</div>` + '<div class="tabs">' + TABS.map(([id, label, icon]) =>
    `<button class="${id === tab ? "active" : ""}" data-tab="${id}">${ic(icon)}${label}</button>`
  ).join("") + '</div><div id="content"></div>';
  app.querySelectorAll(".tabs button").forEach(b =>
    b.onclick = () => showUnit(u, b.dataset.tab));

  const content = document.getElementById("content");
  const fab = document.createElement("button");
  fab.className = "ai-fab"; fab.innerHTML = "🤖 اسأل المساعد";
  fab.onclick = () => openAssistant(u);
  app.appendChild(fab);
  if (tab === "book")    showBook(u, content);
  if (tab === "life")    showLife(u, content);
  if (tab === "practice") showPractice(u, content);
  if (tab === "guide")   showGuide(u, content);
  if (tab === "activity") showActivity(u, content);
  if (tab === "wizari") showWizari(u, content);
  if (tab === "reading") showReading(u, content);
  if (tab === "explain") showExplain(u, content);
  if (tab === "words")   showWords(u, content);
  if (tab === "video")   showVideo(u, content);
  if (tab === "quiz")    chooseQuiz(u, content);
  if (tab === "summary") showSummary(u, content);
}

// =====================================================
//  «من الحياة»: مواقف حقيقية من الوحدة
//  1 اسمع الحوار · 2 عبارات تحتاجها · 3 مثّل الموقف ويا المدرس الذكي · 4 سؤال بشكل الوزاري · «أقدر…»
//  المحتوى بملف life/u<رقم>.json على الموقع
// =====================================================
const lifeCache = {};
async function loadLife(n) {
  if (lifeCache[n]) return lifeCache[n];
  const r = await fetch(`life/${gradeDir()}u${n}.json?v=${APP_V}`);
  if (!r.ok) throw new Error(r.status === 404 ? "none" : "net");
  return (lifeCache[n] = await r.json());
}
const CANDO_KEY = "ajCanDo";
function canDo() { try { return JSON.parse(localStorage.getItem(CANDO_KEY) || "{}"); } catch (e) { return {}; } }

async function showLife(u, content) {
  stopSpeak();
  content.innerHTML = stateCard("loading", "جارٍ التحميل…");
  let L;
  try { L = await loadLife(u.number); }
  catch (e) {
    content.innerHTML = e.message === "none"
      ? stateCard("empty", "مواقف «من الحياة» لهذي الوحدة يجهّزها الأستاذ قريباً.", "volume")
      : stateCard("error", "تعذّر التحميل. تأكد من الإنترنت وحاول مرة ثانية.");
    return;
  }
  const done = canDo();
  const n = L.scenes.length, got = L.scenes.filter(sc => done[sc.id]).length;
  content.innerHTML = `<div class="card life-intro"><b>الإنكليزي مثل ما تستعمله بالحياة</b>
      <div class="muted">${esc(L.intro)}</div>${bar(Math.round(got / n * 100))}
      <div class="muted" style="font-size:12px">أتقنت <bdi>${got}</bdi> من <bdi>${n}</bdi> مواقف</div></div>
    ${L.scenes.map((sc, i) => `<button class="card life-sc" data-i="${i}">
      <span class="ls-n en">${i + 1}</span>
      <span class="info"><b>${esc(sc.title)}</b><span class="muted">أقدر ${esc(sc.cando)}</span></span>
      ${done[sc.id] ? `<span class="ls-ok">${ic("check", 18)}</span>` : ""}</button>`).join("")}
    ${EB.me && EB.me.teacher && L.teacher ? `<details class="card life-teacher"><summary><b>للأستاذ: خطة الحصة (35 دقيقة)</b></summary>
      ${L.teacher.map(t => `<p><b>${esc(t.step)}</b> · <bdi>${esc(t.min)}</bdi> د<br>${esc(t.what)}</p>`).join("")}</details>` : ""}`;
  content.querySelectorAll(".life-sc").forEach(b => b.onclick = () => showScene(u, L, +b.dataset.i, content));
}

function showScene(u, L, i, content) {
  stopSpeak();
  const sc = L.scenes[i], done = canDo();
  content.innerHTML = `<button class="secondary life-back">${ic("back", 18)} كل المواقف</button>
    <div class="card life-sit"><div class="eyebrow">الموقف <bdi>${i + 1}</bdi> · الدرس <bdi>${esc(sc.lesson)}</bdi></div>
      <h3>${esc(sc.title)}</h3><p>${esc(sc.situation)}</p>
      <div class="life-goal">${ic("target", 18)}<span>أقدر ${esc(sc.cando)}</span></div></div>
    <div class="sect-h"><h2>1. اسمع الحوار</h2><button class="secondary lsm" id="playAll">${ic("volume", 16)} كامل</button></div>
    <div class="card dlg">${sc.dialogue.map((d, k) => `<div class="dl${d.who === sc.you ? " me" : ""}">
        <button class="say" data-k="${k}" aria-label="استمع">${ic("volume", 18)}</button>
        <div class="tx"><span class="who en">${esc(d.who)}</span><div class="en" dir="ltr">${esc(d.en)}</div><div class="muted">${esc(d.ar)}</div></div></div>`).join("")}</div>
    <div class="sect-h"><h2>2. عبارات تحتاجها</h2></div>
    <div class="card phr">${sc.phrases.map((p, k) => `<div class="ph">
        <button class="say" data-p="${k}" aria-label="استمع">${ic("volume", 18)}</button>
        <div class="tx"><div class="en" dir="ltr">${esc(p.en)}</div><div class="muted">${esc(p.ar)}</div></div></div>`).join("")}</div>
    <div class="sect-h"><h2>3. جرّبها بنفسك</h2></div>
    <div class="card life-try"><p>${esc(sc.task)}</p>
      <button class="primary" id="rolePlay">مثّل الموقف ويا المدرس الذكي</button>
      <div class="muted" style="font-size:12px">هو يلعب دور ${esc(sc.aiRoleAr)}، وأنت تحچي بالإنكليزي، وبالآخر يصحّحلك.</div></div>
    <div class="sect-h"><h2>4. بشكل الوزاري</h2></div>
    <div class="card life-wz">${sc.exam.map((q, k) => `<div class="wq">
        <div class="muted" style="font-size:12px">${esc(q.type)}</div>
        <div class="en" dir="ltr">${esc(q.q)}</div>
        <button class="secondary lsm" data-a="${k}">الجواب</button>
        <div class="ans en" dir="ltr" hidden>${esc(q.a)}</div></div>`).join("")}</div>
    <label class="card life-done"><input type="checkbox" id="cd" ${done[sc.id] ? "checked" : ""}><span>أقدر ${esc(sc.cando)}</span></label>`;

  content.querySelector(".life-back").onclick = () => showLife(u, content);
  content.querySelectorAll(".say[data-k]").forEach(b => b.onclick = () => speak(sc.dialogue[+b.dataset.k].en, b));
  content.querySelectorAll(".say[data-p]").forEach(b => b.onclick = () => speak(sc.phrases[+b.dataset.p].en, b));
  const pa = content.querySelector("#playAll");
  pa.onclick = () => speak(sc.dialogue.map(d => d.en).join(" "), pa);
  content.querySelectorAll("[data-a]").forEach(b => b.onclick = () => {
    const a = b.nextElementSibling; a.hidden = !a.hidden; b.textContent = a.hidden ? "الجواب" : "إخفاء";
  });
  content.querySelector("#cd").onchange = e => {
    const d = canDo(); if (e.target.checked) d[sc.id] = Date.now(); else delete d[sc.id];
    try { localStorage.setItem(CANDO_KEY, JSON.stringify(d)); } catch (x) {}
  };
  content.querySelector("#rolePlay").onclick = () => openRoleplay(u, sc);
  window.scrollTo(0, 0);
}

// تمثيل أدوار: المدرس الذكي يلعب دور بالموقف، وبالآخر يقيّم الطالب بالعربي
function openRoleplay(u, sc) {
  const hist = [];
  const setup = `نسوي تمثيل أدوار بالإنكليزي لطالب سادس إعدادي (الوحدة ${u.number}${u.name ? " " + u.name : ""}). ` +
    `أنت: ${sc.aiRole}. الطالب: ${sc.youRole}. الموقف: ${sc.situation} ` +
    `القواعد: احچِ بالإنكليزي فقط، بجملة أو جملتين سهلات بكل دور، واستعمل عبارات مثل: ${sc.phrases.map(p => p.en).join(" / ")}. ` +
    `ابدأ أنت بأول جملة الآن. لا تصحح أثناء التمثيل. إذا كتب الطالب FINISH أو صار 6 أدوار، أوقف التمثيل واكتب تقييماً قصيراً بالعربي: ` +
    `شنو سوّى زين، وأغلاطه مع التصحيح بالإنكليزي، وجملة وحدة مفيدة يحفظها.`;
  const z = document.createElement("div");
  z.className = "ai-panel";
  z.innerHTML = `<div class="ai-box"><div class="ai-head"><b>تمثيل: ${esc(sc.title)}</b><button class="x" aria-label="إغلاق">✕</button></div>
    <div class="ai-log"><div class="ai-msg bot">أنت ${esc(sc.youRoleAr)}، وأنا ${esc(sc.aiRoleAr)}. جاوبني بالإنكليزي. وإذا خلصت اضغط «أنهِ وقيّمني».</div></div>
    <form class="ai-form"><input class="field" maxlength="300" dir="auto" placeholder="اكتب بالإنكليزي…"><button class="primary" type="submit">إرسال</button></form>
    <button class="secondary" id="rpEnd" style="margin-top:6px">أنهِ وقيّمني</button>
    <div class="muted ai-left" style="font-size:12px;text-align:center"></div></div>`;
  document.body.appendChild(z);
  const log = z.querySelector(".ai-log"), inp = z.querySelector("input"), btn = z.querySelector("button[type=submit]"), end = z.querySelector("#rpEnd");
  const close = () => { stopSpeak(); z.remove(); };
  z.querySelector(".x").onclick = close;
  z.onclick = e => { if (e.target === z) close(); };
  const add = (cls, html) => { const d = document.createElement("div"); d.className = "ai-msg " + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  async function send(text, show) {
    btn.disabled = end.disabled = true;
    if (show) add("me", esc(show));
    const wait = add("bot", "⏳ …");
    const r = await aiCall(() => AJAI.chat(hist, text));
    if (r.err) wait.innerHTML = `<span style="color:var(--bad)">${r.err}</span>`;
    else {
      hist.push({ role: "user", text }, { role: "model", text: r.text });
      if (hist.length > 24) hist.splice(2, 2);
      const english = !/[؀-ۿ]/.test(r.text);
      wait.innerHTML = aiText(r.text) + (english ? ` <button class="say rp-say" aria-label="استمع">${ic("volume", 16)}</button>` : "");
      const s = wait.querySelector(".rp-say"); if (s) s.onclick = () => speak(r.text, s);
    }
    if (r.left !== undefined && r.left !== Infinity) z.querySelector(".ai-left").textContent = `باقي لك اليوم ${r.left} سؤال`;
    btn.disabled = end.disabled = false; inp.focus();
  }
  z.querySelector("form").onsubmit = e => {
    e.preventDefault();
    const q = inp.value.trim(); if (!q) return;
    inp.value = ""; send(q, q);
  };
  end.onclick = () => send("FINISH", "أنهِ وقيّمني");
  send(setup, "");
}

// =====================================================
//  تدريب الوحدة (إسقاطات · مرادفات · إملاء · توصيل) و«كيف أدرس الوحدة»
//  المحتوى بملف practice/u<رقم>.json على الموقع
// =====================================================
const practiceCache = {};
async function loadPractice(n) {
  if (practiceCache[n]) return practiceCache[n];
  const r = await fetch(`practice/${gradeDir()}u${n}.json?v=${APP_V}`);
  if (!r.ok) throw new Error(r.status === 404 ? "none" : "net");
  return (practiceCache[n] = Object.assign(await r.json(), { u: n }));
}
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = t => String(t || "").toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ").trim();
let practiceKind = "fill";
async function showPractice(u, content) {
  content.innerHTML = stateCard("loading", "جارٍ التحميل…");
  let P;
  try { P = await loadPractice(u.number); }
  catch (e) { content.innerHTML = e.message === "none" ? stateCard("empty", "تدريب هذه الوحدة راح يتضاف قريباً.", "pencil") : stateCard("error", "تعذّر تحميل التدريب. تأكد من الإنترنت."); return; }
  const DOC = { fill: "fill", syn: "vocab", spell: "fill", match: "match" };
  const docOf = k => P.docs && P.docs[DOC[k]];
  const KINDS = [["fill", "إسقاطات"], ["syn", "مرادفات"], ["spell", "إملاء"], ["match", "توصيل"]].filter(k => (P[k[0]] || []).length || docOf(k[0]));
  if (!KINDS.some(k => k[0] === practiceKind)) practiceKind = KINDS[0][0];
  content.innerHTML = `<div class="ptabs">${KINDS.map(([k, l]) => `<button data-k="${k}" class="${k === practiceKind ? "active" : ""}">${l}</button>`).join("")}</div><div id="pBox"></div>`;
  content.querySelectorAll(".ptabs button").forEach(b => b.onclick = () => { practiceKind = b.dataset.k; showPractice(u, content); });
  const box = content.querySelector("#pBox");
  const d = docOf(practiceKind);
  if ((P[practiceKind] || []).length) ({ fill: pFill, syn: pSyn, spell: pSpell, match: pMatch })[practiceKind](P, box);
  else box.innerHTML = "";
  if (d) box.insertAdjacentHTML("afterbegin", docCard(d, !(P[practiceKind] || []).length));
}
function scoreLine(box, ok, total) {
  let el = box.querySelector(".pscore");
  if (!el) { el = document.createElement("div"); el.className = "pscore"; box.prepend(el); }
  el.innerHTML = `${ic("check")} <b class="en">${ok} / ${total}</b> ${ok === total ? "ممتاز!" : "صحّح الأحمر وحاول مرة ثانية"}`;
  if (ok === total) addXP(5);
}
function pFill(P, box) {
  box.innerHTML = `<p class="muted">اختر الكلمة المناسبة من الصندوق لكل فراغ، وبعدين اضغط «تحقق».</p>` + P.fill.map((set, si) => `
    <div class="card pset" data-s="${si}"><b>${set.title}</b>
      <div class="box en pbox">${set.box.join(" · ")}</div>
      ${set.items.map((it, ii) => {
        let k = 0;
        const q = esc(it.q).replace(/___/g, () => `<select class="pfill en" data-i="${ii}" data-b="${k++}"><option value=""></option>${set.box.map(w => `<option>${esc(w)}</option>`).join("")}</select>`);
        return `<div class="pq"><div class="en"><b>${ii + 1}.</b> ${q}</div><div class="ar pans" hidden>${esc(it.ar || "")}</div></div>`; }).join("")}
      <button class="primary" data-check>تحقق</button></div>`).join("");
  box.querySelectorAll("[data-check]").forEach(b => b.onclick = () => {
    const c = b.closest(".pset"), set = P.fill[+c.dataset.s]; let ok = 0, tot = 0;
    c.querySelectorAll("select.pfill").forEach(sel => {
      const right = set.items[+sel.dataset.i].a[+sel.dataset.b]; tot++;
      const good = norm(sel.value) === norm(right); if (good) ok++;
      sel.classList.toggle("good", good); sel.classList.toggle("bad", !good);
      if (!good) sel.title = right;
    });
    c.querySelectorAll(".pans").forEach(a => a.hidden = false);
    c.querySelectorAll(".pq").forEach((q, i) => { const sels = q.querySelectorAll("select"); const it = set.items[i];
      let r = q.querySelector(".pright"); if (!r) { r = document.createElement("div"); r.className = "pright en"; q.appendChild(r); }
      r.textContent = [...sels].every(x => x.classList.contains("good")) ? "" : "✔ " + it.a.join(" / "); });
    scoreLine(c, ok, tot);
  });
}
const opts0 = q => [...q.querySelectorAll("button")].map(x => x.dataset.o);
function pSyn(P, box) {
  const all = P.syn.map(s => s.a);
  const items = shuffle(P.syn).slice(0, 12);
  box.innerHTML = `<p class="muted">اختر المرادف (الكلمة اللي بنفس المعنى). كل مرة تفتح التبويب تطلع كلمات بترتيب جديد.</p><div class="card" id="synC">` + items.map((s, i) => {
    const opts = shuffle([s.a, ...shuffle(all.filter(x => x !== s.a)).slice(0, 3)]);
    return `<div class="pq" data-i="${i}"><div class="en"><b>${i + 1}. ${esc(s.w)}</b> <span class="muted">= ?</span></div>
      <div class="popts">${opts.map(o => `<button class="secondary en" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>
      <div class="ar pans" hidden>${esc(s.w)} = ${esc(s.a)} · ${esc(s.ar || "")}</div></div>`; }).join("") + `</div>`;
  let ok = 0, done = 0;
  box.querySelectorAll(".pq").forEach(q => q.querySelectorAll("button").forEach(b => b.onclick = () => {
    if (q.dataset.done) return; q.dataset.done = 1; done++;
    const s = items[+q.dataset.i], good = b.dataset.o === s.a; if (good) ok++;
    else addMistake({ q: `${s.w} = ?`, o: opts0(q), a: opts0(q).indexOf(s.a), src: "مرادفات", u: P.u });
    b.classList.add(good ? "good" : "bad");
    if (!good) q.querySelectorAll("button").forEach(x => { if (x.dataset.o === s.a) x.classList.add("good"); });
    q.querySelector(".pans").hidden = false;
    if (done === items.length) scoreLine(box.querySelector("#synC"), ok, items.length);
  }));
}
function pSpell(P, box) {
  box.innerHTML = `<p class="muted">اكتب الكلمة كاملة بالإنكليزي، وبعدين اضغط «تحقق».</p><div class="card pset">` + P.spell.map((s, i) => `
    <div class="pq"><div class="en"><b>${i + 1}.</b> ${esc(s.q)}</div>
      <input class="field en pin" data-i="${i}" dir="ltr" autocapitalize="none" autocomplete="off" spellcheck="false"><div class="pright en"></div></div>`).join("") +
    `<button class="primary" data-check>تحقق</button></div>`;
  box.querySelector("[data-check]").onclick = () => {
    let ok = 0;
    box.querySelectorAll(".pin").forEach(inp => { const s = P.spell[+inp.dataset.i], good = norm(inp.value) === norm(s.a); if (good) ok++;
      else if (inp.value.trim()) addMistake({ q: s.q, t: [s.a], src: "إملاء", u: P.u });
      inp.classList.toggle("good", good); inp.classList.toggle("bad", !good);
      inp.nextElementSibling.textContent = good ? "" : "✔ " + s.a; });
    scoreLine(box.querySelector(".pset"), ok, P.spell.length);
  };
}
function pMatch(P, box) {
  box.innerHTML = `<p class="muted">لكل جملة أو كلمة، اختر اللي يناسبها من القائمة، وبعدين اضغط «تحقق».</p>` + P.match.map((m, si) => {
    const rights = shuffle(m.pairs.map(p => p[1]));
    return `<div class="card pset" data-s="${si}"><b>${m.title}</b>
      ${m.pairs.map((p, i) => `<div class="pq pm"><div class="${/[a-z]/i.test(p[0]) ? "en" : ""}"><b>${i + 1}.</b> ${esc(p[0])}</div>
        <select class="pfill" data-i="${i}"><option value="">— اختر —</option>${rights.map(r => `<option>${esc(r)}</option>`).join("")}</select></div>`).join("")}
      <button class="primary" data-check>تحقق</button></div>`; }).join("");
  box.querySelectorAll("[data-check]").forEach(b => b.onclick = () => {
    const c = b.closest(".pset"), m = P.match[+c.dataset.s]; let ok = 0;
    c.querySelectorAll("select").forEach(sel => { const right = m.pairs[+sel.dataset.i][1], good = sel.value === right; if (good) ok++;
      sel.classList.toggle("good", good); sel.classList.toggle("bad", !good);
      let r = sel.nextElementSibling; if (!r || !r.classList.contains("pright")) { r = document.createElement("div"); r.className = "pright"; sel.after(r); }
      r.textContent = good ? "" : "✔ " + right; });
    scoreLine(c, ok, m.pairs.length);
  });
}
// بطاقة شرح مفصل (من ملفات الأستاذ) تنفتح عند الضغط
function docCard(d, open) {
  return `<details class="card nnote" ${open ? "open" : ""}><summary><b>📘 ${esc(d.t)}</b> <span class="muted">· شرح الأستاذ أحمد العلي</span></summary><div class="ntext">${d.h}</div></details>`;
}
async function showGuide(u, content) {
  content.innerHTML = stateCard("loading", "جارٍ التحميل…");
  let P;
  try { P = await loadPractice(u.number); }
  catch (e) { content.innerHTML = e.message === "none" ? stateCard("empty", "دليل دراسة هذه الوحدة راح يتضاف قريباً.", "target") : stateCard("error", "تعذّر تحميل الدليل. تأكد من الإنترنت."); return; }
  const D = P.docs || {}, G = P.guide || [];
  const map = G.filter(g => /خريطة/.test(g.t)), rest = G.filter(g => !/خريطة/.test(g.t));
  const card = (g, open) => `<details class="card nnote" ${open ? "open" : ""}><summary><b>${esc(g.t)}</b></summary><div class="ntext">${g.h}</div></details>`;
  content.innerHTML = `<p class="muted">دليل خطوة بخطوة: شنو تدرس بالوحدة، وكيف تجاوب على كل سؤال بالامتحان.</p>` +
    map.map(g => card(g, true)).join("") +
    ["passages", "writing", "unseen"].filter(k => D[k]).map(k => docCard(D[k])).join("") +
    rest.map(g => card(g)).join("") +
    ((D.grammar || []).length ? `<button class="card unit" id="gToExplain" style="font:inherit;color:inherit"><span class="num">${ic("teach", 24)}</span>
      <span class="info"><b>سؤال القواعد</b><div class="muted">شرح القواعد المفصل (${D.grammar.length} مواضيع) بتبويب «شرح»</div></span></button>` : "");
  const gb = content.querySelector("#gToExplain"); if (gb) gb.onclick = () => showUnit(u, "explain");
  if (!content.innerHTML.includes("<details")) content.innerHTML = stateCard("empty", "دليل دراسة هذه الوحدة راح يتضاف قريباً.", "target");
}

// الشرح: لكل درس بطاقة تُفتح عند الضغط عليها
// u.explain = [ { lesson: رقم الدرس، title: العنوان، html: نص الشرح } ]  (شرح الأستاذ)
// شرح الملازم من Firebase: [ { key: "1" | "rev" | "lit", label, title, html: شكل القاعدة, pages: [معرّفات الصور] } ]
async function showExplain(u, content) {
  content.innerHTML = stateCard("loading", "جارٍ التحميل…");
  let notes = [];
  try { notes = (EB.loadNotes && await EB.loadNotes(u.number)) || []; } catch (e) {}
  const own = u.explain || [];
  const parts = notes.map(n => ({ ...n, own: n.src || n.key === "rev" || n.key === "lit" ? null : own.find(o => String(o.lesson) === n.key) }));
  own.forEach(o => { if (!parts.some(p => !p.src && p.key === String(o.lesson))) parts.push({ key: String(o.lesson), label: "الدرس " + o.lesson, title: o.title, own: o, pages: [], html: "" }); });
  const rank = p => (p.key === "rev" ? 1000 : p.key === "lit" ? 1001 : +p.key) + (p.src ? 0.5 : 0);
  parts.sort((a, b) => rank(a) - rank(b));
  // إذا موجودة ملزمة AJ للوحدة، نعرضها وحدها ونخفي الشرح القديم (البيانات ما تنمسح)
  if (parts.some(p => p.src === "aj")) parts.splice(0, parts.length, ...parts.filter(p => p.src === "aj"));
  let gram = [];
  try { gram = ((await loadPractice(u.number)).docs || {}).grammar || []; } catch (e) {}
  if (!parts.length && !gram.length) {
    content.innerHTML = stateCard("empty", "شرح هذه الوحدة سيُضاف قريباً", "teach");
    return;
  }
  content.innerHTML = gram.length ? `<div class="sect-h"><h2>شرح القواعد المفصل</h2></div>` + gram.map(g => docCard(g)).join("") +
    (parts.length ? `<div class="sect-h"><h2>ملزمة AJ</h2></div>` : "") : "";
  parts.forEach((part, k) => {
    const card = document.createElement("div");
    card.className = "card";
    const pages = part.text ? [] : (part.pages || []);
    card.innerHTML = `
      <button class="lesson-head" style="width:100%;border:none;background:none;padding:0;text-align:right;display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span><b>${part.label}</b><div class="muted en">${part.title || ""}</div></span>
        <span class="arrow">${ic("down", 22)}</span>
      </button>
      <div class="explain-body" style="margin-top:10px;line-height:1.9;display:none">
        ${part.own ? part.own.html : ""}${part.html || ""}
        ${part.text ? `<div class="ntext">${part.text}</div>` : ""}
        ${EB.me && EB.me.teacher && (part.html || part.text || pages.length) ? `<div class="pdf-bar" style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
          <button class="primary pdf-share">${ic("pages")} PDF ومشاركة</button>
          <button class="secondary pdf-save">تنزيل PDF</button><span class="muted pdf-msg" style="align-self:center"></span></div>` : ""}
        ${pages.length ? `<div class="muted" style="margin-top:8px">${ic("pages")} صفحات الشرح (<bdi>${pages.length}</bdi>) · اضغط على الصفحة لتكبيرها</div><div class="notes-pages"></div>` : ""}
      </div>`;
    const body = card.querySelector(".explain-body");
    let loaded = false;
    const open = () => {
      body.style.display = "";
      card.querySelector(".arrow").innerHTML = ic("up", 22);
      if (loaded || !pages.length) return;
      loaded = true;
      const box = body.querySelector(".notes-pages");
      pages.forEach(id => {
        const img = document.createElement("img");
        img.alt = ""; img.loading = "lazy";
        box.appendChild(img);
        EB.loadNotePage(id).then(src => { img.src = src; }).catch(() => { img.alt = "تعذّر تحميل الصفحة"; });
        img.onclick = () => zoomNote(img.src);
      });
    };
    const shareBtn = card.querySelector(".pdf-share");
    if (shareBtn) {
      const run = async share => {
        const m = card.querySelector(".pdf-msg");
        card.querySelectorAll(".pdf-bar button").forEach(b => b.disabled = true);
        try { await makeLessonPdf(u, part, share, t => m.textContent = t); m.textContent = ""; }
        catch (e) { m.textContent = "تعذّر تجهيز الملف: " + (e.message || e); }
        card.querySelectorAll(".pdf-bar button").forEach(b => b.disabled = false);
      };
      shareBtn.onclick = () => run(true);
      card.querySelector(".pdf-save").onclick = () => run(false);
    }
    card.querySelector(".lesson-head").onclick = () => {
      if (body.style.display === "none") open();
      else { body.style.display = "none"; card.querySelector(".arrow").innerHTML = ic("down", 22); }
    };
    content.appendChild(card);
    if (k === 0) open();
  });
}
// ---------- PDF للأستاذ: شكل القاعدة + صفحات الملزمة، باسم الأستاذ ----------
function loadScript(src) {
  return new Promise((ok, bad) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => bad(new Error("تأكد من الإنترنت"));
    document.head.appendChild(s);
  });
}
function loadImg(src) {
  return new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error("صورة لم تتحمّل")); i.src = src; });
}
const PDF_BRAND = "AJ English · الأستاذ أحمد العلي";
async function makeLessonPdf(u, part, share, say) {
  say("⏳ تجهيز…");
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, H = 297, M = 10;
  let first = true;
  const addCanvas = c => {
    if (!first) pdf.addPage(); first = false;
    const r = Math.min((W - 2 * M) / c.width, (H - 2 * M) / c.height);
    const w = c.width * r, h = c.height * r;
    pdf.addImage(c.toDataURL("image/jpeg", 0.85), "JPEG", (W - w) / 2, M, w, h);
  };
  const title = `Unit ${u.number} · ${part.label}${part.title ? " · " + part.title : ""}`;
  const own = part.own ? part.own.html : "";
  if (part.html || own || part.text) {
    // صفحة الشرح: نرسمها بعرض ثابت ثم نقسّمها على صفحات A4 إذا طالت
    const box = document.createElement("div");
    box.dir = "rtl";
    box.style.cssText = "position:fixed;left:-10000px;top:0;width:760px;background:#fff;color:#2d2a26;padding:28px;font-family:inherit;line-height:1.9";
    box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #c9a24a;padding-bottom:10px;margin-bottom:14px">
        <b style="font-size:20px;color:#8a6414">${esc(PDF_BRAND)}</b><span class="en" style="color:#7a7468;font-size:14px">${esc(title)}</span></div>${own}${part.html || ""}${part.text ? `<div class="ntext">${part.text}</div>` : ""}`;
    box.querySelectorAll("details").forEach(d => d.open = true);
    document.body.appendChild(box);
    try {
      const c = await html2canvas(box, { scale: 2, backgroundColor: "#ffffff" });
      const pageH = Math.floor(c.width * (H - 2 * M) / (W - 2 * M));
      for (let y = 0; y < c.height; y += pageH) {
        const piece = document.createElement("canvas");
        piece.width = c.width; piece.height = Math.min(pageH, c.height - y);
        piece.getContext("2d").drawImage(c, 0, -y);
        addCanvas(piece);
      }
    } finally { box.remove(); }
  }
  const pages = part.text ? [] : (part.pages || []);
  for (let k = 0; k < pages.length; k++) {
    say(`⏳ صفحة ${k + 1} / ${pages.length}`);
    const img = await loadImg(await EB.loadNotePage(pages[k]));
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height + 50;
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0);
    g.fillStyle = "#8a6414"; g.font = "bold 22px sans-serif"; g.textAlign = "center"; g.direction = "rtl";
    g.fillText(PDF_BRAND, c.width / 2, img.height + 34);
    addCanvas(c);
  }
  const name = `AJ English - Unit ${u.number} - ${part.key === "rev" ? "Revision" : part.key === "lit" ? "Literature" : "Lesson " + part.key}.pdf`;
  const blob = pdf.output("blob");
  const file = new File([blob], name, { type: "application/pdf" });
  if (share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

// حفظ ملف: مشاركة من التلفون إذا ممكن، وإلا تنزيل
async function saveFile(blob, name) {
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
// يحوّل HTML (مثل كشف الدرجات) إلى PDF أفقي باسم الأستاذ
async function htmlPdf(html, name, say) {
  say("⏳ تجهيز…");
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "landscape" });
  const W = 297, H = 210, M = 8;
  const box = document.createElement("div");
  box.dir = "rtl";
  box.style.cssText = "position:fixed;left:-10000px;top:0;width:1100px;background:#fff;color:#2d2a26;padding:24px;font-family:inherit";
  box.innerHTML = `<div style="display:flex;justify-content:space-between;border-bottom:3px solid #c9a24a;padding-bottom:8px;margin-bottom:12px">
    <b style="font-size:20px;color:#8a6414">${esc(PDF_BRAND)}</b><span>${new Date().toLocaleDateString("ar-IQ")}</span></div><div class="gprint">${html}</div>`;
  document.body.appendChild(box);
  try {
    const c = await html2canvas(box, { scale: 2, backgroundColor: "#ffffff" });
    const pageH = Math.floor(c.width * (H - 2 * M) / (W - 2 * M));
    for (let y = 0, first = true; y < c.height; y += pageH, first = false) {
      const piece = document.createElement("canvas");
      piece.width = c.width; piece.height = Math.min(pageH, c.height - y);
      piece.getContext("2d").drawImage(c, 0, -y);
      if (!first) pdf.addPage();
      const r = (W - 2 * M) / piece.width;
      pdf.addImage(piece.toDataURL("image/jpeg", 0.9), "JPEG", M, M, W - 2 * M, piece.height * r);
    }
  } finally { box.remove(); }
  await saveFile(pdf.output("blob"), name);
}

// =====================================================
//  الذكاء الاصطناعي: مساعد الطالب، شرح الغلط، التحقق من الإجابة
// =====================================================
function aiText(t) { // نص الذكاء → HTML بسيط آمن
  return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/^\s*[-*]\s+/gm, "• ").replace(/\n/g, "<br>");
}
async function aiCall(run) {
  if (!window.AJAI) return { err: "الذكاء الاصطناعي ما اشتغل. تأكد من الإنترنت وافتح التطبيق من جديد." };
  try {
    const u = EB.aiUse ? await EB.aiUse() : { ok: true };
    if (!u.ok) return { err: u.err || "خلصت أسئلتك لليوم (50 سؤال). ترجع باجر إن شاء الله." };
    return { text: await run(), left: u.left };
  } catch (e) {
    console.error("AI", e);
    return { err: "تعذّر الاتصال بالمساعد هسه. حاول بعد شوية." };
  }
}
function openAssistant(u) {
  const hist = [];
  const z = document.createElement("div");
  z.className = "ai-panel";
  z.innerHTML = `<div class="ai-box"><div class="ai-head"><b>🤖 المساعد الذكي · Unit ${u.number}</b><button class="x" aria-label="إغلاق">✕</button></div>
    <div class="ai-log"><div class="ai-msg bot">هلا! اسألني عن أي قاعدة أو كلمة أو جملة بالوحدة ${u.number}${u.name ? ` (<span class="en">${esc(u.name)}</span>)` : ""}، وأشرحلك بالعربي.</div></div>
    <form class="ai-form"><input class="field" maxlength="500" placeholder="اكتب سؤالك…"><button class="primary" type="submit">إرسال</button></form>
    <div class="muted ai-left" style="font-size:12px;text-align:center"></div></div>`;
  document.body.appendChild(z);
  const log = z.querySelector(".ai-log"), inp = z.querySelector("input"), btn = z.querySelector("button[type=submit]");
  z.querySelector(".x").onclick = () => z.remove();
  z.onclick = e => { if (e.target === z) z.remove(); };
  const add = (cls, html) => { const d = document.createElement("div"); d.className = "ai-msg " + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  z.querySelector("form").onsubmit = async e => {
    e.preventDefault();
    const q = inp.value.trim(); if (!q) return;
    inp.value = ""; btn.disabled = true;
    add("me", esc(q));
    const wait = add("bot", "⏳ …");
    const ctx = `(الطالب يدرس الوحدة ${u.number}${u.name ? " " + u.name : ""} من كتاب English for Iraq للسادس الإعدادي.)\n`;
    const r = await aiCall(() => AJAI.chat(hist, (hist.length ? "" : ctx) + q));
    wait.innerHTML = r.err ? `<span style="color:var(--bad)">${r.err}</span>` : aiText(r.text);
    if (!r.err) { hist.push({ role: "user", text: (hist.length ? "" : ctx) + q }, { role: "model", text: r.text }); if (hist.length > 16) hist.splice(0, 2); }
    if (r.left !== undefined && r.left !== Infinity) z.querySelector(".ai-left").textContent = `باقي لك اليوم ${r.left} سؤال`;
    btn.disabled = false; inp.focus();
  };
  inp.focus();
}

function zoomNote(src) {
  if (!src) return;
  const z = document.createElement("div");
  z.className = "notes-zoom";
  z.innerHTML = `<button class="x" aria-label="إغلاق">✕</button><div class="zs"><img src="${src}" alt=""></div>`;
  z.querySelector(".x").onclick = () => z.remove();
  document.body.appendChild(z);
  pinchZoom(z, z.querySelector(".zs"));
}

// تكبير بإصبعين + ضغطتين: يغيّر عرض العنصر داخل صندوق يتمرّر، ويحافظ على النقطة اللي تكبّر عليها
function pinchZoom(box, el, min = 100, max = 400) {
  let w = 100, d0 = 0, w0 = 100, lastTap = 0;
  box.style.touchAction = "pan-x pan-y";
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  function set(nw, cx, cy) {
    nw = Math.max(min, Math.min(max, nw));
    const r = box.getBoundingClientRect();
    cx = cx ?? r.left + r.width / 2; cy = cy ?? r.top + r.height / 2;
    const fx = (box.scrollLeft + cx - r.left) / (box.scrollWidth || 1), fy = (box.scrollTop + cy - r.top) / (box.scrollHeight || 1);
    w = nw; el.style.width = w + "%";
    box.scrollLeft = fx * box.scrollWidth - (cx - r.left);
    box.scrollTop = fy * box.scrollHeight - (cy - r.top);
  }
  box.addEventListener("touchstart", e => {
    if (e.touches.length === 2) { d0 = dist(e.touches); w0 = w; }
    else if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTap < 300) { set(w > 100 ? 100 : 220, e.touches[0].clientX, e.touches[0].clientY); lastTap = 0; }
      else lastTap = now;
    }
  }, { passive: true });
  box.addEventListener("touchmove", e => {
    if (e.touches.length !== 2 || !d0) return;
    e.preventDefault();
    const t = e.touches;
    set(w0 * dist(t) / d0, (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
  }, { passive: false });
  box.addEventListener("touchend", e => { if (e.touches.length < 2) d0 = 0; });
  // بالكمبيوتر: Ctrl + عجلة الماوس
  box.addEventListener("wheel", e => { if (e.ctrlKey) { e.preventDefault(); set(w * (e.deltaY < 0 ? 1.15 : 0.87), e.clientX, e.clientY); } }, { passive: false });
  return { get: () => w, set: v => set(v) };
}

// حجم الخط بكل التطبيق (زر Aa بالأعلى): عادي ← كبير ← أكبر
const FONT_STEPS = [100, 115, 130];
function applyFont(i) { document.documentElement.style.fontSize = FONT_STEPS[i] + "%"; document.body.style.zoom = ""; }
{ let fi = +(localStorage.getItem("fontStep") || 0) || 0; applyFont(fi);
  const fb = document.getElementById("fontBtn");
  if (fb) fb.onclick = () => { fi = (fi + 1) % FONT_STEPS.length; try { localStorage.setItem("fontStep", fi); } catch (e) {} applyFont(fi); }; }

// الاختبار: الطالب يختار اختبار درس واحد أو اختبار الوحدة كاملة
// كل سؤال فيه lesson = رقم الدرس (الأسئلة بدون رقم تظهر في اختبار الوحدة فقط)
function chooseQuiz(u, content) {
  const lessons = [...new Set(u.quiz.map(q => q.lesson).filter(n => n))].sort((a, b) => a - b);
  if (!lessons.length) return startQuiz(u, content);
  const title = n => {
    const r = u.reading.find(p => typeof p === "object" && p.lesson === n);
    return r ? r.title : "";
  };
  content.innerHTML = `<h2>اختر الاختبار</h2>`;
  lessons.forEach(n => {
    const count = u.quiz.filter(q => q.lesson === n).length;
    const best = progress.lessonQuiz && progress.lessonQuiz[u.number + "-" + n];
    const b = document.createElement("button");
    b.className = "card unit";
    b.innerHTML = `<span class="num">${n}</span><span class="info"><b>الدرس ${n}</b>
      <div class="muted en">${title(n)}</div>
      <div class="muted">${count} أسئلة${best === undefined ? "" : " · أعلى درجة: " + pct(best)}</div></span>`;
    b.onclick = () => startQuiz(u, content, n);
    content.appendChild(b);
  });
  const all = document.createElement("button");
  all.className = "primary";
  all.innerHTML = `${ic("list")} اختبار الوحدة كاملة (${u.quiz.length} سؤالاً)`;
  all.onclick = () => startQuiz(u, content);
  content.appendChild(all);
}

// القراءة: نصوص الوحدة، كل نص له عنوان، وكل فقرة معها زر استماع
function showReading(u, content) {
  content.innerHTML = "";
  u.reading.forEach(part => {
    // نقبل الشكل القديم (فقرة واحدة نصّية) والشكل الجديد { title, lesson, text: [...] }
    if (typeof part === "string") part = { title: u.name, text: [part] };
    const head = document.createElement("h2");
    head.className = "en";
    head.innerHTML = part.title + (part.lesson ? ` <span class="muted">· Lesson ${part.lesson}</span>` : "");
    content.appendChild(head);
    part.text.forEach(text => {
      const div = document.createElement("div");
      div.className = "card row reading";
      div.innerHTML = `<p class="en">${text}</p><button class="speak" title="استمع">${ic("volume")}</button>`;
      div.querySelector(".speak").onclick = e => speak(text, e.currentTarget);
      content.appendChild(div);
    });
  });
}

// الكلمات مع المعنى والنطق
function showWords(u, content) {
  u.words.forEach(w => {
    const div = document.createElement("div");
    div.className = "card row word-row";
    div.innerHTML = `
      <button class="speak" title="استمع">${ic("volume")}</button>
      <button class="speak say-me" data-short="1" title="الفظ الكلمة" aria-label="الفظ الكلمة">${ic("mic")}</button>
      <div class="en" style="flex:1"><b>${w.en}</b> ${progress.known[w.en] ? `<span class="known">${ic("check")}</span>` : ""}</div>
      <div class="muted">${w.ar}</div><div class="say-out" aria-live="polite" hidden></div>`;
    div.querySelector(".speak").onclick = e => { stopListen(); speak(w.en, e.currentTarget); };
    div.querySelector(".say-me").onclick = e => sayCheck(w.en, e.currentTarget, div.querySelector(".say-out"));
    content.appendChild(div);
  });
}


// =====================================================
//  النشاط: تمارين كتاب النشاط التفاعلية (الحلول من دليل المدرس)
// =====================================================
const actCache = {};
// يحمّل النشاط مرة وحدة، وما يحتفظ بالنتيجة إذا كانت فارغة أو بيها خطأ حتى يعيد المحاولة
async function getAct(u) {
  if (actCache[u.number]) return actCache[u.number];
  const A = EB.loadActivity ? await EB.loadActivity(u.number) : null;
  if (A && !A.error) actCache[u.number] = A;
  return A;
}
function actFail(A, content, retry, emptyMsg) {
  if (A && A.error) {
    const m = A.error === "denied" ? "حسابك غير مفعّل لهذا القسم. راجع الأستاذ." : "تعذّر التحميل. تأكد من الإنترنت.";
    content.innerHTML = stateCard("error", m);
    content.firstChild.insertAdjacentHTML("beforeend", `<button class="secondary" id="actRetry">إعادة المحاولة</button>`);
  } else {
    content.innerHTML = stateCard("empty", emptyMsg, "pencil");
    content.firstChild.insertAdjacentHTML("beforeend", `<button class="secondary" id="actRetry">تحديث</button>`);
  }
  content.querySelector("#actRetry").onclick = retry;
}
const normAns = s => String(s || "").toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"')
  .replace(/[.,!?;:"()]/g, " ").replace(/\s+/g, " ").trim();
function actKey(u, li, id) { return u.number + "-" + li + "-" + id; }
function actDone(key, score, total) {
  progress.activity = progress.activity || {};
  const pc = Math.round(score / total * 100);
  if (pc > (progress.activity[key] || 0)) { progress.activity[key] = pc; save(); }
}
async function showActivity(u, content) {
  content.innerHTML = stateCard("loading", "جارٍ تحميل النشاط…");
  const A = await getAct(u);
  if (!A || A.error || !A.lessons) return actFail(A, content, () => showActivity(u, content), "نشاط هذه الوحدة لم يُرفع بعد.");
  progress.activity = progress.activity || {};
  content.innerHTML = `<div class="muted" style="margin:2px 2px 10px">اختر الدرس من كتاب النشاط:</div>`;
  A.lessons.forEach((L, li) => {
    const ex = L.ex.filter(e => e.type !== "class" && e.type !== "read");
    const done = ex.filter(e => (progress.activity[actKey(u, li, e.id)] || 0) >= 50).length;
    const b = document.createElement("button");
    b.className = "card unit";
    b.innerHTML = `<span class="num">${done === ex.length && ex.length ? ic("check", 22) : li + 1}</span>
      <span class="info"><b class="en">${esc(L.title)}</b>
      <div class="muted">${L.lit ? `<span class="pill gold">أدب</span> ` : ""}صفحة <bdi>${L.page}</bdi> · <bdi>${ex.length}</bdi> تمارين${done ? ` · أنجزت <bdi>${done}</bdi>` : ""}</div></span>${CHEV}`;
    b.onclick = () => showActLesson(u, A, li, content);
    content.appendChild(b);
  });
}
function showActLesson(u, A, li, content) {
  const L = A.lessons[li];
  content.innerHTML = `<button class="act-back" id="actBack">→ كل دروس النشاط</button>
    <div class="card hero" style="padding:14px 16px"><div class="eyebrow">Activity Book · صفحة <bdi>${L.page}</bdi></div><h2 class="en" style="font-size:17px">${esc(L.title)}</h2></div>
    <div id="exs"></div>
    <div class="row2">${li > 0 ? `<button class="secondary" id="prevL">الدرس السابق</button>` : "<span></span>"}
      ${li < A.lessons.length - 1 ? `<button class="primary" id="nextL">الدرس التالي</button>` : ""}</div>`;
  content.querySelector("#actBack").onclick = () => showActivity(u, content);
  const pv = content.querySelector("#prevL"); if (pv) pv.onclick = () => { showActLesson(u, A, li - 1, content); window.scrollTo(0, 0); };
  const nx = content.querySelector("#nextL"); if (nx) nx.onclick = () => { showActLesson(u, A, li + 1, content); window.scrollTo(0, 0); };
  const box = content.querySelector("#exs");
  L.ex.forEach(e => box.appendChild(renderEx(u, li, e)));
}
function renderEx(u, li, e) {
  const key = actKey(u, li, e.id);
  const card = document.createElement("div");
  card.className = "card ex";
  const best = (progress.activity || {})[key];
  card.innerHTML = `<div class="ex-h"><span class="ex-id en">${esc(e.id)}</span><b class="en">${esc(e.title)}</b></div>
    ${best !== undefined && e.type !== "write" && e.type !== "read" ? `<div class="muted" style="font-size:12px;margin:-4px 0 6px">أفضل نتيجة: ${pct(best)}</div>` : ""}
    ${e.box ? `<div class="ex-box en">${esc(e.box)}</div>` : ""}<div class="ex-b"></div>`;
  const b = card.querySelector(".ex-b");
  const finish = (score, total) => {
    actDone(key, score, total);
    addXP(score * 2);
    const r = document.createElement("div");
    r.className = "ex-res " + (score === total ? "ok" : score >= total / 2 ? "mid" : "no");
    r.innerHTML = `${score === total ? "ممتاز! كلها صح" : "صح"} <bdi>${score}</bdi> من <bdi>${total}</bdi>`;
    if (score === total) sfx("win"); else sfx(score ? "good" : "bad");
    return r;
  };
  if (e.type === "read") {
    card.classList.add("lit-read");
    b.innerHTML = (e.story ? `<div class="lit-story"><b>The story so far …</b><p class="en"></p></div>` : "") +
      `<div class="lit-text en"></div>` +
      (e.gloss && e.gloss.length ? `<details class="lit-gloss"><summary>Glossary · معاني الكلمات</summary>${e.gloss.map(g => `<div class="en">${esc(g)}</div>`).join("")}</details>` : "");
    if (e.story) b.querySelector(".lit-story p").textContent = e.story;
    // فيديو شرح السكشن (دقيقتين) إذا أضافه الأستاذ
    const vurl = (EB.litVideos || {})[u.number + "-" + li], vid = vurl && (vurl.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
    if (vid) b.insertAdjacentHTML("afterbegin", `<details class="lit-gloss" open><summary>🎬 فيديو شرح السكشن</summary><iframe class="video" src="https://www.youtube.com/embed/${vid}" allowfullscreen></iframe></details>`);
    const tx = b.querySelector(".lit-text");
    e.paras.forEach(p => {
      if (p.startsWith("## ")) { tx.insertAdjacentHTML("beforeend", `<h4 class="lit-h">${esc(p.slice(3))}</h4>`); return; }
      const el = document.createElement("p");
      el.className = "lit-p"; el.textContent = p.replace(/\*/g, "");
      el.onclick = () => openReader(el.textContent, null);
      tx.appendChild(el);
    });
    tx.insertAdjacentHTML("afterbegin", `<div class="muted" style="font-size:12.5px;margin-bottom:6px">اضغط على أي فقرة حتى تسمعها وتترجم كلماتها.</div>`);
  } else if (e.type === "class") {
    b.innerHTML = `<div class="ex-class">${ic("teach")} تمرين صفّي أو شفهي، تسويه وية زميلك بالصف.</div>`;
  } else if (e.type === "gap") {
    e.items.forEach((it, k) => {
      const row = document.createElement("div");
      row.className = "ex-it en";
      const parts = it.t.split("___");
      row.innerHTML = `<span class="ex-n">${k + 1}</span><span class="ex-t">` + parts.map((p, j) => esc(p) +
        (j < parts.length - 1 ? `<input class="gapin" data-k="${k}" data-j="${j}" autocomplete="off" autocapitalize="off" spellcheck="false">` : "")).join("") + `</span>`;
      if (parts.length === 1) row.querySelector(".ex-t").insertAdjacentHTML("beforeend", `<input class="gapin wide" data-k="${k}" data-j="0" autocomplete="off" autocapitalize="off" spellcheck="false">`);
      b.appendChild(row);
    });
    b.querySelectorAll(".gapin").forEach(inp => { const n = Math.max(6, Math.min(28, ...[].concat(e.items[+inp.dataset.k].a[+inp.dataset.j]).map(x => x.length))); if (!inp.classList.contains("wide")) inp.style.width = (n * 0.62 + 1.2) + "em"; });
    const chk = document.createElement("button");
    chk.className = "primary"; chk.textContent = "تحقّق";
    chk.onclick = () => {
      let score = 0, total = 0;
      e.items.forEach((it, k) => {
        it.a.forEach((acc, j) => {
          total++;
          const inp = b.querySelector(`.gapin[data-k="${k}"][data-j="${j}"]`);
          const okList = [].concat(acc).map(normAns);
          const ok = okList.includes(normAns(inp.value));
          inp.classList.remove("ok", "no"); inp.classList.add(ok ? "ok" : "no");
          const old = inp.nextElementSibling; if (old && old.classList.contains("fix")) old.remove();
          if (ok) { score++; inp.insertAdjacentHTML("afterend", `<span class="fix mark-ok" aria-label="صح">✓</span>`); }
          else {
            inp.insertAdjacentHTML("afterend", `<span class="fix"><span aria-label="غلط">✗ </span>${esc([].concat(acc)[0])}</span>`);
            // باقي فراغات الجملة تنكتب بجوابها، ويبقى بس الفراغ اللي غلط بيه
            if (inp.value.trim()) { let n = 0; addMistake({ q: it.t.includes("___") ? it.t.replace(/___/g, () => n++ === j ? "_____" : [].concat(it.a[n - 1] || "")[0]) : it.t, t: [].concat(acc), box: e.box, script: e.script, src: "النشاط", u: u.number }); }
          }
        });
      });
      const old = card.querySelector(".ex-res"); if (old) old.remove();
      chk.after(finish(score, total));
    };
    b.appendChild(chk);
  } else if (e.type === "listen") {
    const lb = document.createElement("div");
    lb.className = "ex-listen";
    lb.innerHTML = `<button class="secondary" data-play>${ic("volume")} استمع</button><button class="secondary" data-tr>اعرض النص</button>
      <div class="ex-script en" hidden>${e.script.map(x => `<p>${esc(x)}</p>`).join("")}</div>`;
    lb.querySelector("[data-play]").onclick = ev => speak(e.script.join(" "), ev.currentTarget);
    lb.querySelector("[data-tr]").onclick = ev => { const sc = lb.querySelector(".ex-script"); sc.hidden = !sc.hidden; ev.currentTarget.textContent = sc.hidden ? "اعرض النص" : "اخفِ النص"; };
    b.appendChild(lb);
    [["choice", e.items], ["gap", e.gaps], ["write", e.write]].forEach(([type, items]) => {
      if (!items || !items.length) return;
      const sub = renderEx(u, li, { id: e.id, type, items, title: "", script: e.script });
      b.appendChild(sub.querySelector(".ex-b"));
    });
  } else if (e.type === "choice") {
    let answered = 0, score = 0;
    e.items.forEach((it, k) => {
      const row = document.createElement("div");
      row.className = "ex-it en";
      row.innerHTML = `<div><span class="ex-n">${k + 1}</span>${esc(it.t)}</div><div class="ex-opts"></div>`;
      it.o.forEach((o, j) => {
        const ob = document.createElement("button");
        ob.className = "ex-opt"; ob.textContent = o;
        ob.onclick = () => {
          row.querySelectorAll(".ex-opt").forEach(x => x.disabled = true);
          row.querySelectorAll(".ex-opt")[it.a].classList.add("ok");
          if (j === it.a) score++; else { ob.classList.add("no"); addMistake({ q: it.t, o: it.o, a: it.a, src: "النشاط", u: u.number, script: e.script }); }
          if (++answered === e.items.length) b.appendChild(finish(score, e.items.length));
        };
        row.querySelector(".ex-opts").appendChild(ob);
      });
      b.appendChild(row);
    });
  } else if (e.type === "sort") {
    const names = Object.keys(e.sets);
    const words = Object.entries(e.sets).flatMap(([s, ws]) => ws.map(w => [w, s])).sort(() => Math.random() - .5);
    const grid = document.createElement("div");
    grid.className = "ex-sortg";
    words.forEach(([w], k) => {
      const row = document.createElement("div");
      row.className = "ex-sort";
      row.innerHTML = `<b class="en">${esc(w)}</b><select class="en" data-k="${k}"><option value="">اختر…</option>${names.map(n => `<option>${esc(n)}</option>`).join("")}</select>`;
      grid.appendChild(row);
    });
    b.appendChild(grid);
    const chk = document.createElement("button");
    chk.className = "primary"; chk.textContent = "تحقّق";
    chk.onclick = () => {
      let score = 0;
      words.forEach(([w, s], k) => {
        const sel = b.querySelector(`select[data-k="${k}"]`);
        const ok = sel.value === s; if (ok) score++;
        sel.classList.remove("ok", "no"); sel.classList.add(ok ? "ok" : "no");
        const row = sel.parentElement, old = row.querySelector(".fix"); if (old) old.remove();
        row.insertAdjacentHTML("beforeend", ok ? `<span class="fix mark-ok" aria-label="صح">✓</span>` : `<span class="fix en">✗ ${esc(s)}</span>`);
      });
      const old = card.querySelector(".ex-res"); if (old) old.remove();
      chk.after(finish(score, words.length));
    };
    b.appendChild(chk);
  } else if (e.type === "write") {
    e.items.forEach((it, k) => {
      const row = document.createElement("div");
      row.className = "ex-it";
      row.innerHTML = `<div class="en"><span class="ex-n">${k + 1}</span>${esc(it.t)}</div>
        <textarea class="field en" dir="ltr" rows="${it.m && it.m.length < 90 ? 2 : 5}" placeholder="Write your answer…"></textarea>
        ${it.m ? `<button class="ex-check">🤖 تحقّق من جوابي</button><div class="ex-ai" hidden></div>
          <button class="ex-show" hidden>اعرض نموذج الإجابة</button><div class="ex-model en" hidden>${esc(it.m)}</div>` : `<div class="muted" style="font-size:12.5px">كتابة حرة، اعرضها على الأستاذ.</div>`}`;
      const sh = row.querySelector(".ex-show"), ck = row.querySelector(".ex-check");
      if (sh) sh.onclick = () => { row.querySelector(".ex-model").hidden = false; sh.remove(); actDone(key, 1, 1); };
      if (ck) ck.onclick = async () => {
        const ans = row.querySelector("textarea").value.trim();
        const out = row.querySelector(".ex-ai");
        out.hidden = false;
        if (ans.length < 2) { out.innerHTML = `<span style="color:var(--bad)">اكتب جوابك أول، بعدين اضغط تحقّق.</span>`; return; }
        ck.disabled = true; ck.textContent = "⏳ جارٍ التحقق…";
        const r = await aiCall(() => AJAI.ask(`سؤال من كتاب النشاط: ${it.t}\nنموذج الإجابة من دليل المدرس: ${it.m}\nجواب الطالب: ${ans}\n` +
          `قيّم جواب الطالب. ابدأ السطر الأول بكلمة واحدة فقط: صحيح أو قريب أو خطأ. بعدها بجملتين: شنو الصحيح بجوابه وشنو الناقص أو الغلط (المعنى والقواعد والإملاء). لا تكتب نموذج الإجابة كاملاً. الأجوبة اللي تختلف بالصياغة وبنفس المعنى تعتبر صحيحة.`));
        if (r.err) out.innerHTML = `<span style="color:var(--bad)">${r.err}</span>`;
        else {
          const v = (r.text.split("\n")[0] || "").trim();
          const cls = /^صحيح/.test(v) ? "ok" : /^قريب/.test(v) ? "mid" : "no";
          out.innerHTML = `<div class="ex-res ${cls}" style="padding:8px 10px;border-radius:10px;line-height:1.8">${aiText(r.text)}</div>`;
        }
        ck.disabled = false; ck.textContent = "🤖 تحقّق مرة ثانية";
        sh.hidden = false;
      };
      b.appendChild(row);
    });
  }
  return card;
}


// =====================================================
//  وزاري: أسئلة الامتحانات الوزارية السابقة لكل وحدة
// =====================================================
function yearsLabel(y) {
  return String(y || "").split(/\s*,\s*/).filter(Boolean).map(x => {
    const [yr, r] = x.split("/");
    return `<span class="yr">${yr}${r && +r <= 3 ? "/" + r : ""}</span>`;
  }).join("");
}
async function showWizari(u, content) {
  content.innerHTML = stateCard("loading", "جارٍ التحميل…");
  const A = await getAct(u);
  const T = A && A.wizari;
  if (!T || !T.length) return actFail(A, content, () => showWizari(u, content), "لا توجد أسئلة وزارية لهذه الوحدة بعد.");
  progress.wizari = progress.wizari || {};
  const total = T.reduce((s, t) => s + t.items.length, 0);
  content.innerHTML = `<div class="card hero" style="padding:14px 16px"><div class="eyebrow">أسئلة الامتحانات الوزارية</div>
    <h2 style="font-size:17px">${total} سؤال وزاري من 2014 إلى 2026</h2><div class="muted">اختر الموضوع، وكل سؤال مكتوب عليه سنة ودور الامتحان.</div></div>`;
  T.forEach((t, ti) => {
    const done = t.items.filter((_, k) => progress.wizari[u.number + "-" + ti + "-" + k]).length;
    const b = document.createElement("button");
    b.className = "card unit";
    b.innerHTML = `<span class="num">${done === t.items.length ? ic("check", 22) : ti + 1}</span>
      <span class="info"><b class="en">${esc(t.topic)}</b><div class="muted"><bdi>${t.items.length}</bdi> سؤال${done ? ` · حليت صح <bdi>${done}</bdi>` : ""}</div>${bar(done / t.items.length * 100)}</span>${CHEV}`;
    b.onclick = () => showWizTopic(u, T, ti, content);
    content.appendChild(b);
  });
}
function wizCorrect(it, val) {
  const v = normAns(val);
  if (!v) return false;
  if ((it.a || []).some(a => normAns(a) === v)) return true;
  let pos = 0;
  for (const p of it.p) {
    const q = normAns(p), i = (" " + v + " ").indexOf(" " + q + " ", pos);
    const j = i < 0 ? v.indexOf(q, pos) : i;
    if (j < 0) return false;
    pos = j + q.length;
  }
  return true;
}
function showWizTopic(u, T, ti, content) {
  const t = T[ti];
  content.innerHTML = `<button class="act-back" id="wzBack">→ كل المواضيع</button>
    <div class="card hero" style="padding:14px 16px"><div class="eyebrow">وزاري · <bdi>${t.items.length}</bdi> سؤال</div><h2 class="en" style="font-size:17px">${esc(t.topic)}</h2></div>
    <div id="wz"></div>
    <div class="row2">${ti > 0 ? `<button class="secondary" id="wzPrev">الموضوع السابق</button>` : "<span></span>"}
      ${ti < T.length - 1 ? `<button class="primary" id="wzNext">الموضوع التالي</button>` : ""}</div>`;
  content.querySelector("#wzBack").onclick = () => showWizari(u, content);
  const pv = content.querySelector("#wzPrev"); if (pv) pv.onclick = () => { showWizTopic(u, T, ti - 1, content); window.scrollTo(0, 0); };
  const nx = content.querySelector("#wzNext"); if (nx) nx.onclick = () => { showWizTopic(u, T, ti + 1, content); window.scrollTo(0, 0); };
  const box = content.querySelector("#wz");
  t.items.forEach((it, k) => {
    const key = u.number + "-" + ti + "-" + k;
    const card = document.createElement("div");
    card.className = "card ex wz";
    card.innerHTML = `<div class="wz-top"><span class="ex-n">${k + 1}</span><span class="yrs">${yearsLabel(it.y)}</span>${progress.wizari[key] ? `<span class="wz-ok">${ic("check", 16)}</span>` : ""}</div>
      <div class="en wz-q"></div><div class="wz-b"></div>`;
    card.querySelector(".wz-q").textContent = it.t;
    const b = card.querySelector(".wz-b");
    const mark = ok => {
      if (ok && !progress.wizari[key]) { progress.wizari[key] = 1; addXP(XP.correct); save(); }
      sfx(ok ? "good" : "bad");
    };
    if (it.k === "c") {
      const ops = document.createElement("div"); ops.className = "ex-opts";
      it.o.forEach((o, j) => {
        const ob = document.createElement("button");
        ob.className = "ex-opt"; ob.textContent = o;
        ob.onclick = () => {
          ops.querySelectorAll(".ex-opt").forEach(x => x.disabled = true);
          ops.children[it.a].classList.add("ok");
          if (j !== it.a) { ob.classList.add("no"); addMistake({ q: it.t, o: it.o, a: it.a, src: "وزاري", u: u.number }); }
          mark(j === it.a);
        };
        ops.appendChild(ob);
      });
      b.appendChild(ops);
    } else {
      b.innerHTML = `<input class="gapin wide" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="اكتب الجواب…">
        <div class="wz-btns"><button class="wz-chk">تحقّق</button><button class="ex-show">اعرض الجواب</button></div><div class="wz-res"></div>`;
      const inp = b.querySelector("input"), res = b.querySelector(".wz-res");
      const ans = (it.a && it.a[0]) || it.p.join(" … ");
      b.querySelector(".wz-chk").onclick = () => {
        const ok = wizCorrect(it, inp.value);
        inp.classList.remove("ok", "no"); inp.classList.add(ok ? "ok" : "no");
        res.innerHTML = ok ? `<div class="ex-res ok">صح! أحسنت</div>` : `<div class="ex-res no">مو صح. حاول مرة ثانية أو اعرض الجواب.</div>`;
        mark(ok);
        if (!ok && inp.value.trim()) addMistake({ q: it.t, t: it.a && it.a.length ? it.a : [ans], p: it.p, src: "وزاري", u: u.number });
      };
      inp.onkeydown = e => { if (e.key === "Enter") b.querySelector(".wz-chk").click(); };
      b.querySelector(".ex-show").onclick = () => { res.innerHTML = `<div class="ex-model en"></div>`; res.firstChild.textContent = ans; };
    }
    box.appendChild(card);
  });
}

// الفيديو: يقبل رابط يوتيوب أو ملف mp4
function showVideo(u, content) {
  if (!u.video) {
    content.innerHTML = stateCard("empty", "فيديو شرح هذه الوحدة سيُضاف قريباً", "video");
    return;
  }
  const yt = u.video.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
  content.innerHTML = `<div class="card">` + (yt
    ? `<iframe class="video" src="https://www.youtube.com/embed/${yt[1]}" allowfullscreen></iframe>`
    : `<video class="video" src="${u.video}" controls></video>`) + `</div>`;
}

function showSummary(u, content) {
  const items = (u.summary || []).filter(s => !(u.explain && s.startsWith("<div")));
  if (!items.length) { content.innerHTML = stateCard("empty", "لا يوجد ملخص لهذه الوحدة.", "notes"); return; }
  content.innerHTML = `<div class="card en"><h2>Summary</h2>
    <ul>${u.summary.filter(s => !(u.explain && s.startsWith("<div"))).map(s => `<li style="margin-bottom:10px;line-height:1.6">${s}</li>`).join("")}</ul></div>`;
}

// =====================================================
//  لوح الفقرة: قراءة الفقرة، ونطق أي كلمة، وترجمتها
// =====================================================
// ينظّف النص قبل قراءته: يحذف أرقام التمارين وحروف القوائم (1، 2، b، c…)
// ويُبقي الأرقام الحقيقية مثل 2,800 km أو 200 people أو 2009
const KEEP_AFTER = /^(km|kg|kilograms?|metres?|years?|yrs?|hours?|minutes?|seconds?|days?|nights?|weeks?|months?|people|times|%|percent|per|of|a\.m\.|p\.m\.|o’clock|o'clock|dinars?|pounds?|dollars?|students?|children|camps?|countries|locations|barrels)/i;
function speechText(t) {
  let w = String(t).replace(/\b(AB\s*[\dX]+\s*[–-]\s*[\dX]+|Lesson\s+\d+|Unit\s+\d+)\b/g, " ").split(/\s+/).filter(Boolean);
  const isMark = (x, next) => /^\d{1,2}[.)]?$/.test(x) && !(next && (KEEP_AFTER.test(next) || /^[\d,.:]+$/.test(next)));
  const marks = w.filter((x, i) => isMark(x, w[i + 1])).length;
  w = w.filter((x, i) => {
    if (/^[b-h][.)]?$/.test(x)) return false;                          // حروف القوائم b c d … (نترك a و I لأنها كلمات)
    if (/^[A-F]$/.test(x) && w[i + 1] && /^[A-Z‘“]/.test(w[i + 1])) return false;   // عناوين الفقرات A B C
    if (isMark(x, w[i + 1]) && (i === 0 || marks >= 2)) return false;  // رقم تمرين في البداية أو أرقام قائمة
    return true;
  });
  return w.join(" ").replace(/\s+([,.;:!?])/g, "$1").trim();
}
function sayOnce(text, rate) {
  stopListen(); stopSpeak();
  const s = utter(text, rate || 0.85);
  speechSynthesis.speak(s);
}
// القاموس: كلمات الوحدات أولاً (أدقّ)، ثم ترجمة من الإنترنت
function unitDict() {
  const d = {};
  UNITS.forEach(u => (u.words || []).forEach(w => { d[w.en.toLowerCase()] = w.ar; }));
  return d;
}
const TR_KEY = "aj-translations";
let trCache = {};
try { trCache = JSON.parse(localStorage.getItem(TR_KEY) || "{}"); } catch (e) {}
// قاموس الكتاب (من Firebase): ينزل مرة واحدة ويبقى في الذاكرة
let bookDict = null, bookDictP = null;
function loadBookDict() {
  if (bookDict) return Promise.resolve(bookDict);
  if (!bookDictP) bookDictP = (EB.loadDict ? EB.loadDict() : Promise.resolve({}))
    .then(m => (bookDict = m || {})).catch(() => (bookDictP = null, {}));
  return bookDictP;
}
// ترجمة سريعة لعدة كلمات بطلب واحد (للكلمات غير الموجودة في القاموس)
async function prefetchWords(words) {
  const need = [...new Set(words)].filter(w => w && !trCache[w] && !(bookDict && bookDict[w]));
  if (!need.length) return;
  try {
    const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ar&dt=t&q=" + encodeURIComponent(need.join("\n"));
    const j = await (await fetch(url)).json();
    const out = j[0].map(x => x[0]).join("").split("\n");
    need.forEach((w, k) => { if (out[k] && out[k].trim()) trCache[w] = out[k].trim(); });
    localStorage.setItem(TR_KEY, JSON.stringify(trCache));
  } catch (e) {}
}
async function translate(text) {
  const key = text.toLowerCase().trim();
  const d = { ...(bookDict || {}), ...unitDict() };          // معاني الوحدات أولاً، ثم قاموس الكتاب
  const forms = [key, key.replace(/'s$|’s$/, ""), key.replace(/s$/, ""), key.replace(/es$/, ""),
                 key.replace(/ed$/, ""), key.replace(/ed$/, "e"), key.replace(/ing$/, ""), key.replace(/ing$/, "e"), key.replace(/ies$/, "y")];
  for (const f of forms) if (d[f]) return d[f];
  if (trCache[key]) return trCache[key];
  try {
    const g = await (await fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ar&dt=t&q=" + encodeURIComponent(text))).json();
    const ar = g[0].map(x => x[0]).join("").trim();
    if (ar) { trCache[key] = ar; try { localStorage.setItem(TR_KEY, JSON.stringify(trCache)); } catch (e) {} return ar; }
  } catch (e) {}
  const r = await fetch("https://api.mymemory.translated.net/get?langpair=en|ar&q=" + encodeURIComponent(text));
  const j = await r.json();
  const ar = j && j.responseData && j.responseData.translatedText;
  if (!ar || /MYMEMORY|QUERY LENGTH/i.test(ar)) throw new Error("no translation");
  trCache[key] = ar;
  try { localStorage.setItem(TR_KEY, JSON.stringify(trCache)); } catch (e) {}
  return ar;
}
function closeReader() { stopListen(); const el = document.getElementById("reader"); if (el) el.remove(); }
function openReader(text, hot) {
  closeReader();
  const el = document.createElement("div");
  el.id = "reader"; el.className = "reader";
  const words = text.split(/\s+/).map((w, i) => `<span class="w" data-i="${i}">${w.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))}</span>`).join(" ");
  el.innerHTML = `<div class="reader-in">
      <div class="reader-top"><b>اضغط على أي كلمة لتسمعها وتعرف معناها</b><button class="x" aria-label="إغلاق">${ic("x")}</button></div>
      <div class="reader-text en">${words}</div>
      <div class="word-box" hidden></div>
      <div class="reader-tr" hidden></div>
      <div class="reader-btns">
        <button class="secondary" id="rPlay">${ic("volume")} اقرأ الفقرة</button>
        <button class="secondary" id="rTr">${ic("words")} ترجم الفقرة</button>
      </div></div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add("show"));
  const box = el.querySelector(".word-box"), trBox = el.querySelector(".reader-tr");
  el.querySelector(".x").onclick = () => { stopSpeak(); closeReader(); };
  el.querySelector("#rPlay").onclick = () => speak(speechText(text), hot);
  el.querySelector("#rTr").onclick = async () => {
    trBox.hidden = false; trBox.textContent = "جارٍ الترجمة…";
    try { trBox.textContent = await translate(text.slice(0, 480)); }
    catch (e) { trBox.textContent = "الترجمة تحتاج إنترنت. حاول مرة ثانية."; }
  };
  el.querySelectorAll(".w").forEach(sp => sp.onclick = async () => {
    el.querySelectorAll(".w.on").forEach(x => x.classList.remove("on"));
    sp.classList.add("on");
    const word = sp.textContent.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9’']+$/g, "").replace(/[’']s$/, "");
    if (!word) return;
    sayOnce(word, 0.8);
    box.hidden = false;
    box.innerHTML = `<div class="wb-en en">${word}</div><div class="wb-ar">…</div>
      <div class="wb-btns"><button class="secondary" data-r="0.8">${ic("volume")} أعد</button>
      <button class="secondary" data-r="0.45">🐢 ببطء</button>
      <button class="secondary say-me">${ic("mic")} الفظ</button></div><div class="say-out" aria-live="polite" hidden></div>`;
    box.querySelector(".say-me").onclick = e => sayCheck(word, e.currentTarget, box.querySelector(".say-out"));
    box.querySelectorAll("[data-r]").forEach(b => b.onclick = () => sayOnce(word, +b.dataset.r));
    try { box.querySelector(".wb-ar").textContent = await translate(word); }
    catch (e) { box.querySelector(".wb-ar").textContent = "الترجمة تحتاج إنترنت."; }
  });
  speak(speechText(text), hot);
  // نجهّز معاني كلمات الفقرة في الخلفية حتى تطلع فوراً عند الضغط
  loadBookDict().then(() => prefetchWords(text.split(/\s+/).map(w =>
    w.replace(/^[^A-Za-z]+|[^A-Za-z’']+$/g, "").replace(/[’']s$/, "").toLowerCase())));
}

// =====================================================
//  الكتاب الملوّن: صفحات كتاب الطالب كما هي
// =====================================================
let bookIndex = null;
const bookPos = {};                 // آخر صفحة فتحها الطالب في كل وحدة
async function showBook(u, content) {
  loadBookDict();
  content.innerHTML = stateCard("loading", "جارٍ تحميل الكتاب…");
  try { bookIndex = bookIndex || (EB.loadBookIndex ? await EB.loadBookIndex() : {}); }
  catch (e) { content.innerHTML = stateCard("error", "تعذّر تحميل الكتاب. تأكد من الإنترنت."); return; }
  const total = bookIndex[u.number] || 0;
  if (!total) { content.innerHTML = stateCard("empty", "صفحات هذه الوحدة لم تُرفع بعد.", "pages"); return; }
  let n = Math.min(bookPos[u.number] || (lastPlace.unit === u.number && lastPlace.page) || 1, total), zoom = false;
  content.innerHTML = `
    <div class="book-bar" dir="ltr">
      <button class="secondary" id="bPrev" aria-label="الصفحة السابقة">${ic("next")}</button>
      <span class="book-count en"><b id="bN">1</b> / ${total}</span>
      <button class="secondary" id="bNext" aria-label="الصفحة التالية">${ic("prev")}</button>
      <button class="secondary" id="bZoom" aria-label="تكبير">${ic("zoom")}</button>
    </div>
    <div class="book-page" id="bBox"><div class="book-loading muted">جارٍ تحميل الصفحة…</div>
      <div class="book-sheet" id="bSheet"><img id="bImg" alt=""><div class="hots" id="bHots"></div></div></div>
    <div class="muted center" style="margin-top:8px">${ic("volume")} اضغط على أي فقرة لتسمعها · اسحب الصفحة للتقليب · كبّر بإصبعين أو اضغط مرتين</div>`;
  const img = content.querySelector("#bImg"), box = content.querySelector("#bBox"), hots = content.querySelector("#bHots");
  async function go(k) {
    n = Math.max(1, Math.min(total, k)); bookPos[u.number] = n; rememberPlace(u.number, "book", n);
    content.querySelector("#bN").textContent = n;
    content.querySelector("#bPrev").disabled = n === 1;
    content.querySelector("#bNext").disabled = n === total;
    box.classList.add("loading");
    try {
      const pg = await EB.loadBookPage(u.number, n);
      if (bookPos[u.number] !== n) return;           // الطالب قلّب لصفحة ثانية أثناء التحميل
      stopSpeak(); closeReader();
      img.src = (pg && pg.img) || ""; box.classList.remove("loading");
      // فقرات قابلة للضغط فوق الصفحة: الضغط يقرأ الفقرة، والضغطة الثانية توقفها
      hots.innerHTML = "";
      ((pg && pg.blocks) || []).forEach(b => {
        const h = document.createElement("button");
        h.className = "hot";
        h.style.cssText = `left:${b.x}%;top:${b.y}%;width:${b.w}%;height:${b.h}%`;
        h.setAttribute("aria-label", b.t);
        h.onclick = () => {
          // ضغطة ثانية على نفس الفقرة وهي تُقرأ = إيقاف وإغلاق اللوح
          if (h.classList.contains("playing")) { stopSpeak(); closeReader(); return; }
          openReader(b.t, h);
        };
        hots.appendChild(h);
      });
      box.scrollTo(0, 0);
      if (n < total) EB.loadBookPage(u.number, n + 1).catch(() => {});   // تجهيز الصفحة التالية
    } catch (e) { box.querySelector(".book-loading").textContent = "تعذّر تحميل الصفحة."; }
  }
  // كتاب إنكليزي: السهم الأيسر = السابقة، والأيمن = التالية
  const sheet = content.querySelector("#bSheet");
  const pz = pinchZoom(box, sheet);
  const turn = k => { pz.set(100); go(k); };
  content.querySelector("#bPrev").onclick = () => turn(n - 1);
  content.querySelector("#bNext").onclick = () => turn(n + 1);
  content.querySelector("#bZoom").onclick = () => pz.set(pz.get() < 150 ? 160 : pz.get() < 240 ? 250 : 100);
  // سحب الصفحة للتقليب (بإصبع واحد وبدون تكبير فقط)
  let sx = null, sy = null, multi = false;
  box.addEventListener("touchstart", e => {
    if (e.touches.length > 1) { multi = true; sx = null; return; }
    multi = false; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  box.addEventListener("touchend", e => {
    if (sx === null || multi || pz.get() > 100 || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? n + 1 : n - 1);
  }, { passive: true });
  go(n);
}

// =====================================================
//  الاختبار
// =====================================================
// lesson = رقم الدرس لاختبار درس واحد، أو فارغ لاختبار الوحدة كاملة
function startQuiz(u, content, lesson) {
  const questions = lesson ? u.quiz.filter(q => q.lesson === lesson) : u.quiz;
  let i = 0, score = 0, gained = 0;
  const mistakes = [];
  // شريط النتيجة أسفل الشاشة بعد كل إجابة (أخضر للصحيح، أحمر للخطأ)
  let item0 = null, picked0 = "";
  function sheet(ok, answer, onNext) {
    const el = document.createElement("div");
    el.className = "sheet " + (ok ? "good" : "bad");
    el.innerHTML = `<div class="sheet-in"><div class="sheet-t"><span class="sheet-ic">${ic(ok ? "check" : "x")}</span>
      <div><b>${ok ? ["أحسنت!", "ممتاز!", "صح!", "رائع!"][Math.random() * 4 | 0] : "الإجابة الصحيحة:"}</b>
      <div class="en" dir="ltr" style="text-align:right">${ok ? `+${XP.correct} XP` : ""}</div></div></div>
      ${ok ? "" : `<button class="secondary ai-why" style="margin:0">🤖 ليش غلط؟</button>`}
      <button class="primary">متابعة</button></div><div class="ai-why-box" hidden></div>`;
    if (!ok) el.querySelector(".en").textContent = answer;
    const why = el.querySelector(".ai-why");
    if (why) why.onclick = async () => {
      why.disabled = true; why.textContent = "⏳ …";
      const box = el.querySelector(".ai-why-box"); box.hidden = false;
      const r = await aiCall(() => AJAI.ask(`سؤال اختيار من متعدد:\n${item0.q}\nالخيارات: ${item0.options.join(" | ")}\nالطالب اختار: ${picked0}\nالجواب الصحيح: ${answer}\nاشرح للطالب بثلاث جمل قصيرة ليش جوابه غلط وليش الصحيح صح، مع القاعدة إذا كانت قواعد.`));
      box.innerHTML = r.err ? `<span style="color:var(--bad)">${r.err}</span>` : aiText(r.text);
      why.remove();
    };
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    el.querySelector(".primary").onclick = () => { el.remove(); onNext(); };
  }

  function next() {
    if (i === questions.length) return finish();
    const item = questions[i];
    content.innerHTML = `<div class="card">
      <div class="muted">${lesson ? "الدرس " + lesson + " · " : ""}السؤال ${i + 1} من ${questions.length}</div>
      ${bar(i / questions.length * 100)}
      <h3 class="en">${item.q}</h3></div>`;
    const card = content.querySelector(".card");
    item.options.forEach((opt, k) => {
      const b = document.createElement("button");
      b.className = "option";
      b.innerHTML = `<span class="letter">${"ABCD"[k] || k + 1}</span><span class="opt-t"></span>`;
      b.querySelector(".opt-t").textContent = opt;
      b.onclick = () => {
        card.querySelectorAll(".option").forEach(o => o.disabled = true);
        card.querySelectorAll(".option")[item.answer].classList.add("correct");
        const ok = k === item.answer;
        if (ok) { score++; gained += XP.correct; addXP(XP.correct); sfx("good"); }
        else { b.classList.add("wrong"); mistakes.push(item); sfx("bad"); addMistake({ q: item.q, o: item.options, a: item.answer, src: "اختبار", u: u.number }); }
        item0 = item; picked0 = opt;
        sheet(ok, item.options[item.answer], () => { i++; next(); });
      };
      card.appendChild(b);
    });
  }

  function finish() {
    const percent = Math.round(score / questions.length * 100);
    if (percent >= 50) { gained += XP.lessonDone; addXP(XP.lessonDone); confetti(); sfx("win"); }
    if (lesson) {
      // درجة الدرس تُحفظ وحدها، ولا تغيّر درجة الوحدة
      progress.lessonQuiz = progress.lessonQuiz || {};
      const key = u.number + "-" + lesson;
      if (percent > (progress.lessonQuiz[key] || 0)) { progress.lessonQuiz[key] = percent; save(); }
    } else if (percent > (progress.quiz[u.number] || 0)) { progress.quiz[u.number] = percent; save(); }
    const msg = percent === 100 ? "ممتاز!" : percent >= 50 ? "أحسنت، استمر" : "راجع الدرس وحاول مرة أخرى";
    content.innerHTML = `<div class="card result">
      ${ring(percent, 110, 10)}
      <h2 style="margin:12px 0 2px">${msg}</h2>
      <div class="muted">أجبت على <bdi>${score}</bdi> من <bdi>${questions.length}</bdi> أسئلة بشكل صحيح</div>
      <div class="reward">
        <div><i class="xp">${ic("bolt")}</i><b class="en">+${gained}</b><span>نقاط</span></div>
        <div><i class="fire">${ic("flame")}</i><b class="en">${streakNow()}</b><span>أيام متتالية</span></div>
      </div></div>` +
      (mistakes.length ? `<h2>الأسئلة التي أخطأت فيها</h2>` + mistakes.map(m =>
        `<div class="card en"><div>${m.q}</div><b style="color:var(--good)">${ic("check")} ${m.options[m.answer]}</b></div>`
      ).join("") : "") +
      `<button class="primary">أعد الاختبار</button>` +
      `<button class="secondary">${ic("list")} اختبار آخر</button>`;
    content.querySelector(".primary").onclick = () => startQuiz(u, content, lesson);
    content.querySelector(".secondary").onclick = () => chooseQuiz(u, content);
  }

  next();
}

// =====================================================
//  دفتر أخطائي: كل سؤال يغلط بيه الطالب يرجعله بعد يوم، وبعدها 3 أيام، وبعدها أسبوع
//  إذا جاوبه صح بالمرات الثلاثة = أتقنه ويطلع من الدفتر. وإذا غلط يرجع من الأول
//  progress.mistakes[id] = { q السؤال, o خيارات + a رقم الصح, أو t الأجوبة المقبولة, u الوحدة, src المصدر,
//                            s المرحلة 0-2, due تاريخ المراجعة, n عدد الأغلاط, at آخر تعديل, d = أتقنه }
// =====================================================
const STEPS = [1, 3, 7], MIST_MAX = 150;
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };
const plainQ = h => { const d = new DOMParser().parseFromString(String(h || "").replace(/<br\s*\/?>/gi, " "), "text/html"); return d.body.textContent.replace(/\s+/g, " ").trim(); };
function mistakeId(m) {
  const t = normAns(m.q) + "|" + normAns(m.o ? m.o[m.a] : m.t[0]);
  let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
  return "m" + h.toString(36);
}
const mistakeList = () => Object.entries(progress.mistakes || {}).filter(([, m]) => !m.d).map(([id, m]) => ({ id, ...m }));
const mistakesDue = () => mistakeList().filter(m => m.due <= today()).sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : b.n - a.n);
function addMistake(x) {
  try {
    const m = { q: /<[a-z]|&\w+;/i.test(x.q) ? plainQ(x.q) : String(x.q || "").trim(), src: x.src || "" };
    if (!m.q || m.q.length > 900) return;
    if (x.o) { if (!(x.a >= 0) || x.o.length < 2) return; m.o = x.o.map(String); m.a = x.a; }
    else { m.t = (x.t || []).filter(Boolean).map(String); if (!m.t.length) return; if (x.p) m.p = x.p.map(String); if (x.box) m.box = String(x.box).slice(0, 300); }
    if (x.u) m.u = x.u;
    if (x.script || x.sc) m.sc = (x.sc || x.script.join(" ")).slice(0, 1200);
    const all = progress.mistakes = progress.mistakes || {}, id = mistakeId(m), old = all[id];
    const again = old && !old.d && old.s === 0 && new Date(old.at).toLocaleDateString("en-CA") === today();   // نفس الغلط بنفس اليوم ينحسب مرة
    all[id] = { ...m, s: 0, due: addDays(STEPS[0]), n: (old && old.n || 0) + (again ? 0 : 1), at: Date.now() };
    trimMistakes(); save();
  } catch (e) { console.error("mistakes", e); }
}
// حد للحجم حتى ما يثقل حساب الطالب: نشيل المُتقن القديم أول، وبعدها أقدم الأخطاء
function trimMistakes() {
  const all = progress.mistakes || {}, by = f => Object.entries(all).filter(([, m]) => f(m)).sort((a, b) => b[1].at - a[1].at);
  by(m => m.d).slice(100).forEach(([id]) => delete all[id]);
  by(m => !m.d).slice(MIST_MAX).forEach(([id]) => delete all[id]);
}
function mergeMistakes(remote) {
  const all = progress.mistakes = progress.mistakes || {};
  for (const [id, m] of Object.entries(remote || {})) if (m && (!all[id] || (m.at || 0) > (all[id].at || 0))) all[id] = m;
  trimMistakes();
}
// جاوب صح: ينتقل للمرحلة الجاية (بس إذا كان موعده). غلط: يرجع لباجر
function gradeMistake(id, ok) {
  const all = progress.mistakes || {}, m = all[id];
  if (!m) return "";
  if (!ok) { Object.assign(m, { s: 0, due: addDays(STEPS[0]), n: (m.n || 0) + 1, at: Date.now() }); save(); return "again"; }
  if (m.due > today()) return "early";
  if (m.s >= STEPS.length - 1) { all[id] = { d: 1, n: m.n || 1, at: Date.now() }; save(); return "done"; }
  m.s++; m.due = addDays(STEPS[m.s]); m.at = Date.now(); save();
  return "next";
}
const qCount = n => n === 1 ? "سؤال واحد" : n === 2 ? "سؤالين" : n <= 10 ? `<bdi>${n}</bdi> أسئلة` : `<bdi>${n}</bdi> سؤال`;
function mistakesCard(box) {
  if (!box) return;
  const all = mistakeList().length, due = mistakesDue().length;
  if (!all) { box.innerHTML = ""; return; }
  box.innerHTML = `<button class="card continue task"><span class="cnum">${ic("notes", 24)}</span>
    <span class="info"><b>دفتر أخطائي</b><span class="muted">${due ? `${qCount(due)} لمراجعة اليوم` : `ماكو مراجعة اليوم · ${qCount(all)} بالدفتر`}</span></span>
    <span class="go">${due ? "راجع" : "افتح"}</span></button>`;
  box.firstElementChild.onclick = () => showMistakes();
}
const whenLabel = d => { const n = dayDiff(today(), d); return n <= 0 ? "اليوم" : n === 1 ? "باجر" : n === 2 ? "بعد يومين" : `بعد <bdi>${n}</bdi> أيام`; };
function showMistakes() {
  setPage("دفتر أخطائي", "home", showHome);
  const all = mistakeList(), due = mistakesDue(), done = Object.values(progress.mistakes || {}).filter(m => m.d).length;
  if (!all.length) {
    app.innerHTML = done ? stateCard("empty", "دفترك فارغ. أتقنت كل أخطائك!", "trophy") : stateCard("empty", "ماكو أخطاء بعد. أي سؤال تغلط بيه ينحفظ هنا ويرجعلك للمراجعة.", "notes");
    return;
  }
  all.sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : 0);
  app.innerHTML = `<div class="card hero"><div class="eyebrow">دفتر أخطائي</div>
      <h2>${due.length ? `${qCount(due.length)} لمراجعة اليوم` : "خلصت مراجعة اليوم"}</h2>
      <div class="muted">كل سؤال يرجعلك بعد يوم، وبعدها 3 أيام، وبعدها أسبوع. إذا جاوبته صح كل مرة، يطلع من الدفتر.${done ? ` أتقنت لحد الآن: <bdi>${done}</bdi>.` : ""}</div></div>
    ${due.length ? `<button class="primary" id="mGo">ابدأ المراجعة</button>` : `<button class="secondary" id="mAll">تدرّب عليها هسه</button>`}
    <div class="sect-h"><h2>الأسئلة</h2><span class="muted"><bdi>${all.length}</bdi></span></div>
    ${all.map(m => `<div class="card mrow"><div class="en">${esc(m.q)}</div>
      <div class="muted">${m.src ? esc(m.src) + " · " : ""}${m.u ? `<span class="en">Unit ${esc(m.u)}</span> · ` : ""}المراجعة ${whenLabel(m.due)}${m.n > 1 ? ` · غلطت بيه <bdi>${m.n}</bdi> مرات` : ""}</div></div>`).join("")}`;
  const go = app.querySelector("#mGo"), al = app.querySelector("#mAll");
  if (go) go.onclick = () => runMistakes(due.slice(0, 20));
  if (al) al.onclick = () => runMistakes(shuffle(all).slice(0, 20));
}
// يشغّل أسئلة بتصحيح فوري. السؤال اللي عنده id من الدفتر، وغيره سؤال جديد (إذا غلط بيه ينضاف للدفتر)
function runMistakes(list, opt = {}) {
  const goBack = opt.back || (() => showMistakes());
  setPage(opt.title || "مراجعة أخطائي", "home", goBack);
  let i = 0, good = 0, mastered = 0;
  const next = () => {
    if (i >= list.length) return finish();
    const m = list[i];
    app.innerHTML = `<div class="card"><div class="muted">السؤال <bdi>${i + 1}</bdi> من <bdi>${list.length}</bdi>${m.src ? " · " + esc(m.src) : ""}${m.u ? ` · <span class="en">Unit ${esc(m.u)}</span>` : ""}</div>
      ${bar(i / list.length * 100)}
      ${m.sc ? `<button class="secondary" id="mPlay" data-label="استمع">${ic("volume")} استمع</button>` : ""}
      <h3 class="en"></h3>${m.box ? `<div class="ex-box en">${esc(m.box)}</div>` : ""}<div id="mBody"></div></div><div id="mRes" aria-live="polite"></div>`;
    app.querySelector("h3").textContent = m.q;
    if (m.sc) app.querySelector("#mPlay").onclick = e => speak(m.sc, e.currentTarget);
    const body = app.querySelector("#mBody"), right = m.o ? m.o[m.a] : m.t[0];
    const result = (ok, picked) => {
      const st = m.id ? gradeMistake(m.id, ok) : ok ? "new" : (addMistake({ ...m }), "again");
      if (ok) { good++; if (st === "done") mastered++; if (st !== "early") addXP(XP.correct); }
      sfx(ok ? "good" : "bad");
      const note = !ok ? "انحفظ بدفتر أخطائك، ويرجعلك باجر." : st === "done" ? "أتقنته! طلع من الدفتر." : st === "new" ? `+${XP.correct} نقاط` : st === "early" ? "أحسنت. موعد مراجعته بعده ما وصل." : `يرجعلك ${whenLabel(progress.mistakes[m.id].due)}.`;
      const res = app.querySelector("#mRes");
      res.innerHTML = `<div class="card rv ${ok ? "ok" : "no"}"><b>${ok ? "صح!" : "الجواب الصحيح:"}</b>${ok ? "" : `<div class="en m-right"></div>`}
        <div class="muted">${note}</div>${ok ? "" : `<button class="secondary" id="mWhy">ليش غلط؟</button><div class="m-why" hidden></div>`}</div>
        <button class="primary" id="mNext">${i + 1 < list.length ? "التالي" : "النتيجة"}</button>`;
      if (!ok) {
        res.querySelector(".m-right").textContent = right;
        const w = res.querySelector("#mWhy"), wb = res.querySelector(".m-why");
        w.onclick = async () => {
          w.disabled = true; w.textContent = "⏳ …";
          const r = await aiCall(() => AJAI.ask(`سؤال إنكليزي:\n${m.q}\n${m.o ? "الخيارات: " + m.o.join(" | ") + "\n" : ""}جواب الطالب: ${picked}\nالجواب الصحيح: ${right}\nاشرح للطالب بثلاث جمل قصيرة ليش جوابه غلط وليش الصحيح صح، مع القاعدة إذا كانت قواعد.`));
          wb.hidden = false; wb.innerHTML = r.err ? `<span style="color:var(--bad)">${r.err}</span>` : aiText(r.text);
          w.remove();
        };
      }
      const nx = res.querySelector("#mNext");
      nx.onclick = () => { i++; stopSpeak(); next(); window.scrollTo(0, 0); };
      nx.focus({ preventScroll: true }); res.scrollIntoView({ block: "nearest", behavior: "smooth" });
    };
    if (m.o) {
      // نخربط ترتيب الخيارات حتى يحفظ الجواب مو مكانه
      shuffle(m.o.map((t, k) => [t, k])).forEach(([t, k], pos) => {
        const b = document.createElement("button");
        b.className = "option"; b.dataset.k = k;
        b.innerHTML = `<span class="letter">${"ABCD"[pos] || pos + 1}</span><span class="opt-t"></span>`;
        b.querySelector(".opt-t").textContent = t;
        b.onclick = () => {
          body.querySelectorAll(".option").forEach(x => { x.disabled = true; if (+x.dataset.k === m.a) x.classList.add("correct"); });
          if (k !== m.a) b.classList.add("wrong");
          result(k === m.a, t);
        };
        body.appendChild(b);
      });
    } else {
      body.innerHTML = `<form><input class="field en" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="جوابك" placeholder="اكتب الجواب…"><button class="primary" type="submit">تحقّق</button></form>`;
      const f = body.querySelector("form"), inp = f.querySelector("input");
      f.onsubmit = e => {
        e.preventDefault();
        const v = inp.value.trim();
        if (!v || inp.disabled) return;
        const ok = m.t.some(a => normAns(a) === normAns(v)) || (m.p ? wizCorrect({ a: m.t, p: m.p }, v) : false);
        inp.disabled = true; f.querySelector("button").remove();
        result(ok, v);
      };
    }
  };
  const finish = () => {
    if (opt.done) opt.done();
    const left = opt.back ? 0 : mistakesDue().length, pc = Math.round(good / list.length * 100);
    if (pc >= 50) { confetti(); sfx("win"); }
    app.innerHTML = `<div class="card result">${ring(pc, 110, 10)}
        <h2 style="margin:12px 0 2px">${pc === 100 ? "ممتاز!" : pc >= 50 ? "أحسنت، استمر" : "لا تستعجل، الأسئلة ترجعلك باجر"}</h2>
        <div class="muted">صح <bdi>${good}</bdi> من <bdi>${list.length}</bdi>${mastered ? ` · أتقنت <bdi>${mastered}</bdi>` : ""}</div></div>
      ${left ? `<button class="primary" id="mMore">كمّل الباقي (<bdi>${left}</bdi>)</button>` : ""}
      <button class="${left ? "secondary" : "primary"}" id="mBack">${opt.back ? "رجوع" : "رجوع للدفتر"}</button>`;
    if (left) app.querySelector("#mMore").onclick = () => runMistakes(mistakesDue().slice(0, 20));
    app.querySelector("#mBack").onclick = goBack;
  };
  next();
}

// =====================================================
//  الأسئلة الوزارية الأكثر تكراراً: مرتبة حسب عدد مرات ورودها بالامتحانات
// =====================================================
const yearCount = y => String(y || "").split(",").filter(x => x.trim()).length;
async function wizPool(u) {
  let A = null;
  try { A = await getAct(u); } catch (e) {}
  return ((A && A.wizari) || []).flatMap(t => t.items.map(it => ({
    q: it.t, ...(it.k === "c" ? { o: it.o, a: it.a } : { t: it.a && it.a.length ? it.a : [(it.p || []).join(" … ")], p: it.p }),
    src: "وزاري", u: u.number, y: it.y, c: yearCount(it.y), topic: t.topic })))
    .filter(m => m.o || (m.t[0] && m.t[0].length <= 90));      // الأجوبة الإنشائية الطويلة ما تتصحح تلقائياً
}
const byRepeat = l => shuffle(l).sort((a, b) => b.c - a.c);

// =====================================================
//  المراجعة المركّزة: أربع خطوات لكل وحدة (قواعد · كلمات · وزاري متكرر · أخطاؤك)
// =====================================================
function showFocusReview(num) {
  const units = openUnits(), u = units.find(x => x.number === num) || units[0];
  if (!u) return;
  setPage("المراجعة المركّزة", "home", showHome);
  const again = () => showFocusReview(u.number);
  const all = progress.focus = progress.focus || {}, day = all[u.number] && all[u.number].date === today() ? all[u.number] : { date: today() };
  const mark = k => { day[k] = 1; all[u.number] = day; save(); };
  const mine = mistakeList().filter(m => +m.u === +u.number);
  const words = u.words.filter(w => w.en && w.ar), fresh = words.filter(w => !progress.known[w.en]);
  const steps = [
    ["g", "القواعد المهمة", "اقرأها مرة وحدة بتركيز", "teach", "10 دقايق"],
    ["w", "أهم الكلمات", words.length >= 4 ? `${Math.min(12, words.length)} كلمة${fresh.length ? "، والما حافظها أول" : ""}` : "ماكو كلمات لهذي الوحدة", "words", "5 دقايق"],
    ["z", "المتكرر بالوزاري", "أكثر 10 أسئلة تكررت", "exam", "10 دقايق"],
    ["m", "أخطاؤك بالوحدة", mine.length ? `${qCount(Math.min(10, mine.length))} من دفترك` : "ماكو أخطاء مسجّلة بهذي الوحدة", "notes", "5 دقايق"]];
  const n = steps.filter(x => day[x[0]]).length;
  app.innerHTML = `<div class="fchips" role="group" aria-label="الوحدة">${units.map(x => `<button class="en ${x === u ? "on" : ""}" data-n="${x.number}">Unit ${x.number}</button>`).join("")}</div>
    <div class="card hero"><div class="eyebrow">المراجعة المركّزة</div><h2 class="en">Unit ${u.number}${u.name ? " · " + esc(u.name) : ""}</h2>
      <div class="muted">أربع خطوات بحدود نص ساعة. خلّصت <bdi>${n}</bdi> من <bdi>4</bdi> اليوم.</div>${bar(n / 4 * 100)}</div>
    ${steps.map(([k, t, d, i, m]) => `<button class="card continue task" data-s="${k}"><span class="cnum">${ic(day[k] ? "check" : i, 24)}</span>
      <span class="info"><b>${t}</b><span class="muted">${d} · ${m}</span></span><span class="go">${day[k] ? "أعد" : "ابدأ"}</span></button>`).join("")}
    <button class="primary" id="fGo">امتحان مركّز على هذي الوحدة</button>`;
  app.querySelectorAll("[data-n]").forEach(b => b.onclick = () => showFocusReview(+b.dataset.n));
  app.querySelector("#fGo").onclick = () => showFocusExam(u.number);
  const none = (msg, retry) => {
    app.innerHTML = stateCard("empty", msg, "notes") + `<button class="secondary" id="fBk">رجوع</button>`;
    app.querySelector("#fBk").onclick = again;
  };
  const run = (k, title, list) => runMistakes(list, { title, back: again, done: () => mark(k) });
  const act = {
    async g() {
      setPage("القواعد المهمة", "home", again);
      app.innerHTML = stateCard("loading", "جارٍ التحميل…");
      let cards = (u.summary || []).filter(x => /^<div/.test(x)).map(h => {
        const d = new DOMParser().parseFromString(h, "text/html"), h3 = d.querySelector("h3"), t = h3 ? h3.textContent : "ملخص";
        if (h3) h3.remove();
        return { t, h: d.body.innerHTML };
      });
      try { cards = cards.concat(((await loadPractice(u.number)).docs || {}).grammar || []); } catch (e) {}
      const short = (u.summary || []).filter(x => !/^<div/.test(x));
      if (!cards.length && !short.length) return none("ملخص قواعد هذي الوحدة راح يتضاف قريباً.");
      app.innerHTML = (short.length ? `<div class="card en"><h2>Summary</h2><ul>${short.map(x => `<li style="margin-bottom:8px;line-height:1.6">${x}</li>`).join("")}</ul></div>` : "") +
        cards.map((c, i) => `<details class="card nnote" ${i || short.length ? "" : "open"}><summary><b>${esc(c.t)}</b></summary><div class="ntext">${c.h}</div></details>`).join("") +
        `<button class="primary" id="fOk">خلصت القراءة</button>`;
      app.querySelector("#fOk").onclick = () => { mark("g"); again(); };
    },
    w() {
      if (words.length < 4) return none("ماكو كلمات كافية بهذي الوحدة بعد.");
      const pick = [...shuffle(fresh), ...shuffle(words.filter(w => progress.known[w.en]))].slice(0, 12);
      run("w", "أهم الكلمات", pick.map(w => {
        const o = shuffle([w.ar, ...shuffle([...new Set(words.map(x => x.ar))].filter(a => a !== w.ar)).slice(0, 3)]);
        return { q: `${w.en} = ?`, o, a: o.indexOf(w.ar), src: "كلمات", u: u.number };
      }));
    },
    async z() {
      setPage("المتكرر بالوزاري", "home", again);
      app.innerHTML = stateCard("loading", "جارٍ التحميل…");
      const l = byRepeat(await wizPool(u)).slice(0, 10);
      if (!l.length) return none("تعذّر تحميل الأسئلة الوزارية، أو ماكو أسئلة لهذي الوحدة بعد.");
      run("z", "المتكرر بالوزاري", l);
    },
    m() {
      if (!mine.length) { mark("m"); return none("ماكو أخطاء مسجّلة بهذي الوحدة. ممتاز!"); }
      run("m", "أخطاؤك بالوحدة", mine.sort((a, b) => b.n - a.n).slice(0, 10));
    }
  };
  app.querySelectorAll("[data-s]").forEach(b => b.onclick = () => act[b.dataset.s]());
}

// =====================================================
//  الامتحان المركّز: الطالب يختار الوحدات والعدد، والأسئلة من المتكرر بالوزاري وأخطائه والاختبارات
// =====================================================
let focusPick = null, focusN = 20;
function showFocusExam(num) {
  const units = openUnits();
  if (!units.length) return;
  if (num) focusPick = [num];
  focusPick = (focusPick || units.map(u => u.number)).filter(n => units.some(u => u.number === n));
  if (!focusPick.length) focusPick = units.map(u => u.number);
  const back = num ? () => showFocusReview(num) : showHome;
  setPage("الامتحان المركّز", "home", back);
  const draw = () => {
    app.innerHTML = `<div class="card hero"><div class="eyebrow">الامتحان المركّز</div><h2>أهم الأسئلة بس</h2>
        <div class="muted">يركّز على المتكرر بالوزاري وعلى الأسئلة اللي غلطت بيها قبل.</div></div>
      <div class="card"><b>الوحدات</b><div class="fchips wrap">${units.map(u => `<button class="en ${focusPick.includes(u.number) ? "on" : ""}" data-n="${u.number}" aria-pressed="${focusPick.includes(u.number)}">Unit ${u.number}</button>`).join("")}</div>
        <b>عدد الأسئلة</b><div class="fchips wrap">${[10, 20, 30].map(n => `<button class="${n === focusN ? "on" : ""}" data-c="${n}" aria-pressed="${n === focusN}"><bdi>${n}</bdi></button>`).join("")}</div>
        <div class="muted">دقيقة ونص لكل سؤال، والتصحيح بنهاية الامتحان، والدرجة توصل للأستاذ.</div></div>
      <button class="primary" id="fStart" ${focusPick.length ? "" : "disabled"}>${focusPick.length ? "ابدأ الامتحان" : "اختر وحدة وحدة على الأقل"}</button>`;
    app.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { const n = +b.dataset.n; focusPick = focusPick.includes(n) ? focusPick.filter(x => x !== n) : [...focusPick, n]; draw(); });
    app.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { focusN = +b.dataset.c; draw(); });
    app.querySelector("#fStart").onclick = async e => {
      e.currentTarget.disabled = true; e.currentTarget.textContent = "جارٍ تجهيز الأسئلة…";
      const chosen = units.filter(u => focusPick.includes(u.number));
      const qs = await focusQuestions(chosen, focusN);
      if (!app.querySelector("#fStart")) return;              // طلع من الصفحة أثناء التحميل
      if (!qs.length) { app.innerHTML = stateCard("empty", "ماكو أسئلة كافية لهذي الوحدات. تأكد من الإنترنت وحاول مرة ثانية.", "exam"); return; }
      runTest({ title: "الامتحان المركّز" + (chosen.length === 1 ? " Unit " + chosen[0].number : ""), questions: qs, kind: "focus", minutes: Math.ceil(qs.length * 1.5), back });
    };
  };
  draw();
}
async function focusQuestions(units, n) {
  const nums = units.map(u => +u.number);
  const pools = await Promise.all(units.map(wizPool));
  const asQ = m => ({ q: m.q, options: m.o, answer: m.a, t: m.t, p: m.p, sc: m.sc, box: m.box, src: m.src, unit: m.u });
  const seen = new Set(), out = [];
  const take = (l, k) => { for (const q of l) { if (k <= 0 || out.length >= n) break; const id = normAns(q.q); if (seen.has(id)) continue; seen.add(id); out.push(q); k--; } };
  take(mistakeList().filter(m => nums.includes(+m.u)).sort((a, b) => b.n - a.n).map(asQ), Math.round(n * .3));
  // الوزاري بالتساوي بين الوحدات: الأكثر تكراراً من كل وحدة بالدور
  const sorted = pools.map(byRepeat), wiz = [];
  for (let i = 0; i < Math.max(0, ...sorted.map(l => l.length)); i++) sorted.forEach(l => l[i] && wiz.push(asQ(l[i])));
  const quiz = shuffle(units.flatMap(u => (u.quiz || []).map(q => ({ ...q, q: plainQ(q.q), unit: u.number, src: "اختبار" }))));
  take(wiz, Math.round(n * .5));
  take(quiz, n); take(wiz, n);
  return shuffle(out);
}

// =====================================================
//  المراجعة: بطاقات كلمات من كل الوحدات
// =====================================================
function showReview() {
  setPage("مراجعة الكلمات", "review");
  // الكلمات التي لم يحفظها الطالب بعد تأتي أولاً
  const all = openUnits().flatMap(u => u.words);
  const deck = [...all.filter(w => !progress.known[w.en]), ...all.filter(w => progress.known[w.en])];
  let i = 0, flipped = false;

  function draw() {
    if (!deck.length) { app.innerHTML = `<div class="card">لا توجد كلمات بعد.</div>`; return; }
    if (i === deck.length) {
      app.innerHTML = `<div class="card" style="text-align:center"><div class="empty-ic big-ic">${ic("trophy", 40)}</div>
        <p>أنهيت المراجعة! تحفظ الآن ${all.filter(w => progress.known[w.en]).length} من ${all.length} كلمة.</p></div>
        <button class="primary">راجع من جديد</button>`;
      app.querySelector(".primary").onclick = showReview;
      return;
    }
    const w = deck[i];
    app.innerHTML = `
      <div class="muted">البطاقة ${i + 1} من ${deck.length} · المس البطاقة لترى المعنى</div>
      ${bar(i / deck.length * 100)}<br>
      <button class="card flash">${flipped ? w.ar : `<span class="en">${w.en}</span>`}
        <small>${flipped ? w.en : "المس للقلب"}</small></button>
      <button class="secondary" id="say" data-label="استمع">${ic("volume")} استمع</button>
      <div class="two">
        <button class="secondary" id="no">${ic("x")} لا أعرفها</button>
        <button class="primary" id="yes">${ic("check")} أعرفها</button>
      </div>`;
    app.querySelector(".flash").onclick = () => { flipped = !flipped; draw(); };
    app.querySelector("#say").onclick = e => speak(w.en, e.currentTarget);
    app.querySelector("#yes").onclick = () => mark(w, true);
    app.querySelector("#no").onclick  = () => mark(w, false);
  }
  function mark(w, known) {
    if (known && !progress.known[w.en]) { progress.known[w.en] = true; addXP(XP.wordKnown); sfx("good"); }
    else if (!known) delete progress.known[w.en];
    save(); i++; flipped = false; draw();
  }
  draw();
}

// =====================================================
//  صفحة التقدّم
// =====================================================
// زر «عندك مشكلة؟»: الطالب يكتب مشكلته وتوصل للأستاذ
function problemCard() {
  return `<details class="card"><summary><b>${ic("alert")} عندك مشكلة بالتطبيق؟</b> <span class="muted">اكتبها وتوصل للأستاذ</span></summary>
    <textarea class="field" id="probTxt" rows="3" maxlength="400" placeholder="مثلاً: صفحة الكتاب ما تفتح، الصوت ما يشتغل…"></textarea>
    <button class="primary" id="probSend">إرسال للأستاذ</button><p id="probMsg"></p></details>`;
}
function bindProblemCard() {
  const b = document.getElementById("probSend"); if (!b) return;
  b.onclick = async () => {
    const t = document.getElementById("probTxt").value.trim(), m = document.getElementById("probMsg");
    if (t.length < 3) { m.textContent = "اكتب المشكلة أولاً."; return; }
    b.disabled = true;
    try { await EB.sendProblem({ msg: t.slice(0, 400), kind: "student", where: "", t: Date.now(), v: APP_V });
      m.innerHTML = `<span class="ok" style="padding:6px 10px;border-radius:8px">${ic("check")} وصلت للأستاذ. شكراً!</span>`; document.getElementById("probTxt").value = ""; }
    catch (e) { m.textContent = "ما وصلت، تأكد من الإنترنت وحاول مرة ثانية."; }
    b.disabled = false;
  };
}

function showProgress() {
  setPage("تقدّمي", "progress");
  app.innerHTML = `<div class="card hero hero-row"><div style="flex:1"><div class="eyebrow">التقدّم</div>
      <h2>إنجازك الكلي</h2><div class="muted">متوسط الاختبارات والكلمات المحفوظة</div></div>${ring(totalPercent())}</div>
      <div class="sect-h"><h2>حسب الوحدة</h2></div><div class="card plist">` +
    openUnits().map(u => {
      const known = u.words.filter(w => progress.known[w.en]).length;
      const quiz = progress.quiz[u.number];
      const pc = unitPercent(u);
      return `<div class="prow">
        <span class="unum en">${u.number}</span>
        <div class="pmid"><div class="title-row"><b class="en">Unit ${u.number}</b><span class="pct en">${pc}%</span></div>
          ${bar(pc)}
          <div class="pmeta"><span>${ic("quiz")} الاختبار: <b>${quiz === undefined ? "—" : pct(quiz)}</b></span>
            <span>${ic("words")} الكلمات: <b><bdi>${known}/${u.words.length}</bdi></b></span></div></div>
      </div>`;
    }).join("") + `</div>` +
    (EB.me && !EB.me.teacher ? problemCard() : "") +
    `<button class="secondary" id="reset">مسح التقدّم والبدء من جديد</button>
     <button class="secondary" id="logout">${ic("logout")} تسجيل الخروج</button>`;
  bindProblemCard();
  app.querySelector("#logout").onclick = () => EB.logout && EB.logout();
  app.querySelector("#reset").onclick = () => {
    if (confirm("هل تريد مسح كل تقدّمك؟")) {
      progress = { quiz: {}, known: {} }; save(); showProgress();
    }
  };
}

// =====================================================
//  تثبيت التطبيق على الهاتف
// =====================================================
let installEvent = null;
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  installEvent = e;
  showInstallButton();
});
function showInstallButton() {
  const box = document.getElementById("install");
  if (!box || !installEvent) return;
  box.innerHTML = `<button class="primary">${ic("install")} ثبّت التطبيق على هاتفك</button><br><br>`;
  box.querySelector("button").onclick = async () => {
    installEvent.prompt();
    await installEvent.userChoice;
    installEvent = null;
    box.innerHTML = "";
  };
}

// يجعل التطبيق يعمل بدون إنترنت (يعمل فقط عند رفعه على موقع، وليس عند فتح الملف مباشرة)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js");
}

// ---------- الشريط السفلي ----------
const PAGES = { home: showHome, review: showReview, progress: showProgress,
                teacher: () => EB.showTeacher() };
document.querySelectorAll("nav button").forEach(b => b.onclick = () => PAGES[b.dataset.page]());

// ---------- ما يحتاجه auth.js من هذا الملف ----------
// التطبيق لا يبدأ هنا؛ يبدأ من auth.js بعد تسجيل الدخول والموافقة
// كل صفحة تنحفظ بسجل الرجوع والتقدم
showHome = track(showHome); showUnit = track(showUnit); showReview = track(showReview);
showProgress = track(showProgress); startExam = track(startExam); runTest = track(runTest); showMistakes = track(showMistakes);
showFocusReview = track(showFocusReview); showFocusExam = track(showFocusExam);
const EB = window.EB = {
  track, report, flushProblems, APP_V,
  saveFile, htmlPdf,
  setPage, bar, pct, showHome,
  setUnits(list) { UNITS = list; },
  resetGradeCache() { bookDict = null; bookDictP = null; bookIndex = null; },
  getUnits() { return UNITS; },
  // يدمج تقدّم الطالب المحفوظ في حسابه مع المحفوظ على الجهاز (يأخذ الأفضل)
  loadProgress(remote) {
    if (!remote) return;
    for (const [n, score] of Object.entries(remote.quiz || {}))
      progress.quiz[n] = Math.max(score, progress.quiz[n] || 0);
    Object.assign(progress.known, remote.known || {});
    progress.xp = Math.max(progress.xp || 0, remote.xp || 0);
    if (remote.streak && (!progress.streak || (remote.streak.last || "") > (progress.streak.last || "")))
      progress.streak = remote.streak;
    if (remote.daily && remote.daily.date === today() && (!progress.daily || progress.daily.date !== today() || remote.daily.xp > progress.daily.xp))
      progress.daily = remote.daily;
    progress.lessonQuiz = progress.lessonQuiz || {};
    for (const [k, score] of Object.entries(remote.lessonQuiz || {}))
      progress.lessonQuiz[k] = Math.max(score, progress.lessonQuiz[k] || 0);
    mergeMistakes(remote.mistakes);
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  },
  resetLocal() {
    progress = { quiz: {}, known: {} };
    localStorage.removeItem(SAVE_KEY);
  }
};
