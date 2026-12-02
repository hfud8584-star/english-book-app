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

// ---------- أدوات صغيرة ----------
// النطق: الضغطة الأولى تشغّل الصوت، والضغطة الثانية على نفس الزر توقفه (⏹)
// النص الطويل يُقسَّم إلى جمل، لأن بعض هواتف أندرويد تقطع الصوت في النصوص الطويلة
let speakingText = "", speakingBtn = null;
function stopSpeak() {
  speechSynthesis.cancel();
  if (speakingBtn) speakingBtn.textContent = "🔊";
  speakingText = ""; speakingBtn = null;
}
function speak(text, btn) {
  const again = speakingText === text && (speechSynthesis.speaking || speechSynthesis.pending);
  stopSpeak();
  if (again) return;                       // ضغطة ثانية = إيقاف
  speakingText = text;
  if (btn) { speakingBtn = btn; btn.textContent = "⏹"; }
  const plain = String(text).replace(/<[^>]+>/g, " ");
  const parts = (plain.match(/[^.!?]+[.!?]*/g) || [plain]).map(p => p.trim()).filter(Boolean);
  parts.forEach((p, i) => {
    const s = new SpeechSynthesisUtterance(p);
    s.lang = "en-US";
    s.rate = 0.9; // أبطأ قليلاً ليفهم الطالب
    if (i === parts.length - 1) s.onend = () => { if (speakingText === text) stopSpeak(); };
    speechSynthesis.speak(s);
  });
}
// يتوقف الصوت إذا خرج الطالب من التطبيق أو أغلق الشاشة
document.addEventListener("visibilitychange", () => { if (document.hidden) stopSpeak(); });
// النسبة المئوية تُكتب من اليسار حتى تظهر 50% وليس %50
function pct(n) { return `<bdi dir="ltr">${n}%</bdi>`; }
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
  app.innerHTML = `
    <div class="card hero">
      <h2>أهلاً بك 👋</h2>
      <div class="muted">إنجازك في الكتاب</div>
      <div class="en" style="font:800 34px/1.1 Inter,sans-serif;margin-top:6px;text-align:right">${pct(p)}</div>
      ${bar(p)}
    </div>
    <div id="install"></div>
    <h2>الوحدات</h2>`;

  UNITS.forEach(u => {
    const btn = document.createElement("button");
    btn.className = "card unit" + (u.locked ? " locked" : "");
    btn.innerHTML = `
      <span class="num">${u.number}</span>
      <span class="info">
        <b>Unit ${u.number}</b> ${u.demo ? '<span class="badge">تجريبي</span>' : ""}
        <div class="muted en">${u.name}</div>
        ${u.locked ? '<div class="muted">🔒 قريباً</div>' : bar(unitPercent(u))}
      </span>`;
    if (!u.locked) btn.onclick = () => showUnit(u, "reading");
    app.appendChild(btn);
  });
  showInstallButton();
}

// =====================================================
//  صفحة الوحدة مع التبويبات
// =====================================================
const TABS = [
  ["reading", "📖 قراءة"], ["explain", "🧑‍🏫 شرح"], ["words", "🔤 كلمات"],
  ["video", "🎬 فيديو"], ["quiz", "✅ اختبار"], ["summary", "📝 ملخص"]
];

function showUnit(u, tab) {
  setPage("Unit " + u.number, "home", showHome);
  app.innerHTML = '<div class="tabs">' + TABS.map(([id, label]) =>
    `<button class="${id === tab ? "active" : ""}" data-tab="${id}">${label}</button>`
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
      <div style="font-size:40px">🧑‍🏫</div><p>شرح هذه الوحدة سيُضاف قريباً</p></div>`;
    return;
  }
  content.innerHTML = "";
  list.forEach((part, k) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <button class="lesson-head" style="width:100%;border:none;background:none;padding:0;text-align:right;display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span><b>الدرس ${part.lesson}</b><div class="muted en">${part.title}</div></span>
        <span class="arrow" style="font-size:20px">${k === 0 ? "▲" : "▼"}</span>
      </button>
      <div class="explain-body" style="margin-top:10px;line-height:1.9;${k === 0 ? "" : "display:none"}">${part.html}</div>`;
    const body = card.querySelector(".explain-body");
    card.querySelector(".lesson-head").onclick = () => {
      const open = body.style.display === "none";
      body.style.display = open ? "" : "none";
      card.querySelector(".arrow").textContent = open ? "▲" : "▼";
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
  all.textContent = `📋 اختبار الوحدة كاملة (${u.quiz.length} سؤالاً)`;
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
      div.innerHTML = `<p class="en">${text}</p><button class="speak" title="استمع">🔊</button>`;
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
      <button class="speak" title="استمع">🔊</button>
      <div class="en" style="flex:1"><b>${w.en}</b> ${progress.known[w.en] ? "✅" : ""}</div>
      <div class="muted">${w.ar}</div>`;
    div.querySelector(".speak").onclick = e => speak(w.en, e.currentTarget);
    content.appendChild(div);
  });
}

// الفيديو: يقبل رابط يوتيوب أو ملف mp4
function showVideo(u, content) {
  if (!u.video) {
    content.innerHTML = `<div class="card" style="text-align:center">
      <div style="font-size:40px">🎬</div><p>فيديو شرح هذه الوحدة سيُضاف قريباً</p></div>`;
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
      b.textContent = opt;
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
    const msg = percent === 100 ? "ممتاز! 🌟" : percent >= 50 ? "أحسنت، استمر 👍" : "راجع الدرس وحاول مرة أخرى 💪";
    content.innerHTML = `<div class="card" style="text-align:center">
      <div class="score">${score} / ${questions.length}</div><p>${msg}</p></div>` +
      (mistakes.length ? `<h2>الأسئلة التي أخطأت فيها</h2>` + mistakes.map(m =>
        `<div class="card en"><div>${m.q}</div><b style="color:var(--good)">✔ ${m.options[m.answer]}</b></div>`
      ).join("") : "") +
      `<button class="primary">أعد الاختبار</button>` +
      `<button class="secondary">⬅ اختبار آخر</button>`;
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
      app.innerHTML = `<div class="card" style="text-align:center"><div class="score">🎉</div>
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
      <button class="secondary" id="say">🔊 استمع</button>
      <div class="two">
        <button class="secondary" id="no">لا أعرفها ❌</button>
        <button class="primary" id="yes">أعرفها ✅</button>
      </div>`;
    app.querySelector(".flash").onclick = () => { flipped = !flipped; draw(); };
    app.querySelector("#say").onclick = () => speak(w.en);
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
  app.innerHTML = `<div class="card hero"><h2>إنجازك الكلي: ${pct(totalPercent())}</h2>${bar(totalPercent())}</div>` +
    openUnits().map(u => {
      const known = u.words.filter(w => progress.known[w.en]).length;
      const quiz = progress.quiz[u.number];
      return `<div class="card">
        <b>Unit ${u.number}</b> <span class="muted en">· ${u.name}</span>
        <div class="muted">أعلى درجة في الاختبار: ${quiz === undefined ? "لم يُحل بعد" : pct(quiz)}</div>
        <div class="muted">الكلمات المحفوظة: ${known} من ${u.words.length}</div>
        ${bar(unitPercent(u))}</div>`;
    }).join("") +
    `<button class="secondary" id="reset">مسح التقدّم والبدء من جديد</button>
     <button class="secondary" id="logout">🚪 تسجيل الخروج</button>`;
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
  box.innerHTML = `<button class="primary">📲 ثبّت التطبيق على هاتفك</button><br><br>`;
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
