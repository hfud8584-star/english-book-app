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
  trash:  '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M9 7V4h6v3"/>'
};
function ic(name, size) {
  const st = size ? ` style="width:${size}px;height:${size}px"` : "";
  return `<svg class="ic"${st} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name] || ""}</svg>`;
}
window.ic = ic;

// ---------- أدوات صغيرة ----------
// النطق: الضغطة الأولى تشغّل الصوت، والضغطة الثانية على نفس الزر توقفه
// النص الطويل يُقسَّم إلى جمل، لأن بعض هواتف أندرويد تقطع الصوت في النصوص الطويلة
let speakingText = "", speakingBtn = null, speakTimer = null, sawSpeaking = false;
function setBtn(btn, playing) {
  if (!btn) return;
  const label = btn.dataset.label;
  btn.innerHTML = ic(playing ? "stop" : "volume") + (label ? " " + (playing ? "إيقاف" : label) : "");
  btn.classList.toggle("playing", playing);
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
    const s = new SpeechSynthesisUtterance(p);
    s.lang = "en-US";
    s.rate = 0.9; // أبطأ قليلاً ليفهم الطالب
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
  const open = openUnits();
  const allWords = open.reduce((n, u) => n + u.words.length, 0);
  const known = open.reduce((n, u) => n + u.words.filter(w => progress.known[w.en]).length, 0);
  const scores = Object.values(progress.quiz);
  const best = scores.length ? Math.max(...scores) : 0;
  app.innerHTML = `
    <div class="card hero hero-row">
      <div style="flex:1;min-width:0">
        <div class="eyebrow">${new Date().getHours() < 12 ? "صباح الخير" : "مساء الخير"}</div>
        <h2>أهلاً${EB.firstName ? "، " + EB.firstName : " بك"}</h2>
        <div class="muted">${p ? "استمر، أنت تتقدّم بشكل جيد." : "ابدأ بأول وحدة وتابع تقدّمك هنا."}</div>
      </div>
      ${ring(p)}
    </div>
    <div class="stats">
      <div class="stat"><b class="en">${open.length}</b><span>وحدات مفتوحة</span></div>
      <div class="stat"><b class="en">${known}<small>/${allWords}</small></b><span>كلمات محفوظة</span></div>
      <div class="stat"><b class="en">${best}<small>%</small></b><span>أفضل اختبار</span></div>
    </div>
    <div id="install"></div>
    <div class="sect-h"><h2>الوحدات</h2><span class="muted">${UNITS.length} وحدات</span></div>`;

  UNITS.forEach(u => {
    const btn = document.createElement("button");
    btn.className = "card unit" + (u.locked ? " locked" : "");
    btn.innerHTML = `
      <span class="num">${u.number}</span>
      <span class="info">
        <span class="title-row"><b>Unit ${u.number}</b> ${u.demo ? '<span class="badge">تجريبي</span>' : ""}
          ${u.locked ? `<span class="pill">${ic("lock")} قريباً</span>` : `<span class="pct en">${unitPercent(u)}%</span>`}</span>
        <div class="muted en">${u.name}</div>
        ${u.locked ? "" : bar(unitPercent(u))}
      </span>${u.locked ? "" : CHEV}`;
    if (!u.locked) btn.onclick = () => showUnit(u, "reading");
    app.appendChild(btn);
  });
  showInstallButton();
}

// =====================================================
//  صفحة الوحدة مع التبويبات
// =====================================================
const TABS = [
  ["reading", "قراءة", "book"], ["explain", "شرح", "teach"], ["words", "كلمات", "words"],
  ["video", "فيديو", "video"], ["quiz", "اختبار", "quiz"], ["summary", "ملخص", "notes"]
];

function showUnit(u, tab) {
  setPage("Unit " + u.number, "home", showHome);
  app.innerHTML = `<div class="card unit-banner">
      <div style="flex:1;min-width:0"><div class="eyebrow en">UNIT ${u.number}</div>
      <h2 class="en">${u.name}</h2>
      <div class="muted">${u.words.length} كلمة · ${u.quiz.length} سؤال</div></div>
      ${ring(unitPercent(u), 62, 6)}</div>` + '<div class="tabs">' + TABS.map(([id, label, icon]) =>
    `<button class="${id === tab ? "active" : ""}" data-tab="${id}">${ic(icon)}${label}</button>`
  ).join("") + '</div><div id="content"></div>';
  app.querySelectorAll(".tabs button").forEach(b =>
    b.onclick = () => showUnit(u, b.dataset.tab));

  const content = document.getElementById("content");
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
  content.innerHTML = `<div class="card en"><h2>Summary</h2>
    <ul>${u.summary.filter(s => !(u.explain && s.startsWith("<div"))).map(s => `<li style="margin-bottom:10px;line-height:1.6">${s}</li>`).join("")}</ul></div>`;
}

// =====================================================
//  الاختبار
// =====================================================
// lesson = رقم الدرس لاختبار درس واحد، أو فارغ لاختبار الوحدة كاملة
function startQuiz(u, content, lesson) {
  const questions = lesson ? u.quiz.filter(q => q.lesson === lesson) : u.quiz;
  let i = 0, score = 0;
  const mistakes = [];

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
        if (k === item.answer) score++;
        else { b.classList.add("wrong"); mistakes.push(item); }
        setTimeout(() => { i++; next(); }, 900);
      };
      card.appendChild(b);
    });
  }

  function finish() {
    const percent = Math.round(score / questions.length * 100);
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
      <div class="muted">أجبت على <bdi>${score}</bdi> من <bdi>${questions.length}</bdi> أسئلة بشكل صحيح</div></div>` +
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
    if (known) progress.known[w.en] = true; else delete progress.known[w.en];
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
      <div class="sect-h"><h2>حسب الوحدة</h2></div>` +
    openUnits().map(u => {
      const known = u.words.filter(w => progress.known[w.en]).length;
      const quiz = progress.quiz[u.number];
      return `<div class="card">
        <div class="title-row"><b>Unit ${u.number} <span class="muted en">· ${u.name}</span></b><span class="pct en">${unitPercent(u)}%</span></div>
        ${bar(unitPercent(u))}
        <div class="mini-stats">
          <div><span>${ic("quiz")}</span>أعلى درجة: <b>${quiz === undefined ? "—" : pct(quiz)}</b></div>
          <div><span>${ic("words")}</span>الكلمات: <b><bdi>${known}/${u.words.length}</bdi></b></div>
        </div></div>`;
    }).join("") +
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
