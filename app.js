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
let progress = JSON.parse(localStorage.getItem(SAVE_KEY) || '{"quiz":{},"known":{}}');
function save() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  if (EB.onProgressSave) EB.onProgressSave(progress);
}

const openUnits = () => UNITS.filter(u => !u.locked);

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
document.addEventListener("visibilitychange", () => { if (document.hidden) stopSpeak(); });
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

// إعداد رأس الصفحة وتمييز زر الشريط السفلي
function setPage(text, navPage, backTo) {
  stopSpeak(); // يتوقف الصوت عند الانتقال لصفحة ثانية
  updateChips(!!navPage && navPage !== "teacher");
  closeReader();
  title.textContent = text;
  back.style.display = backTo ? "block" : "none";
  back.onclick = backTo;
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
    app.innerHTML = `<div class="card">لم يُرفع محتوى الكتاب بعد. سيظهر هنا عندما يرفعه الأستاذ.</div>`;
    return;
  }
  game();
  const goal = Math.min(100, Math.round(progress.daily.xp / DAILY_GOAL * 100));
  const streak = streakNow();
  const current = UNITS.find(u => !u.locked && unitPercent(u) < 80) || UNITS.find(u => !u.locked);
  const cp = current ? unitPercent(current) : 0;
  const lessons = u => (u.reading || []).length;
  app.innerHTML = `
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
        <span class="muted">${lessons(current)} دروس · ${current.words.length} كلمة</span>
        ${bar(cp)}</span>
      <span class="go">${cp ? "تابع" : "ابدأ"}</span>
    </button>` : ""}
    <div class="sect-h"><h2>الوحدات</h2><span class="muted">${UNITS.length} وحدات</span></div>
    <div class="ugrid" id="path"></div>
    <div class="sect-h"><h2>أدوات إضافية</h2></div>
    <div id="install"></div>`;

  if (current) document.getElementById("cont").onclick = () => showUnit(current, "book");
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
  showInstallButton();
}

// =====================================================
//  صفحة الوحدة مع التبويبات
// =====================================================
const TABS = [
  ["book", "الكتاب", "pages"], ["reading", "قراءة", "book"], ["explain", "شرح", "teach"], ["words", "كلمات", "words"],
  ["video", "فيديو", "video"], ["quiz", "اختبار", "quiz"], ["summary", "ملخص", "notes"]
];

function showUnit(u, tab) {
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
  if (tab === "book")    showBook(u, content);
  if (tab === "reading") showReading(u, content);
  if (tab === "explain") showExplain(u, content);
  if (tab === "words")   showWords(u, content);
  if (tab === "video")   showVideo(u, content);
  if (tab === "quiz")    chooseQuiz(u, content);
  if (tab === "summary") showSummary(u, content);
}

// الشرح: لكل درس بطاقة تُفتح عند الضغط عليها
// u.explain = [ { lesson: رقم الدرس، title: العنوان، html: نص الشرح } ]
function showExplain(u, content) {
  const list = u.explain || [];
  if (!list.length) {
    content.innerHTML = `<div class="card" style="text-align:center">
      <div class="empty-ic">${ic("teach", 34)}</div><p>شرح هذه الوحدة سيُضاف قريباً</p></div>`;
    return;
  }
  content.innerHTML = "";
  list.forEach((part, k) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <button class="lesson-head" style="width:100%;border:none;background:none;padding:0;text-align:right;display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span><b>الدرس ${part.lesson}</b><div class="muted en">${part.title}</div></span>
        <span class="arrow">${ic(k === 0 ? "up" : "down", 22)}</span>
      </button>
      <div class="explain-body" style="margin-top:10px;line-height:1.9;${k === 0 ? "" : "display:none"}">${part.html}</div>`;
    const body = card.querySelector(".explain-body");
    card.querySelector(".lesson-head").onclick = () => {
      const open = body.style.display === "none";
      body.style.display = open ? "" : "none";
      card.querySelector(".arrow").innerHTML = ic(open ? "up" : "down", 22);
    };
    content.appendChild(card);
  });
}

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
    div.className = "card row";
    div.innerHTML = `
      <button class="speak" title="استمع">${ic("volume")}</button>
      <div class="en" style="flex:1"><b>${w.en}</b> ${progress.known[w.en] ? `<span class="known">${ic("check")}</span>` : ""}</div>
      <div class="muted">${w.ar}</div>`;
    div.querySelector(".speak").onclick = e => speak(w.en, e.currentTarget);
    content.appendChild(div);
  });
}

// الفيديو: يقبل رابط يوتيوب أو ملف mp4
function showVideo(u, content) {
  if (!u.video) {
    content.innerHTML = `<div class="card" style="text-align:center">
      <div class="empty-ic">${ic("video", 34)}</div><p>فيديو شرح هذه الوحدة سيُضاف قريباً</p></div>`;
    return;
  }
  const yt = u.video.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
  content.innerHTML = `<div class="card">` + (yt
    ? `<iframe class="video" src="https://www.youtube.com/embed/${yt[1]}" allowfullscreen></iframe>`
    : `<video class="video" src="${u.video}" controls></video>`) + `</div>`;
}

function showSummary(u, content) {
  const items = (u.summary || []).filter(s => !(u.explain && s.startsWith("<div")));
  if (!items.length) { content.innerHTML = `<div class="card center muted">لا يوجد ملخص لهذه الوحدة.</div>`; return; }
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
  stopSpeak();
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
function closeReader() { const el = document.getElementById("reader"); if (el) el.remove(); }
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
      <button class="secondary" data-r="0.45">🐢 ببطء</button></div>`;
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
  content.innerHTML = `<div class="card center muted">جارٍ تحميل الكتاب…</div>`;
  try { bookIndex = bookIndex || (EB.loadBookIndex ? await EB.loadBookIndex() : {}); }
  catch (e) { content.innerHTML = `<div class="card center muted">تعذّر تحميل الكتاب. تأكد من الإنترنت.</div>`; return; }
  const total = bookIndex[u.number] || 0;
  if (!total) { content.innerHTML = `<div class="card center muted">صفحات هذه الوحدة لم تُرفع بعد.</div>`; return; }
  let n = Math.min(bookPos[u.number] || 1, total), zoom = false;
  content.innerHTML = `
    <div class="book-bar">
      <button class="secondary" id="bPrev">${ic("prev")}</button>
      <span class="book-count en"><b id="bN">1</b> / ${total}</span>
      <button class="secondary" id="bNext">${ic("next")}</button>
      <button class="secondary" id="bZoom">${ic("zoom")}</button>
    </div>
    <div class="book-page" id="bBox"><div class="book-loading muted">جارٍ تحميل الصفحة…</div>
      <div class="book-sheet" id="bSheet"><img id="bImg" alt=""><div class="hots" id="bHots"></div></div></div>
    <div class="muted center" style="margin-top:8px">${ic("volume")} اضغط على أي فقرة لتسمعها · اسحب الصفحة للتقليب</div>`;
  const img = content.querySelector("#bImg"), box = content.querySelector("#bBox"), hots = content.querySelector("#bHots");
  async function go(k) {
    n = Math.max(1, Math.min(total, k)); bookPos[u.number] = n;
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
  // في الكتاب العربي: السهم الأيمن = السابقة، والأيسر = التالية
  content.querySelector("#bPrev").onclick = () => go(n - 1);
  content.querySelector("#bNext").onclick = () => go(n + 1);
  content.querySelector("#bZoom").onclick = () => { zoom = !zoom; box.classList.toggle("zoom", zoom); };
  let sx = null, sy = null;
  box.addEventListener("touchstart", e => { if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
  box.addEventListener("touchend", e => {
    if (sx === null || zoom) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? n + 1 : n - 1);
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
  function sheet(ok, answer, onNext) {
    const el = document.createElement("div");
    el.className = "sheet " + (ok ? "good" : "bad");
    el.innerHTML = `<div class="sheet-in"><div class="sheet-t"><span class="sheet-ic">${ic(ok ? "check" : "x")}</span>
      <div><b>${ok ? ["أحسنت!", "ممتاز!", "صح!", "رائع!"][Math.random() * 4 | 0] : "الإجابة الصحيحة:"}</b>
      <div class="en" dir="ltr" style="text-align:right">${ok ? `+${XP.correct} XP` : ""}</div></div></div>
      <button class="primary">متابعة</button></div>`;
    if (!ok) el.querySelector(".en").textContent = answer;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    el.querySelector("button").onclick = () => { el.remove(); onNext(); };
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
        else { b.classList.add("wrong"); mistakes.push(item); sfx("bad"); }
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
    `<button class="secondary" id="reset">مسح التقدّم والبدء من جديد</button>
     <button class="secondary" id="logout">${ic("logout")} تسجيل الخروج</button>`;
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
const EB = window.EB = {
  setPage, bar, pct, showHome,
  setUnits(list) { UNITS = list; },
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
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  },
  resetLocal() {
    progress = { quiz: {}, known: {} };
    localStorage.removeItem(SAVE_KEY);
  }
};
