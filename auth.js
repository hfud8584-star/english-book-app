// =====================================================
//  auth.js — تسجيل الدخول، موافقة الأستاذ، ولوحة الطلاب
//
//  كيف يعمل:
//  1) الطالب يدخل بحساب Google ويكتب اسمه وشعبته → حالته "pending" (بانتظار الموافقة)
//  2) الأستاذ يقبله من صفحة "الطلاب" → حالته "approved" فيظهر له الكتاب
//  3) الأستاذ يستطيع إيقافه "blocked" في أي وقت
//  الأستاذ = من له مستند باسم رقم حسابه في مجموعة admins داخل Firebase
// =====================================================

import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup,
         signInWithRedirect, signOut, signInWithEmailAndPassword,
         createUserWithEmailAndPassword }
         from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { initializeFirestore, getFirestore, persistentLocalCache, doc, getDoc, setDoc, updateDoc,
         deleteDoc, onSnapshot, collection, getDocs, serverTimestamp, deleteField,
         getDocFromCache, query, where }
         from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = document.getElementById("app");

// إذا لم تُكتب إعدادات Firebase بعد، نُظهر رسالة واضحة بدل التعليق على "جارٍ التحميل"
if (firebaseConfig.apiKey.includes("ضع")) {
  app.innerHTML = `<div class="card error">لم تُضبط إعدادات Firebase بعد (الملف firebase-config.js).</div>`;
  throw new Error("firebase-config.js not filled in");
}

const fb   = initializeApp(firebaseConfig);
// نسخة ثانية من Firebase نستعملها فقط لإنشاء حسابات الطلاب، حتى لا يخرج الأستاذ من حسابه
const creatorAuth = getAuth(initializeApp(firebaseConfig, "creator"));
const STUDENT_DOMAIN = "@users.english-book.app";
const auth = getAuth(fb);
// persistentLocalCache = يحفظ البيانات على الجهاز ليعمل التطبيق بدون إنترنت
const db   = initializeFirestore(fb, { localCache: persistentLocalCache() });

const nav = document.querySelector("nav");
const teacherBtn = document.querySelector('nav [data-page="teacher"]');
const SECTIONS = ["أ", "ب", "ج", "د"];
const CACHE_KEY = "english-book-units";   // نسخة من المحتوى للعمل بدون إنترنت

// رقم خاص بهذا الجهاز: الحساب يُربط بأول جهاز يدخل منه، ولا يفتح على جهاز ثاني
// إلا إذا فكّ الأستاذ الربط (حتى لا يتشارك أكثر من طالب نفس الحساب)
const DEVICE_KEY = "eb-device";
const DEVICE = localStorage.getItem(DEVICE_KEY) || (() => {
  const id = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2));
  localStorage.setItem(DEVICE_KEY, id);
  return id;
})();

let stopWatching = null;  // لإيقاف مراقبة حالة الطالب عند الخروج
let entered = false;      // هل دخل الطالب إلى الكتاب؟

// يمنع أي نص يكتبه الطالب (مثل اسمه) من أن يُقرأ كأوامر HTML
const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// الحسابات باسم مستخدم تُحفظ كإيميل داخلي؛ نعرض الاسم فقط
const shown = e => String(e ?? "").replace("@users.english-book.app", "");

// شاشة بدون الشريط السفلي (للدخول والانتظار)
function screen(html) {
  nav.style.display = "none";
  EB.setPage("AJ English", null);
  app.innerHTML = html;
}

EB.logout = async () => {
  EB.resetLocal();
  localStorage.removeItem(CACHE_KEY);
  await signOut(auth);
};

// =====================================================
//  المتابعة: كلما تغيّر الحساب (دخول / خروج)
// =====================================================
onAuthStateChanged(auth, async user => {
  if (stopWatching) { stopWatching(); stopWatching = null; }
  entered = false;
  teacherBtn.style.display = "none";
  EB.onProgressSave = null;
  if (!user) return showLogin();

  screen(`<div class="card center">⏳ جارٍ التحقق…</div>`);

  // هل هذا الأستاذ؟
  try {
    const admin = await getDoc(doc(db, "admins", user.uid));
    if (admin.exists()) {
      teacherBtn.style.display = "";
      return enterBook(user, null);
    }
  } catch (e) { /* ليس أستاذاً أو لا يوجد إنترنت */ }

  // طالب: نراقب حالته، فإذا قبله الأستاذ يدخل فوراً دون إعادة فتح التطبيق
  stopWatching = onSnapshot(doc(db, "users", user.uid), snap => {
    if (!snap.exists()) return showRegister(user);
    const d = snap.data();
    // ربط الحساب بالجهاز
    if (!d.device) {
      updateDoc(doc(db, "users", user.uid), { device: DEVICE }).catch(() => {});
    } else if (d.device !== DEVICE) {
      entered = false;
      localStorage.removeItem(CACHE_KEY);
      return showMessage(ic("lock", 40), "هذا الحساب مفتوح على جهاز ثاني، وكل حساب يشتغل على جهاز واحد فقط.<br>إذا غيّرت تلفونك، اطلب من الأستاذ «فك ربط الجهاز».", user);
    }
    if (d.status === "approved") {
      if (!entered) enterBook(user, d);
    } else if (d.status === "blocked") {
      entered = false;
      localStorage.removeItem(CACHE_KEY);
      showMessage(ic("ban", 40), "تم إيقاف حسابك. راجع الأستاذ.", user);
    } else {
      showMessage("⏳", "تم إرسال طلبك. انتظر موافقة الأستاذ، وسيُفتح الكتاب تلقائياً.", user);
    }
  }, err => showMessage(ic("alert", 40), "تعذّر الاتصال. تأكد من الإنترنت ثم أعد فتح التطبيق.<br><small>" + esc(err.code) + "</small>", user));
});

// =====================================================
//  الشاشات
// =====================================================
function showLogin() {
  screen(`
    <div class="card center">
      <img class="logo big-logo" src="icon-192.png" alt="AJ English" style="display:block">
      <h2 style="font-size:24px;margin-bottom:2px">AJ English</h2>
      <p class="muted" style="font-size:12px;margin-top:-6px">تصميم الأستاذ أحمد العلي</p>
      <p class="muted">ادخل باسم المستخدم والرقم السري اللي أعطاك إياهم الأستاذ.</p>

      <label>اسم المستخدم أو الإيميل</label>
      <input class="field en" id="user" dir="ltr" autocomplete="username" autocapitalize="none" maxlength="60">
      <label>الرقم السري</label>
      <input class="field en" id="pass" dir="ltr" type="password" autocomplete="current-password" maxlength="60">
      <button class="primary" id="login">دخول</button>
      <p class="muted" style="font-size:13px">نسيت الرقم السري؟ راجع الأستاذ.</p>
      <button class="secondary" id="google" style="font-size:12px;margin-top:18px">دخول الأستاذ بحساب Google</button>
      <p id="err"></p>
    </div>`);

  const err = m => app.querySelector("#err").innerHTML = m ? `<div class="error">${m}</div>` : "";
  // اسم المستخدم بدون @ نحوّله لإيميل داخلي، لأن Firebase يحتاج إيميلاً
  const toEmail = u => u.includes("@") ? u : u.toLowerCase() + STUDENT_DOMAIN;
  const read = () => ({ u: app.querySelector("#user").value.trim(), p: app.querySelector("#pass").value });
  const MSG = {
    "auth/invalid-credential": "اسم المستخدم أو الرقم السري غير صحيح.",
    "auth/wrong-password": "الرقم السري غير صحيح.",
    "auth/user-not-found": "لا يوجد حساب بهذا الاسم.",
    "auth/email-already-in-use": "هذا الاسم مستخدم. اختر اسماً آخر أو اضغط «دخول».",
    "auth/weak-password": "الرقم السري قصير. اكتب 6 أحرف أو أرقام على الأقل.",
    "auth/invalid-email": "اسم المستخدم غير صالح. استعمل حروفاً إنكليزية وأرقاماً فقط.",
    "auth/too-many-requests": "محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.",
    "auth/network-request-failed": "لا يوجد إنترنت."
  };
  const fail = e => err(MSG[e.code] || "تعذّر الدخول: " + esc(e.code));
  const valid = ({ u, p }) => {
    if (!u) { err("اكتب اسم المستخدم."); return false; }
    if (!u.includes("@") && !/^[a-zA-Z0-9._-]{3,30}$/.test(u)) {
      err("اسم المستخدم: 3 أحرف على الأقل، حروف إنكليزية وأرقام فقط، بدون مسافات."); return false; }
    if (p.length < 6) { err("الرقم السري: 6 أحرف أو أرقام على الأقل."); return false; }
    return true;
  };

  app.querySelector("#login").onclick = async () => {
    const v = read(); if (!valid(v)) return; err("");
    try { await signInWithEmailAndPassword(auth, toEmail(v.u), v.p); } catch (e) { fail(e); }
  };
  app.querySelector("#pass").onkeydown = e => { if (e.key === "Enter") app.querySelector("#login").click(); };
  app.querySelector("#google").onclick = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (e) {
      // بعض الهواتف تمنع النوافذ المنبثقة؛ نجرّب طريقة التحويل
      if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment",
           "auth/cancelled-popup-request"].includes(e.code)) {
        return signInWithRedirect(auth, provider);
      }
      if (e.code !== "auth/popup-closed-by-user")
        app.querySelector("#err").innerHTML = `<div class="error">تعذّر الدخول: ${esc(e.code)}</div>`;
    }
  };
}

function showRegister(user) {
  screen(`
    <div class="card">
      <h2>طلب الانضمام</h2>
      <p class="muted">اكتب اسمك الثلاثي واختر شعبتك، ثم أرسل الطلب إلى الأستاذ.</p>
      <label>الاسم الثلاثي</label>
      <input class="field" id="name" value="${esc(user.displayName || "")}" maxlength="60">
      <label>الشعبة</label>
      <select class="field" id="section">
        <option value="">— اختر —</option>
        ${SECTIONS.map(s => `<option value="${s}">${s}</option>`).join("")}
      </select>
      <button class="primary" id="send">إرسال الطلب</button>
      <button class="secondary" id="out">الدخول بحساب آخر</button>
      <p id="err"></p>
    </div>`);
  app.querySelector("#out").onclick = EB.logout;
  app.querySelector("#send").onclick = async () => {
    const name = app.querySelector("#name").value.trim();
    const section = app.querySelector("#section").value;
    const err = app.querySelector("#err");
    if (name.split(/\s+/).length < 2) return err.innerHTML = `<div class="error">اكتب اسمك كاملاً.</div>`;
    if (!section) return err.innerHTML = `<div class="error">اختر شعبتك.</div>`;
    try {
      await setDoc(doc(db, "users", user.uid), {
        name, section, email: user.email || "", status: "pending", device: DEVICE,
        createdAt: serverTimestamp()
      });
    } catch (e) {
      err.innerHTML = `<div class="error">تعذّر الإرسال: ${esc(e.code)}</div>`;
    }
  };
}

function showMessage(icon, text, user) {
  screen(`
    <div class="card center">
      <div class="empty-ic big-ic">${icon}</div>
      <p>${text}</p>
      <p class="muted en">${esc(shown(user.email))}</p>
      <button class="secondary" id="out">تسجيل الخروج</button>
      <p class="muted" style="font-size:11px;margin-top:16px">رقم الحساب: <bdi>${esc(user.uid)}</bdi></p>
    </div>`);
  app.querySelector("#out").onclick = EB.logout;
}

// =====================================================
//  الدخول إلى الكتاب (بعد الموافقة)
// =====================================================
async function enterBook(user, data) {
  entered = true;
  // الاسم الأول للترحيب في الصفحة الرئيسية
  EB.firstName = String((data && data.name) || user.displayName || "").trim().split(/\s+/)[0] || "";
  screen(`<div class="card center">⏳ جارٍ تحميل الكتاب…</div>`);
  EB.setUnits(await loadUnits());

  if (data) { // طالب (وليس الأستاذ): نحفظ تقدّمه في حسابه ليراه الأستاذ
    EB.loadProgress(data.progress);
    let timer;
    EB.onProgressSave = p => {
      clearTimeout(timer);
      timer = setTimeout(() => updateDoc(doc(db, "users", user.uid),
        { progress: p, lastSeen: serverTimestamp() }).catch(() => {}), 1500);
    };
    updateDoc(doc(db, "users", user.uid), { lastSeen: serverTimestamp() }).catch(() => {});
  }
  nav.style.display = "";
  EB.showHome();
}

// الوحدات محفوظة في Firebase: مجموعة content، مستند لكل وحدة
async function loadUnits() {
  try {
    const snap = await getDocs(collection(db, "content"));
    const units = snap.docs.map(d => JSON.parse(d.data().data))
                           .sort((a, b) => a.number - b.number);
    if (units.length) localStorage.setItem(CACHE_KEY, JSON.stringify(units));
    return units;
  } catch (e) {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || "[]");
  }
}

// =====================================================
//  صفحة الأستاذ: الطلاب + رفع المحتوى
// =====================================================
let filter = "pending", sectionFilter = "";
const STATUS = { pending: "بانتظار الموافقة", approved: "المقبولون", blocked: "الموقوفون" };

EB.showTeacher = async function showTeacher() {
  EB.setPage("الطلاب", "teacher");
  app.innerHTML = `<div class="card center">⏳ جارٍ التحميل…</div>`;
  let students;
  try {
    students = (await getDocs(collection(db, "users"))).docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    app.innerHTML = `<div class="error">تعذّر تحميل الطلاب: ${esc(e.code)}</div>`;
    return;
  }
  const count = s => students.filter(x => x.status === s).length;
  const list = students
    .filter(x => x.status === filter && (!sectionFilter || x.section === sectionFilter))
    .sort((a, b) => (a.section + a.name).localeCompare(b.section + b.name, "ar"));

  app.innerHTML = `
    <div class="tabs">
      ${Object.entries(STATUS).map(([k, label]) =>
        `<button data-f="${k}" class="${k === filter ? "active" : ""}">${label} (${count(k)})</button>`).join("")}
    </div>
    <select class="field" id="sec">
      <option value="">كل الشعب</option>
      ${SECTIONS.map(s => `<option value="${s}" ${s === sectionFilter ? "selected" : ""}>شعبة ${s}</option>`).join("")}
    </select>
    <div id="list">${list.length ? "" : `<div class="card muted center">لا يوجد طلاب هنا.</div>`}</div>
    <div class="card">
      <h2>${ic("plus")} إضافة طالب</h2>
      <p class="muted">تسوّي للطالب اسم مستخدم ورقم سري وتعطيه إياهم. الحساب يُقبل مباشرة.</p>
      <label>الاسم الثلاثي</label>
      <input class="field" id="nName" maxlength="60">
      <label>الشعبة</label>
      <select class="field" id="nSec">
        <option value="">— اختر —</option>
        ${SECTIONS.map(s => `<option value="${s}">${s}</option>`).join("")}
      </select>
      <label>اسم المستخدم (حروف إنكليزية وأرقام)</label>
      <input class="field en" id="nUser" dir="ltr" autocapitalize="none" maxlength="30">
      <label>الرقم السري (6 على الأقل)</label>
      <input class="field en" id="nPass" dir="ltr" maxlength="30">
      <button class="secondary" id="nGen" style="font-size:13px">${ic("dice")} رقم سري عشوائي</button>
      <button class="primary" id="nAdd">إضافة الطالب</button>
      <p id="nMsg"></p>
    </div>
    <button class="card unit" id="wrBtn" style="font:inherit;color:inherit">
      <span class="num">${ic("teach", 24)}</span>
      <span class="info"><span class="title-row"><b>كتابات الطلاب</b><span class="pill gold" id="wrCount">…</span></span>
        <div class="muted">تمارين الكتابة من «سُلّم الإنجليزية» تنتظر تصحيحك</div></span></button>
    <div class="card">
      <h2>${ic("upload")} رفع محتوى الكتاب</h2>
      <p class="muted">اختر ملف <b>units.js</b> من حاسوبك. سيصل المحتوى الجديد لكل الطلاب المقبولين.</p>
      <input type="file" id="file" accept=".js,.txt" class="field">
      <p id="upmsg"></p>
    </div>
    <div class="card">
      <h2>${ic("pages")} رفع صفحات الكتاب الملوّن</h2>
      <p class="muted">اختر ملف <b>book-pages.json</b>. الصفحات محمية ولا يراها إلا الطلاب المقبولون.</p>
      <input type="file" id="bookfile" accept=".json" class="field">
      <p id="bookmsg"></p>
    </div>
    <div class="card">
      <h2>${ic("words")} قاموس الترجمة الفورية</h2>
      <p class="muted">يترجم كل كلمات الكتاب مرة واحدة ويحفظها، حتى يطلع معنى الكلمة للطالب فوراً بدون انتظار. يأخذ دقيقة تقريباً.</p>
      <button class="primary" id="dictbtn">تجهيز القاموس</button>
      <p id="dictmsg"></p>
    </div>
    <button class="secondary" id="out">${ic("logout")} تسجيل الخروج</button>`;

  app.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { filter = b.dataset.f; showTeacher(); });
  app.querySelector("#sec").onchange = e => { sectionFilter = e.target.value; showTeacher(); };
  app.querySelector("#out").onclick = EB.logout;
  app.querySelector("#file").onchange = e => uploadUnits(e.target.files[0]);
  app.querySelector("#bookfile").onchange = e => uploadBookPages(e.target.files[0]);
  app.querySelector("#wrBtn").onclick = () => showWritings();
  getDocs(query(collection(db, "writings"), where("status", "==", "pending")))
    .then(q => { const c = app.querySelector("#wrCount"); if (c) c.textContent = q.size ? `${q.size} جديدة` : "لا جديد"; })
    .catch(() => { const c = app.querySelector("#wrCount"); if (c) c.textContent = "—"; });
  app.querySelector("#dictbtn").onclick = e => { e.currentTarget.disabled = true; buildDict(); };
  // إذا القاموس غير موجود، يتجهّز تلقائياً أول ما يفتح الأستاذ صفحة الطلاب
  if (!dictAuto) { dictAuto = true;
    EB.loadDict().then(m => { if (!m || !Object.keys(m).length) { app.querySelector("#dictbtn").disabled = true; buildDict(); } }); }
  app.querySelector("#nGen").onclick = () =>
    app.querySelector("#nPass").value = String(Math.floor(100000 + Math.random() * 900000));
  app.querySelector("#nAdd").onclick = addStudent;

  const box = app.querySelector("#list");
  list.forEach(s => {
    const scores = Object.entries(s.progress?.quiz || {})
      .map(([n, v]) => `Unit ${esc(n)}: ${EB.pct(v)}`).join(" · ") || "لم يحل اختباراً بعد";
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <b>${esc(s.name)}</b> <span class="muted">· شعبة ${esc(s.section)}</span>
      <div class="muted en">${esc(shown(s.email))}</div>
      ${s.status === "approved" ? `<div class="muted">الدرجات: ${scores}</div>` : ""}
      ${s.sullam ? `<div class="muted">سُلّم الإنجليزية: ${Number(s.sullam.xp) || 0} نقطة · ${Object.values(s.sullam.words || {}).filter(n => n >= 2).length} كلمة متقنة</div>` : ""}
      <div class="small-btns">
        ${s.status !== "approved" ? `<button class="ok" data-a="approved">${ic("check")} قبول</button>` : ""}
        ${s.status !== "blocked"  ? `<button class="stop" data-a="blocked">${ic("ban")} إيقاف</button>` : ""}
        ${s.device ? `<button class="grey" data-a="unlink">${ic("unlock")} فك ربط الجهاز</button>` : ""}
        <button class="grey" data-a="delete">${ic("trash")} حذف</button>
      </div>`;
    div.querySelectorAll("[data-a]").forEach(b => b.onclick = async () => {
      const a = b.dataset.a;
      if (a === "delete" && !confirm(`حذف ${s.name}؟ سيحتاج إلى إرسال طلب جديد.`)) return;
      b.disabled = true;
      try {
        if (a === "delete") await deleteDoc(doc(db, "users", s.id));
        else if (a === "unlink") await updateDoc(doc(db, "users", s.id), { device: deleteField() });
        else await updateDoc(doc(db, "users", s.id), { status: a });
        showTeacher();
      } catch (e) { alert("تعذّر التنفيذ: " + e.code); b.disabled = false; }
    });
    box.appendChild(div);
  });
};

// الأستاذ ينشئ حساب طالب: اسم مستخدم + رقم سري، ثم يقبله مباشرة
async function addStudent() {
  const v = id => app.querySelector(id).value.trim();
  const name = v("#nName"), section = v("#nSec"), user = v("#nUser").toLowerCase(), pass = v("#nPass");
  const msg = app.querySelector("#nMsg");
  const bad = t => msg.innerHTML = `<div class="error">${t}</div>`;
  if (name.split(/\s+/).length < 2) return bad("اكتب اسم الطالب كاملاً.");
  if (!section) return bad("اختر الشعبة.");
  if (!/^[a-z0-9._-]{3,30}$/.test(user)) return bad("اسم المستخدم: 3 أحرف على الأقل، حروف إنكليزية وأرقام فقط، بدون مسافات.");
  if (pass.length < 6) return bad("الرقم السري: 6 أحرف أو أرقام على الأقل.");
  const btn = app.querySelector("#nAdd"); btn.disabled = true;
  msg.textContent = "⏳ جارٍ الإنشاء…";
  try {
    const cred = await createUserWithEmailAndPassword(creatorAuth, user + STUDENT_DOMAIN, pass);
    // الطالب الجديد يكتب طلبه (القواعد تسمح له فقط)، ثم الأستاذ يقبله
    const sdb = getFirestore(creatorAuth.app);
    await setDoc(doc(sdb, "users", cred.user.uid), {
      name, section, email: user + STUDENT_DOMAIN, status: "pending", createdAt: serverTimestamp()
    });
    await signOut(creatorAuth);
    await updateDoc(doc(db, "users", cred.user.uid), { status: "approved" });
    filter = "approved";
    await EB.showTeacher();
    app.querySelector("#nMsg").innerHTML = `<div class="card center">
      ${ic("check")} تمت إضافة <b>${esc(name)}</b><br>
      اسم المستخدم: <b class="en">${esc(user)}</b><br>
      الرقم السري: <b class="en">${esc(pass)}</b><br>
      <small class="muted">اكتبهم وأعطهم للطالب. الرقم السري ما ينحفظ بالتطبيق.</small></div>`;
    app.querySelector("#nMsg").scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (e) {
    signOut(creatorAuth).catch(() => {});
    btn.disabled = false;
    bad(e.code === "auth/email-already-in-use" ? "اسم المستخدم مستعمل. اختر اسماً آخر."
      : "تعذّر الإنشاء: " + esc(e.code || e.message));
  }
}

// ---------- صفحات الكتاب الملوّن (محمية: يقرؤها الطلاب المقبولون فقط) ----------
async function cachedDoc(ref) {
  try { const c = await getDocFromCache(ref); if (c.exists()) return c; } catch (e) {}
  return getDoc(ref);
}
EB.loadBookIndex = async () => {
  const d = await cachedDoc(doc(db, "bookPages", "index"));
  return d.exists() ? d.data().units || {} : {};
};
EB.loadBookPage = async (unit, n) => {
  const d = await cachedDoc(doc(db, "bookPages", `u${unit}-${String(n).padStart(2, "0")}`));
  return d.exists() ? { img: d.data().img, blocks: d.data().blocks || [] } : null;
};

// قاموس الترجمة الفورية: يُحفظ في Firebase مرة واحدة، وينزل لكل تلفون مرة واحدة
EB.loadDict = async () => {
  const d = await cachedDoc(doc(db, "bookPages", "dict"));
  return d.exists() ? d.data().map || {} : {};
};
// تصحيح كتابات الطلاب (مثل Busuu: الطالب يكتب والأستاذ يصحّح)
let wrFilter = "pending";
async function showWritings() {
  EB.setPage("كتابات الطلاب", "teacher", () => EB.showTeacher());
  app.innerHTML = `<div class="card center">⏳ جارٍ التحميل…</div>`;
  let all;
  try {
    all = (await getDocs(query(collection(db, "writings"), where("status", "==", wrFilter))))
      .docs.map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.created?.seconds || 0) - (a.created?.seconds || 0));
  } catch (e) {
    app.innerHTML = `<div class="error">تعذّر التحميل: ${esc(e.code)}. تأكد أن قواعد Firebase الجديدة منشورة.</div>`;
    return;
  }
  app.innerHTML = `<div class="tabs">
      <button data-w="pending" class="${wrFilter === "pending" ? "active" : ""}">تنتظر التصحيح</button>
      <button data-w="corrected" class="${wrFilter === "corrected" ? "active" : ""}">مصحّحة</button></div>
    <div id="wl">${all.length ? "" : `<div class="card muted center">لا توجد كتابات هنا.</div>`}</div>`;
  app.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { wrFilter = b.dataset.w; showWritings(); });
  const box = app.querySelector("#wl");
  all.slice(0, 60).forEach(w => {
    const div = document.createElement("div");
    div.className = "card";
    const when = w.created?.seconds ? new Date(w.created.seconds * 1000).toLocaleDateString("ar-IQ") : "";
    div.innerHTML = `<div class="title-row"><b>${esc(w.name || "طالب")}</b><span class="muted">شعبة ${esc(w.section || "")} · ${when}</span></div>
      <div class="muted en" style="margin:4px 0">${esc(w.unitName || "")} — ${esc(w.prompt || "")}</div>
      <div class="en" style="background:var(--light);border-radius:12px;padding:10px;white-space:pre-wrap">${esc(w.text)}</div>
      <label>التصحيح</label>
      <textarea class="field en" dir="ltr" rows="4">${esc(w.correction || w.text)}</textarea>
      <label>ملاحظة للطالب</label>
      <input class="field" maxlength="300" value="${esc(w.comment || "")}" placeholder="مثلاً: ممتاز، انتبه لـ is و are">
      <div class="stars" style="display:flex;gap:6px;margin:8px 0">${[1,2,3,4,5].map(n =>
        `<button class="secondary" data-s="${n}" style="flex:1;padding:8px 0;${(w.stars || 0) >= n ? "background:var(--accent);color:#1d1c1a" : ""}">★</button>`).join("")}</div>
      <div class="small-btns"><button class="ok" data-a="save">${ic("check")} حفظ التصحيح</button>
        <button class="grey" data-a="del">${ic("trash")} حذف</button></div>`;
    let stars = w.stars || 0;
    div.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
      stars = +b.dataset.s;
      div.querySelectorAll("[data-s]").forEach(x => x.style.cssText = `flex:1;padding:8px 0;${+x.dataset.s <= stars ? "background:var(--accent);color:#1d1c1a" : ""}`);
    });
    div.querySelector("[data-a=save]").onclick = async e => {
      e.currentTarget.disabled = true;
      try {
        await updateDoc(doc(db, "writings", w.id), { status: "corrected",
          correction: div.querySelector("textarea").value.trim().slice(0, 2000),
          comment: div.querySelector("input").value.trim().slice(0, 300), stars, correctedAt: serverTimestamp() });
        div.innerHTML = `<div class="ok" style="padding:10px;border-radius:10px">${ic("check")} تم التصحيح ووصل للطالب.</div>`;
      } catch (err) { alert("تعذّر الحفظ: " + err.code); e.currentTarget.disabled = false; }
    };
    div.querySelector("[data-a=del]").onclick = async () => {
      if (!confirm("حذف هذه الكتابة؟")) return;
      try { await deleteDoc(doc(db, "writings", w.id)); div.remove(); } catch (err) { alert("تعذّر الحذف: " + err.code); }
    };
    box.appendChild(div);
  });
}
let dictAuto = false;
async function buildDict() {
  const msg = app.querySelector("#dictmsg");
  try {
    const words = await (await fetch("words.json", { cache: "no-store" })).json();
    const map = {};
    const BATCH = 150;
    for (let i = 0; i < words.length; i += BATCH) {
      const part = words.slice(i, i + BATCH);
      const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ar&dt=t&q=" + encodeURIComponent(part.join("\n"));
      const j = await (await fetch(url)).json();
      const out = j[0].map(x => x[0]).join("").split("\n");
      part.forEach((w, k) => { if (out[k] && out[k].trim()) map[w] = out[k].trim(); });
      msg.textContent = `⏳ جارٍ تجهيز القاموس… ${Math.min(i + BATCH, words.length)} / ${words.length}`;
    }
    await setDoc(doc(db, "bookPages", "dict"), { map, updated: serverTimestamp() });
    msg.innerHTML = `<div class="ok" style="padding:10px;border-radius:10px">${ic("check")} تم تجهيز القاموس: ${Object.keys(map).length} كلمة.</div>`;
  } catch (e) {
    msg.innerHTML = `<div class="error">تعذّر التجهيز: ${esc(e.message || e.code)}. تأكد من الإنترنت وحاول مرة ثانية.</div>`;
  }
}

// يرفع ملف book-pages.json (صور صفحات الكتاب) إلى Firebase
async function uploadBookPages(file) {
  const msg = app.querySelector("#bookmsg");
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data.index || !Array.isArray(data.pages)) throw new Error("الملف ليس ملف صفحات الكتاب");
    let k = 0;
    for (const pg of data.pages) {
      await setDoc(doc(db, "bookPages", pg.id), { unit: pg.unit, page: pg.page, img: pg.img, blocks: pg.blocks || [] });
      msg.textContent = `⏳ جارٍ رفع الصفحات… ${++k} / ${data.pages.length}`;
    }
    await setDoc(doc(db, "bookPages", "index"), { units: data.index });
    msg.innerHTML = `<div class="ok" style="padding:10px;border-radius:10px">${ic("check")} تم رفع ${data.pages.length} صفحة.</div>`;
  } catch (e) {
    msg.innerHTML = `<div class="error">تعذّر الرفع: ${esc(e.message || e.code)}</div>`;
  }
}

// يقرأ ملف units.js ويرفع كل وحدة كمستند في Firebase
async function uploadUnits(file) {
  const msg = app.querySelector("#upmsg");
  if (!file) return;
  try {
    const text = await file.text();
    const units = new Function(text + "\n;return UNITS;")();
    if (!Array.isArray(units) || !units.length) throw new Error("لم أجد UNITS في الملف");
    msg.textContent = "⏳ جارٍ الرفع…";
    for (const u of units) {
      await setDoc(doc(db, "content", "unit-" + u.number), { number: u.number, data: JSON.stringify(u) });
    }
    // نعيد تحميل كل الوحدات (حتى لا تختفي الوحدات التي لم تكن في الملف)
    const snap = await getDocs(collection(db, "content"));
    const all = snap.docs.map(d => JSON.parse(d.data().data)).sort((a, b) => a.number - b.number);
    EB.setUnits(all);
    localStorage.setItem(CACHE_KEY, JSON.stringify(all));
    msg.innerHTML = `<div class="ok" style="padding:10px;border-radius:10px">${ic("check")} تم رفع ${units.length} وحدات.</div>`;
  } catch (e) {
    msg.innerHTML = `<div class="error">تعذّر الرفع: ${esc(e.message || e.code)}</div>`;
  }
}
