// =====================================================
//  classroom.js — أدوات الصف للأستاذ
//  وضع العرض + السبورة السحرية، عجلة الحظ، لوحة المفاجآت،
//  مولّد الامتحانات (نموذج لكل شعبة ويّا الحل)، وفيديو لكل سكشن أدب
// =====================================================
// D = { setDoc, getDoc, doc, db, sectionStudents, SECTIONS }
let D, app;
const VID_DOC = () => D.doc(D.db, "lessons", "classroom-videos");
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const strip = h => { const d = document.createElement("div"); d.innerHTML = h; return d.textContent; };
const ytId = u => (String(u || "").match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];

function css() {
  if (document.getElementById("clsCss")) return;
  const s = document.createElement("style"); s.id = "clsCss";
  s.textContent = `
  .cls-ov{position:fixed;inset:0;z-index:999;background:#0f0e0c;color:#f4efe4;display:flex;flex-direction:column}
  .cls-bar{display:flex;gap:6px;align-items:center;padding:8px 10px;background:#1b1916;border-bottom:1px solid #3a3326;flex-wrap:wrap}
  .cls-bar b{flex:1;color:#e3c26a;font-size:15px;min-width:120px}
  .cls-bar button{background:#2a261f;color:#f4efe4;border:1px solid #4a4130;border-radius:10px;padding:7px 11px;font:inherit;font-size:13px}
  .cls-bar button.on{background:#c9a24a;color:#111;border-color:#c9a24a}
  .cls-body{flex:1;overflow:auto;padding:22px 5vw 60px;direction:ltr;text-align:left;line-height:1.75}
  .cls-body h3{color:#e3c26a;margin:18px 0 8px}
  .cls-body p{margin:0 0 16px}
  .mw{cursor:pointer;border-radius:4px;padding:0 1px}
  .magic .mw:hover{background:#3a3326}
  .mw.hid{color:transparent;border-bottom:3px solid #c9a24a;background:#26221b}
  .cls-vid{width:100%;aspect-ratio:16/9;border:0;border-radius:12px;margin-bottom:16px}
  .cls-pick{display:grid;gap:8px}
  .wheel-wrap{position:relative;max-width:420px;margin:0 auto}
  .wheel-wrap canvas{width:100%;height:auto;display:block}
  .wheel-ptr{position:absolute;top:-4px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:16px solid transparent;border-right:16px solid transparent;border-top:30px solid #c0392b;filter:drop-shadow(0 2px 2px #0006)}
  .win-name{font-size:26px;font-weight:700;text-align:center;color:var(--accent);margin:12px 0;min-height:36px}
  .sb-teams{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap}
  .sb-team{flex:1;min-width:70px;text-align:center;border-radius:12px;padding:8px;background:var(--card);border:2px solid transparent;box-shadow:var(--shadow)}
  .sb-team.turn{border-color:var(--accent)}
  .sb-team b{display:block;font-size:22px}
  .sb-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .sb-tile{aspect-ratio:1;border-radius:14px;border:0;font:inherit;font-size:20px;font-weight:700;background:linear-gradient(135deg,#1b1916,#3a3326);color:#e3c26a;box-shadow:var(--shadow)}
  .sb-tile:disabled{opacity:.25}
  .sb-q{font-size:20px;direction:ltr;text-align:left;margin:10px 0;line-height:1.6}
  .sb-ans{direction:ltr;text-align:left;background:#e9f6ec;color:#1d6b33;padding:10px;border-radius:10px;margin:8px 0;font-weight:700}
  .eg-secs{display:flex;gap:6px;flex-wrap:wrap}
  .eg-secs label{display:flex;align-items:center;gap:4px;background:var(--card);border-radius:10px;padding:6px 10px;box-shadow:var(--shadow)}
  `;
  document.head.appendChild(s);
}

// ---------- الشاشة الرئيسية للأدوات ----------
export function showClassroom(deps) {
  D = deps; app = document.getElementById("app"); css();
  EB.setPage("أدوات الصف", "teacher", () => EB.showTeacher());
  app.innerHTML = `
    <div class="card hero" style="padding:14px 16px"><div class="eyebrow">للأستاذ فقط</div>
      <h2 style="font-size:17px">أدوات الصف</h2><div class="muted">اعرض على الشاشة، واختار الطلاب، وسوّي مسابقات وامتحانات.</div></div>
    <div class="ttiles">
      <button id="cShow">${ic("pages", 24)}<b>وضع العرض</b></button>
      <button id="cWheel">${ic("dice", 24)}<b>عجلة الحظ</b></button>
      <button id="cBoard">${ic("trophy", 24)}<b>لوحة المفاجآت</b></button>
      <button id="cExam">${ic("exam", 24)}<b>مولّد الامتحانات</b></button>
    </div>
    <p class="muted">💡 <b>السبورة السحرية</b> داخل وضع العرض: تضغط على أي كلمة فتنخفي. و<b>فيديو السكشن</b> تضيفه من وضع العرض لكل سكشن أدب، ويظهر للطلاب داخل الدرس.</p>`;
  app.querySelector("#cShow").onclick = showPresent;
  app.querySelector("#cWheel").onclick = showWheel;
  app.querySelector("#cBoard").onclick = showBoard;
  app.querySelector("#cExam").onclick = showExamGen;
}
const back = () => EB.setPage("أدوات الصف", "teacher", () => showClassroom(D));
const unitPicker = (id, multi) => `<select class="field" id="${id}" ${multi ? "multiple size=5" : ""}>
  ${multi ? "" : `<option value="">— اختر الوحدة —</option>`}
  ${EB.getUnits().map(u => `<option value="${u.number}">Unit ${u.number}${u.name ? " · " + esc(u.name) : ""}</option>`).join("")}</select>`;

// ---------- ١) وضع العرض + السبورة السحرية + فيديو السكشن ----------
async function showPresent() {
  EB.setPage("وضع العرض", "teacher", () => showClassroom(D));
  app.innerHTML = `<div class="card">${unitPicker("pU")}</div><div id="pList"></div>`;
  app.querySelector("#pU").onchange = async e => {
    const n = +e.target.value, box = app.querySelector("#pList");
    if (!n) { box.innerHTML = ""; return; }
    box.innerHTML = stateCard("loading", "جارٍ التحميل…");
    const u = EB.getUnits().find(x => x.number === n);
    const A = await EB.loadActivity(n);
    let vids = {};
    try { const d = await D.getDoc(VID_DOC()); if (d.exists()) vids = d.data().map || {}; } catch (er) {}
    const items = [];
    (u.reading || []).forEach(part => {
      if (typeof part === "string") part = { title: u.name, text: [part] };
      items.push({ kind: "كتاب الطالب", title: part.title + (part.lesson ? ` · Lesson ${part.lesson}` : ""), paras: part.text.map(strip) });
    });
    ((A && A.lessons) || []).forEach((L, li) => {
      if (!L.lit) return;
      const paras = [];
      L.ex.filter(x => x.type === "read").forEach(x => (x.paras || []).forEach(p => paras.push(p.replace(/\*/g, ""))));
      if (paras.length) items.push({ kind: "أدب", title: L.title, paras, vkey: n + "-" + li });
    });
    if (!items.length) { box.innerHTML = stateCard("empty", "ماكو نصوص لهذه الوحدة.", "pages"); return; }
    box.innerHTML = "";
    items.forEach(it => {
      const c = document.createElement("div"); c.className = "card";
      c.innerHTML = `<div class="title-row"><b class="en">${esc(it.title)}</b><span class="pill ${it.kind === "أدب" ? "gold" : ""}">${it.kind}</span></div>
        <div class="small-btns"><button class="ok" data-a="show">${ic("play")} اعرض</button>
        ${it.vkey ? `<button class="grey" data-a="vid">${ic("video")} ${vids[it.vkey] ? "تغيير الفيديو" : "إضافة فيديو"}</button>` : ""}</div>`;
      c.querySelector('[data-a="show"]').onclick = () => present(it, vids[it.vkey]);
      const vb = c.querySelector('[data-a="vid"]');
      if (vb) vb.onclick = async () => {
        const url = prompt("الصق رابط يوتيوب لفيديو هذا السكشن (اتركه فارغ حتى تمسحه):", vids[it.vkey] || "");
        if (url === null) return;
        if (url.trim() && !ytId(url)) { alert("الرابط مو رابط يوتيوب صحيح."); return; }
        if (url.trim()) vids[it.vkey] = url.trim(); else delete vids[it.vkey];
        try { await D.setDoc(VID_DOC(), { map: vids }); EB.litVideos = vids; vb.innerHTML = `${ic("video")} ${vids[it.vkey] ? "تغيير الفيديو" : "إضافة فيديو"}`; alert("انحفظ ✅ يظهر للطلاب داخل درس الأدب."); }
        catch (er) { alert("تعذّر الحفظ: " + er.code); }
      };
      box.appendChild(c);
    });
  };
}
function present(it, video) {
  let size = 30, magic = false;
  const ov = document.createElement("div"); ov.className = "cls-ov";
  ov.innerHTML = `<div class="cls-bar"><b class="en">${esc(it.title)}</b>
    <button data-a="minus">A−</button><button data-a="plus">A+</button>
    <button data-a="magic">🪄 السبورة السحرية</button><button data-a="rand">إخفاء عشوائي</button><button data-a="all">إظهار الكل</button>
    ${video ? `<button data-a="vid">🎬 الفيديو</button>` : ""}
    <button data-a="full">⛶</button><button data-a="close">✕</button></div>
    <div class="cls-body"></div>`;
  const body = ov.querySelector(".cls-body");
  let vidOn = false;
  const render = () => {
    body.style.fontSize = size + "px";
    body.innerHTML = (vidOn && video ? `<iframe class="cls-vid" src="https://www.youtube.com/embed/${ytId(video)}" allowfullscreen></iframe>` : "") +
      it.paras.map(p => p.startsWith("## ") ? `<h3>${esc(p.slice(3))}</h3>`
        : `<p>${p.split(/\s+/).map(w => `<span class="mw">${esc(w)}</span>`).join(" ")}</p>`).join("");
  };
  render();
  body.onclick = e => { const w = e.target.closest(".mw"); if (w && magic) w.classList.toggle("hid"); };
  const act = {
    minus: () => { size = Math.max(16, size - 4); body.style.fontSize = size + "px"; },
    plus: () => { size = Math.min(72, size + 4); body.style.fontSize = size + "px"; },
    magic: b => { magic = !magic; b.classList.toggle("on", magic); body.classList.toggle("magic", magic); },
    rand: () => { body.querySelectorAll(".mw").forEach((w, i) => { if (w.textContent.replace(/\W/g, "").length > 3 && Math.random() < .2) w.classList.add("hid"); }); },
    all: () => body.querySelectorAll(".mw.hid").forEach(w => w.classList.remove("hid")),
    vid: b => { vidOn = !vidOn; b.classList.toggle("on", vidOn); render(); },
    full: () => { try { document.fullscreenElement ? document.exitFullscreen() : ov.requestFullscreen(); } catch (e) {} },
    close: () => { try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} ov.remove(); document.removeEventListener("keydown", key); }
  };
  ov.querySelectorAll("[data-a]").forEach(b => b.onclick = () => act[b.dataset.a](b));
  const key = e => { if (e.key === "Escape") act.close(); if (e.key === "+") act.plus(); if (e.key === "-") act.minus(); };
  document.addEventListener("keydown", key);
  document.body.appendChild(ov);
}

// ---------- ٢) عجلة الحظ ----------
async function showWheel() {
  EB.setPage("عجلة الحظ", "teacher", () => showClassroom(D));
  app.innerHTML = `<div class="card"><select class="field" id="wSec"><option value="">— اختر الشعبة —</option>
    ${D.SECTIONS.map(s => `<option value="${s}">شعبة ${s}</option>`).join("")}</select>
    <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="wRm" checked> شيل الطالب بعد ما ينختار</label></div>
    <div id="wBox"></div>`;
  app.querySelector("#wSec").onchange = async e => {
    const box = app.querySelector("#wBox");
    if (!e.target.value) { box.innerHTML = ""; return; }
    box.innerHTML = stateCard("loading", "جارٍ التحميل…");
    let st;
    try { st = await D.sectionStudents(e.target.value); } catch (er) { box.innerHTML = `<div class="error">تعذّر التحميل: ${esc(er.code)}</div>`; return; }
    if (!st.length) { box.innerHTML = stateCard("empty", "ماكو طلاب مقبولين بهالشعبة.", "list"); return; }
    let names = st.map(s => s.name.split(/\s+/).slice(0, 2).join(" ")), rot = 0, spinning = false;
    box.innerHTML = `<div class="card"><div class="wheel-wrap"><div class="wheel-ptr"></div><canvas width="800" height="800"></canvas></div>
      <div class="win-name" id="wWin"></div>
      <button class="primary" id="wSpin">${ic("dice")} لفّ العجلة</button>
      <div class="muted" id="wLeft" style="text-align:center"></div>
      <button class="secondary" id="wReset">رجّع كل الأسماء</button></div>`;
    const cv = box.querySelector("canvas"), g = cv.getContext("2d");
    const COLORS = ["#c9a24a", "#1b1916", "#8a6414", "#3a3326", "#e3c26a", "#2a261f"];
    const draw = () => {
      const n = names.length, R = 390, a = 2 * Math.PI / n;
      g.clearRect(0, 0, 800, 800);
      g.save(); g.translate(400, 400); g.rotate(rot);
      names.forEach((nm, i) => {
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, i * a, (i + 1) * a); g.closePath();
        g.fillStyle = COLORS[i % COLORS.length]; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke();
        g.save(); g.rotate(i * a + a / 2); g.textAlign = "right"; g.direction = "rtl";
        g.fillStyle = [0, 4].includes(i % COLORS.length) ? "#111" : "#fff";
        g.font = `bold ${Math.max(16, Math.min(34, 520 / n))}px sans-serif`;
        g.fillText(nm, R - 18, 10); g.restore();
      });
      g.restore();
      g.beginPath(); g.arc(400, 400, 40, 0, 2 * Math.PI); g.fillStyle = "#fff"; g.fill();
      box.querySelector("#wLeft").textContent = `باقي ${names.length} طالب`;
    };
    draw();
    box.querySelector("#wReset").onclick = () => { names = st.map(s => s.name.split(/\s+/).slice(0, 2).join(" ")); box.querySelector("#wWin").textContent = ""; draw(); };
    box.querySelector("#wSpin").onclick = () => {
      if (spinning || !names.length) return;
      spinning = true; box.querySelector("#wWin").textContent = "…";
      const start = rot, target = rot + 2 * Math.PI * (5 + Math.random() * 3), t0 = performance.now(), dur = 4500;
      const step = t => {
        const p = Math.min(1, (t - t0) / dur);
        rot = start + (target - start) * (1 - Math.pow(1 - p, 3)); draw();
        if (p < 1) return requestAnimationFrame(step);
        const a = 2 * Math.PI / names.length;
        // المؤشر فوق (زاوية -90°)
        const ang = ((-Math.PI / 2 - rot) % (2 * Math.PI) + 4 * Math.PI) % (2 * Math.PI);
        const i = Math.floor(ang / a) % names.length;
        box.querySelector("#wWin").textContent = "🎉 " + names[i];
        try { sfx("win"); confetti(); } catch (e) {}
        if (app.querySelector("#wRm").checked) setTimeout(() => { names.splice(i, 1); draw(); }, 1500);
        spinning = false;
      };
      requestAnimationFrame(step);
    };
  };
}

// ---------- أسئلة من بنك الوزاري ----------
async function bankOf(nums) {
  const out = [];
  for (const n of nums) {
    const A = await EB.loadActivity(n);
    ((A && A.wizari) || []).forEach(t => t.items.forEach(it => out.push({ ...it, topic: t.topic, unit: n })));
  }
  return out;
}
const ansOf = it => it.k === "c" ? it.o[it.a] : ((it.a && it.a[0]) || (it.p || []).join(" … "));

// ---------- ٣) لوحة المفاجآت ----------
function showBoard() {
  EB.setPage("لوحة المفاجآت", "teacher", () => showClassroom(D));
  app.innerHTML = `<div class="card">${unitPicker("bU")}
    <label>عدد الفرق</label><select class="field" id="bT">${[2, 3, 4].map(n => `<option>${n}</option>`).join("")}</select>
    <button class="primary" id="bGo">${ic("play")} ابدأ المسابقة</button></div><div id="bBox"></div>`;
  app.querySelector("#bGo").onclick = async () => {
    const n = +app.querySelector("#bU").value, T = +app.querySelector("#bT").value, box = app.querySelector("#bBox");
    if (!n) { alert("اختر الوحدة."); return; }
    box.innerHTML = stateCard("loading", "جارٍ تجهيز الأسئلة…");
    const bank = shuffle(await bankOf([n]));
    if (bank.length < 8) { box.innerHTML = stateCard("empty", "أسئلة الوزاري لهالوحدة ما تكفي.", "exam"); return; }
    const qs = bank.slice(0, 16);
    const tiles = shuffle(qs.map((q, i) => ({ q, pts: [10, 20, 30][i % 3], sp: i === 0 ? "x2" : i === 1 ? "gift" : i === 2 ? "bomb" : null })));
    const teams = Array.from({ length: T }, (_, i) => ({ name: "فريق " + (i + 1), pts: 0 }));
    let turn = 0;
    const draw = () => {
      box.innerHTML = `<div class="sb-teams">${teams.map((t, i) => `<div class="sb-team ${i === turn ? "turn" : ""}">${esc(t.name)}<b>${t.pts}</b></div>`).join("")}</div>
        <div class="sb-grid">${tiles.map((t, i) => `<button class="sb-tile" data-i="${i}" ${t.done ? "disabled" : ""}>${t.done ? "✓" : i + 1}</button>`).join("")}</div>`;
      box.querySelectorAll(".sb-tile").forEach(b => b.onclick = () => open(+b.dataset.i));
      if (tiles.every(t => t.done)) {
        const best = Math.max(...teams.map(t => t.pts));
        box.insertAdjacentHTML("afterbegin", `<div class="card" style="text-align:center"><h2>🏆 الفائز: ${teams.filter(t => t.pts === best).map(t => esc(t.name)).join(" و ")}</h2></div>`);
        try { sfx("win"); confetti(); } catch (e) {}
      }
    };
    const open = i => {
      const t = tiles[i], team = teams[turn];
      const nextTurn = () => { t.done = true; turn = (turn + 1) % T; draw(); };
      if (t.sp === "gift") { team.pts += 20; alert(`🎁 مفاجأة! ${team.name} ربح 20 نقطة هدية`); return nextTurn(); }
      if (t.sp === "bomb") { team.pts = Math.max(0, team.pts - 10); alert(`💣 قنبلة! ${team.name} خسر 10 نقاط`); return nextTurn(); }
      const pts = t.pts * (t.sp === "x2" ? 2 : 1);
      box.innerHTML = `<div class="card"><div class="title-row"><b>${esc(team.name)}</b><span class="pill gold">${pts} نقطة${t.sp === "x2" ? " ⭐ دبل" : ""}</span></div>
        <div class="muted en">${esc(t.q.topic)}</div><div class="sb-q"></div>
        ${t.q.k === "c" ? `<div class="sb-q" style="font-size:17px">${t.q.o.map((o, j) => `${"abcd"[j]}) ${esc(o)}`).join("<br>")}</div>` : ""}
        <button class="secondary" id="sbA">اعرض الجواب</button><div id="sbR"></div></div>`;
      box.querySelector(".sb-q").textContent = t.q.t;
      box.querySelector("#sbA").onclick = e => {
        e.currentTarget.remove();
        box.querySelector("#sbR").innerHTML = `<div class="sb-ans"></div><div class="row2"><button class="primary" id="ok">✅ صح</button><button class="secondary" id="no">❌ غلط</button></div>`;
        box.querySelector(".sb-ans").textContent = ansOf(t.q);
        box.querySelector("#ok").onclick = () => { team.pts += pts; try { sfx("good"); } catch (er) {} nextTurn(); };
        box.querySelector("#no").onclick = () => { try { sfx("bad"); } catch (er) {} nextTurn(); };
      };
    };
    draw();
  };
}

// ---------- ٤) مولّد الامتحانات ----------
function showExamGen() {
  EB.setPage("مولّد الامتحانات", "teacher", () => showClassroom(D));
  app.innerHTML = `<div class="card">
    <label>الوحدات (تكدر تختار أكثر من وحدة)</label>${unitPicker("eU", true)}
    <label>الشعب (نموذج مختلف لكل شعبة)</label>
    <div class="eg-secs">${D.SECTIONS.map(s => `<label><input type="checkbox" value="${s}" checked> ${s}</label>`).join("")}</div>
    <label>عدد الأسئلة لكل موضوع</label><select class="field" id="eN">${[3, 4, 5, 6].map(n => `<option ${n === 5 ? "selected" : ""}>${n}</option>`).join("")}</select>
    <label>عنوان الامتحان</label><input class="field en" id="eT" dir="ltr" value="Monthly Exam">
    <button class="primary" id="eGo">${ic("exam")} سوّي الامتحان PDF</button><p id="eMsg"></p></div>`;
  app.querySelector("#eGo").onclick = async e => {
    const nums = [...app.querySelector("#eU").selectedOptions].map(o => +o.value);
    const secs = [...app.querySelectorAll(".eg-secs input:checked")].map(x => x.value);
    const per = +app.querySelector("#eN").value, title = app.querySelector("#eT").value.trim() || "Exam";
    const msg = app.querySelector("#eMsg"), say = t => msg.textContent = t;
    if (!nums.length || !secs.length) { alert("اختر وحدة وشعبة على الأقل."); return; }
    const btn = e.currentTarget; btn.disabled = true; say("⏳ جارٍ سحب الأسئلة…");
    try {
      const bank = await bankOf(nums);
      if (!bank.length) { say("ماكو أسئلة وزارية لهالوحدات."); return; }
      const topics = [...new Set(bank.map(b => b.unit + "|" + b.topic))];
      const used = new Set();
      const models = secs.map(sec => {
        const parts = topics.map(tp => {
          const pool = bank.filter(b => b.unit + "|" + b.topic === tp);
          // نفضّل أسئلة ما انطلعت بنموذج شعبة ثانية
          const fresh = shuffle(pool.filter(b => !used.has(b))), old = shuffle(pool.filter(b => used.has(b)));
          const pick = [...fresh, ...old].slice(0, per); pick.forEach(b => used.add(b));
          return { topic: tp.split("|")[1], unit: tp.split("|")[0], items: pick };
        });
        return { sec, parts };
      });
      await examPdf(models, title, nums, say);
      say("✅ تم. كل شعبة بنموذج، والحل بآخر كل نموذج.");
    } catch (er) { say("تعذّر: " + (er.message || er)); }
    finally { btn.disabled = false; }
  };
}
async function examPdf(models, title, nums, say) {
  say("⏳ تجهيز الـ PDF…");
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
  const pdf = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
  const W = 210, H = 297, M = 10;
  const head = sec => `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #c9a24a;padding-bottom:8px;margin-bottom:10px">
      <div style="font-size:13px;line-height:1.5">Ministry of Education<br>Karbala Education Directorate<br>Al-Mubahala Preparatory School</div>
      <div style="text-align:center"><div style="background:#14284b;color:#fff;padding:8px 16px;border-radius:8px;font-weight:700;font-size:18px">${esc(title)}</div>
        <div style="margin-top:4px;font-weight:700">6th Preparatory · Section ${esc(sec)}</div></div>
      <div style="font-size:13px;line-height:1.5;text-align:right">Units: ${nums.join(", ")}<br>Teacher: Ahmed Al Ali<br>Date: ____/____/______</div></div>
    <div style="margin-bottom:10px">Name: ______________________________ &nbsp; Section: ${esc(sec)}</div>`;
  const qHtml = (it, k) => it.k === "c"
    ? `<div style="margin:4px 0">${k}. ${esc(it.t)}<div style="padding-left:18px">${it.o.map((o, j) => `${"abcd"[j]}) ${esc(o)}`).join(" &nbsp;&nbsp; ")}</div></div>`
    : `<div style="margin:4px 0">${k}. ${esc(it.t)}</div>`;
  const page = async (html, first) => {
    const box = document.createElement("div");
    box.dir = "ltr";
    box.style.cssText = "position:fixed;left:-10000px;top:0;width:794px;background:#fff;color:#1d2433;padding:28px;font:15px/1.5 Arial,sans-serif";
    box.innerHTML = html; document.body.appendChild(box);
    try {
      const c = await html2canvas(box, { scale: 2, backgroundColor: "#ffffff" });
      const pageH = Math.floor(c.width * (H - 2 * M) / (W - 2 * M));
      for (let y = 0, f = first; y < c.height; y += pageH, f = false) {
        const piece = document.createElement("canvas");
        piece.width = c.width; piece.height = Math.min(pageH, c.height - y);
        piece.getContext("2d").drawImage(c, 0, -y);
        if (!f) pdf.addPage();
        pdf.addImage(piece.toDataURL("image/jpeg", 0.9), "JPEG", M, M, W - 2 * M, piece.height * (W - 2 * M) / piece.width);
      }
    } finally { box.remove(); }
  };
  let first = true;
  for (const m of models) {
    let q = 0;
    const body = m.parts.filter(p => p.items.length).map(p => {
      q++;
      return `<div style="background:#14284b;color:#fff;padding:5px 10px;border-radius:5px;margin:12px 0 6px;font-weight:700">Q${q}/ ${esc(p.topic)}</div>` +
        p.items.map((it, k) => qHtml(it, k + 1)).join("");
    }).join("");
    await page(head(m.sec) + body + `<div style="text-align:center;margin-top:18px;font-weight:700">Good luck!</div>`, first); first = false;
    q = 0;
    const key = m.parts.filter(p => p.items.length).map(p => {
      q++;
      return `<div style="font-weight:700;margin-top:8px">Q${q}/ ${esc(p.topic)}</div>` + p.items.map((it, k) => `<div>${k + 1}. ${esc(ansOf(it))}</div>`).join("");
    }).join("");
    await page(`<div style="background:#c9a24a;color:#111;padding:8px 12px;border-radius:8px;font-weight:700;font-size:17px">Answer Key · Section ${esc(m.sec)}</div>` + key, false);
  }
  await saveFile(pdf.output("blob"), `AJ English - ${title} - ${models.map(m => m.sec).join("")}.pdf`);
}

// صفحات أدوات الصف بسجل الرجوع والتقدم
showClassroom = window.EB.track(showClassroom); showPresent = window.EB.track(showPresent);
showWheel = window.EB.track(showWheel); showBoard = window.EB.track(showBoard); showExamGen = window.EB.track(showExamGen);
