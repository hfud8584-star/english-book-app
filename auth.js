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
         getDocFromCache, getDocFromServer, query, where, addDoc, writeBatch }
         from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { showClassroom } from "./classroom.js";
import { GRADES_IMPORT_S1 } from "./grades-import-data.js";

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
// =====================================================
//  الصفوف: من الأول المتوسط إلى السادس الإعدادي
//  السادس يبقى على أسماء المستندات القديمة، وباقي الصفوف تبدأ بـ g<رقم>-
// =====================================================
const GRADES = { 1: "الأول المتوسط", 2: "الثاني المتوسط", 3: "الثالث المتوسط", 4: "الرابع الإعدادي", 5: "الخامس الإعدادي", 6: "السادس الإعدادي" };
const GRADE_KEY = "eb-grade";   // آخر صف اختاره الأستاذ
let G = 6;                      // الصف الحالي
const gradeOf = s => { const g = Number(s && s.grade); return GRADES[g] ? g : 6; };
const gid = id => G === 6 ? id : `g${G}-${id}`;
const sameGrade = x => gradeOf(x) === G;
EB.grade = () => G; EB.GRADES = GRADES;
const cacheKey = () => "english-book-units" + (G === 6 ? "" : "-g" + G);   // نسخة من المحتوى للعمل بدون إنترنت
const clearUnitCache = () => Object.keys(GRADES).forEach(g => localStorage.removeItem("english-book-units" + (g === "6" ? "" : "-g" + g)));

// رقم خاص بهذا الجهاز: الحساب يُربط بأول جهاز يدخل منه، ولا يفتح على جهاز ثاني
// إلا إذا فكّ الأستاذ الربط (حتى لا يتشارك أكثر من طالب نفس الحساب)
const DEVICE_KEY = "eb-device";
const DEVICE = (() => {
  let id = null;
  try { id = localStorage.getItem(DEVICE_KEY); } catch (e) {}
  if (!id) {
    id = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2));
    try { localStorage.setItem(DEVICE_KEY, id); } catch (e) {}
  }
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
  clearUnitCache();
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

  screen(stateCard("loading", "جارٍ التحقق…"));

  // هل هذا الأستاذ؟ (null = ما عرفنا لأن ماكو إنترنت)
  let isAdmin = null;
  try { isAdmin = (await getDoc(doc(db, "admins", user.uid))).exists(); } catch (e) {}
  if (isAdmin) {
    teacherBtn.style.display = "";
    return enterBook(user, null);
  }

  // الطلاب يدخلون باسم مستخدم ورقم سري فقط. أي حساب ثاني (Google أو غيره) مو الأستاذ يطلع فوراً
  if (!String(user.email || "").endsWith(STUDENT_DOMAIN)) {
    if (isAdmin === null)
      return showMessage(ic("alert", 40), "تعذّر التحقق من الحساب. تأكد من الإنترنت ثم أعد فتح التطبيق.", user);
    clearUnitCache();
    await signOut(auth).catch(() => {});
    return showLogin("هذا الحساب غير مسموح. الطلاب يدخلون باسم المستخدم والرقم السري اللي أعطاهم الأستاذ.");
  }

  // طالب: نراقب حالته، فإذا قبله الأستاذ يدخل فوراً دون إعادة فتح التطبيق
  stopWatching = onSnapshot(doc(db, "users", user.uid), snap => {
    if (!snap.exists()) return showMessage(ic("lock", 40), "حسابك غير مكتمل. راجع الأستاذ حتى يضيفك.", user);
    const d = snap.data();
    // ربط الحساب بالجهاز
    if (!d.device) {
      updateDoc(doc(db, "users", user.uid), { device: DEVICE }).catch(() => {});
    } else if (d.device !== DEVICE) {
      entered = false;
      clearUnitCache();
      return showMessage(ic("lock", 40), "هذا الحساب مفتوح على جهاز ثاني، وكل حساب يشتغل على جهاز واحد فقط.<br>إذا غيّرت تلفونك، اطلب من الأستاذ «فك ربط الجهاز».", user);
    }
    if (d.status === "approved") {
      if (!entered) enterBook(user, d);
    } else if (d.status === "blocked") {
      entered = false;
      clearUnitCache();
      showMessage(ic("ban", 40), "تم إيقاف حسابك. راجع الأستاذ.", user);
    } else {
      showMessage("⏳", "تم إرسال طلبك. انتظر موافقة الأستاذ، وسيُفتح الكتاب تلقائياً.", user);
    }
  }, err => showMessage(ic("alert", 40), "تعذّر الاتصال. تأكد من الإنترنت ثم أعد فتح التطبيق.<br><small>" + esc(err.code) + "</small>", user));
});

// =====================================================
//  الشاشات
// =====================================================
function showLogin(note) {
  screen(`
    <div class="card center">
      <div class="ayah" style="font-family:'Amiri','Traditional Arabic','Times New Roman',serif;font-size:19px;line-height:1.9;color:#7a5a12;margin:-2px 0 12px;padding-bottom:10px;border-bottom:1px solid rgba(122,90,18,.18)">
        ﴿ يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ ﴾
        <div style="font-family:inherit;font-size:12px;color:#9a8a6a;margin-top:2px">سورة المجادلة: 11</div>
      </div>
      <img class="logo big-logo" id="logo" src="icon-192.png" alt="AJ English" style="display:block">
      <h2 style="font-size:24px;margin-bottom:2px">AJ English</h2>
      <p class="muted" style="font-size:12px;margin-top:-6px">تصميم الأستاذ أحمد العلي</p>
      <p class="muted">ادخل باسم المستخدم والرقم السري اللي أعطاك إياهم الأستاذ.</p>

      <label>اسم المستخدم</label>
      <input class="field en" id="user" dir="ltr" autocomplete="username" autocapitalize="none" maxlength="60">
      <label>الرقم السري</label>
      <input class="field en" id="pass" dir="ltr" type="password" autocomplete="current-password" maxlength="60">
      <button class="primary" id="login">دخول</button>
      <p class="muted" style="font-size:13px">نسيت الرقم السري؟ راجع الأستاذ.</p>
      <button class="secondary" id="google" style="font-size:12px;margin-top:18px;display:none">دخول الأستاذ بحساب Google</button>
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
  if (note) err(note);
  // 5 ضغطات على الشعار خلال 3 ثواني تظهر زر دخول الأستاذ
  let taps = [];
  app.querySelector("#logo").onclick = () => {
    taps = taps.filter(t => Date.now() - t < 3000).concat(Date.now());
    if (taps.length >= 5) app.querySelector("#google").style.display = "";
  };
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
  EB.me = { uid: user.uid, name: (data && data.name) || user.displayName || "", section: (data && data.section) || "", teacher: !data };
  G = data ? gradeOf(data) : (GRADES[Number(localStorage.getItem(GRADE_KEY))] ? Number(localStorage.getItem(GRADE_KEY)) : 6);
  EB.me.grade = G;
  screen(stateCard("loading", "جارٍ تحميل الكتاب…"));
  EB.setUnits(await loadUnits());
  // روابط فيديو سكشنات الأدب (يضيفها الأستاذ من أدوات الصف)
  getDoc(doc(db, "lessons", "classroom-videos")).then(d => { EB.litVideos = d.exists() ? d.data().map || {} : {}; }).catch(() => {});

  if (data) { // طالب (وليس الأستاذ): نحفظ تقدّمه في حسابه ليراه الأستاذ
    EB.loadProgress(data.progress);
    let timer;
    EB.onProgressSave = p => {
      clearTimeout(timer);
      timer = setTimeout(() => updateDoc(doc(db, "users", user.uid),
        { progress: p, lastSeen: serverTimestamp() }).catch(() => {}), 1500);
    };
    updateDoc(doc(db, "users", user.uid), { lastSeen: serverTimestamp(), lastLogin: serverTimestamp() }).catch(() => {});
    // إشارة «موجود الآن»: كل 3 دقائق والتطبيق مفتوح قدامه
    clearInterval(beatTimer);
    beatTimer = setInterval(() => { if (document.visibilityState === "visible")
      updateDoc(doc(db, "users", user.uid), { lastSeen: serverTimestamp() }).catch(() => {}); }, 180000);
  }
  // سجل المشاكل: يوصل للأستاذ مع اسم الطالب وشعبته وجهازه
  EB.sendProblem = p => addDoc(collection(db, "problems"), {
    uid: user.uid, name: EB.me.teacher ? "الأستاذ" : EB.me.name, section: EB.me.section || "",
    msg: String(p.msg).slice(0, 500), kind: p.kind || "error", where: String(p.where || "").slice(0, 60),
    v: p.v || "", device: deviceName(), when: p.t || Date.now(), at: serverTimestamp() });
  EB.flushProblems && EB.flushProblems();
  if (!data) watchStudents();
  nav.style.display = "";
  EB.showHome();
}
let beatTimer = null, watchOff = null, liveUsers = [], liveProblems = 0;
function deviceName() {
  const u = navigator.userAgent;
  const os = /iPhone|iPad/.test(u) ? "آيفون" : /Android/.test(u) ? "أندرويد" : /Windows/.test(u) ? "ويندوز" : /Mac/.test(u) ? "ماك" : "جهاز";
  const br = /wv\)/.test(u) ? "التطبيق" : /CriOS|Chrome/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : /Firefox/.test(u) ? "Firefox" : "";
  return (os + " · " + br).slice(0, 40);
}
const ONLINE_MS = 5 * 60 * 1000;
const isOnline = s => s.lastSeen && s.lastSeen.toMillis && Date.now() - s.lastSeen.toMillis() < ONLINE_MS;
// الأستاذ: نراقب الطلاب مباشرة، ويطلع إشعار صغير أول ما يدخل طالب
function watchStudents() {
  if (watchOff) return;
  let first = true;
  const seen = {};
  watchOff = onSnapshot(collection(db, "users"), snap => {
    liveUsers = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(s => s.status === "approved");
    liveUsers.forEach(s => {
      const t = s.lastLogin && s.lastLogin.toMillis ? s.lastLogin.toMillis() : 0;
      if (!first && t && t !== seen[s.id] && Date.now() - t < 60000) toast(`🟢 دخل التطبيق: <b>${esc(s.name)}</b> <span>· شعبة ${esc(s.section || "")}</span>`);
      seen[s.id] = t;
    });
    first = false;
    updateLive();
  }, () => {});
  onSnapshot(collection(db, "problems"), q => { liveProblems = q.size; updateLive(); }, () => {});
  setInterval(updateLive, 60000);
}
function updateLive() {
  const on = liveUsers.filter(isOnline);
  const el = document.getElementById("liveBox");
  if (el) el.innerHTML = liveHtml(on);
  const pc = document.getElementById("probCount");
  if (pc) pc.textContent = liveProblems ? `${liveProblems} مشكلة` : "لا مشاكل";
  const dot = document.getElementById("liveDot");
  if (dot) dot.textContent = on.length;
}
function liveHtml(on) {
  const today = liveUsers.filter(s => s.lastLogin && s.lastLogin.toMillis && new Date(s.lastLogin.toMillis()).toDateString() === new Date().toDateString()).length;
  return `<div class="title-row"><b><span class="ldot"></span> بالتطبيق الآن: <bdi>${on.length}</bdi></b><span class="muted">دخلوا اليوم: <bdi>${today}</bdi></span></div>
    ${on.length ? `<div class="lchips">${on.sort((a, b) => String(a.section || "").localeCompare(String(b.section || ""))).map(s => `<span class="lchip">${esc(String(s.name || "طالب").split(/\s+/).slice(0, 2).join(" "))} <small>${esc(s.section)}</small></span>`).join("")}</div>` : `<div class="muted">ما أحد فاتح التطبيق هسه.</div>`}`;
}
function toast(html) {
  const t = document.createElement("div");
  t.className = "ltoast"; t.innerHTML = html;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add("show"), 20);
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 400); }, 6000);
}


// =====================================================
//  الإعلانات والواجبات والامتحان الشامل (بيانات)
// =====================================================
const forMe = x => sameGrade(x) && (!x.section || EB.me?.teacher || x.section === EB.me?.section);
const bySeconds = (a, b) => (b.created?.seconds || 0) - (a.created?.seconds || 0);
EB.loadAnnouncements = async () => {
  try { return (await getDocs(collection(db, "announcements"))).docs.map(d => ({ id: d.id, ...d.data() })).filter(forMe).sort(bySeconds); }
  catch (e) { return []; }
};
EB.loadHomework = async () => {
  try { return (await getDocs(collection(db, "homework"))).docs.map(d => ({ id: d.id, ...d.data() })).filter(forMe).sort(bySeconds); }
  catch (e) { return []; }
};
EB.loadMyResults = async () => {
  if (!EB.me || EB.me.teacher) return [];
  try { return (await getDocs(query(collection(db, "results"), where("userId", "==", EB.me.uid)))).docs.map(d => ({ id: d.id, ...d.data() })); }
  catch (e) { return []; }
};
// نتيجة واجب: مستند واحد لكل طالب (لا يُعاد الحل) — نتيجة امتحان: مستند جديد كل مرة
EB.submitResult = async r => {
  if (!EB.me || EB.me.teacher) return "teacher";
  const data = { ...r, userId: EB.me.uid, name: EB.me.name, section: EB.me.section, grade: G, at: serverTimestamp() };
  if (r.kind === "hw") await setDoc(doc(db, "results", "hw_" + r.hwId + "_" + EB.me.uid), data);
  else await addDoc(collection(db, "results"), data);
  return "ok";
};

// تمارين كتاب النشاط: مجموعة activity، مستند لكل وحدة
// النشاط: نجيب أحدث نسخة من السيرفر أولاً، وإذا ماكو إنترنت نستعمل النسخة المحفوظة بالجهاز
EB.loadActivity = async n => {
  const ref = doc(db, "activity", gid("unit-" + n));
  const parse = d => d.exists() ? JSON.parse(d.data().data) : null;
  // المحفوظ بالجهاز أولاً (فوري)، والتحديث من السيرفر بالخلفية
  try {
    const c = await getDocFromCache(ref);
    if (c.exists()) { getDocFromServer(ref).catch(() => {}); return parse(c); }
  } catch (e) {}
  try { return parse(await getDocFromServer(ref)); }
  catch (e) { return { error: e.code === "permission-denied" ? "denied" : "offline" }; }
};

// الوحدات محفوظة في Firebase: مجموعة content، مستند لكل وحدة
async function loadUnits() {
  const fetchNow = async () => {
    const snap = await getDocs(collection(db, "content"));
    const mine = new RegExp("^" + gid("unit-") + "\\d+$");
    const units = snap.docs.filter(d => mine.test(d.id)).map(d => JSON.parse(d.data().data)).sort((a, b) => a.number - b.number);
    if (units.length) localStorage.setItem(cacheKey(), JSON.stringify(units));
    return units;
  };
  // إذا عندنا نسخة محفوظة نفتح بيها فوراً، ونحدّثها بالخلفية
  let cached = [];
  try { cached = JSON.parse(localStorage.getItem(cacheKey()) || "[]"); } catch (e) {}
  if (cached.length) {
    fetchNow().then(u => { if (u.length) EB.setUnits(u); }).catch(() => {});
    return cached;
  }
  try { return await fetchNow(); } catch (e) { return []; }
}

// =====================================================
//  صفحة الأستاذ: الطلاب + رفع المحتوى
// =====================================================
let filter = "pending", sectionFilter = "";
const STATUS = { pending: "بانتظار الموافقة", approved: "المقبولون", blocked: "الموقوفون" };

EB.showTeacher = async function showTeacher() {
  EB.setPage("الطلاب", "teacher");
  app.innerHTML = stateCard("loading", "جارٍ التحميل…");
  let students;
  try {
    students = (await getDocs(collection(db, "users"))).docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    app.innerHTML = `<div class="error">تعذّر تحميل الطلاب: ${esc(e.code)}</div>`;
    return;
  }
  students = students.filter(sameGrade);   // طلاب الصف المختار فقط
  const count = s => students.filter(x => x.status === s).length;
  const list = students
    .filter(x => x.status === filter && (!sectionFilter || x.section === sectionFilter))
    .sort((a, b) => (a.section + a.name).localeCompare(b.section + b.name, "ar"));

  app.innerHTML = `
    <label>الصف</label>
    <select class="field" id="grade">
      ${Object.entries(GRADES).map(([g, n]) => `<option value="${g}" ${Number(g) === G ? "selected" : ""}>${n}</option>`).join("")}
    </select>
    <div class="tabs">
      ${Object.entries(STATUS).map(([k, label]) =>
        `<button data-f="${k}" class="${k === filter ? "active" : ""}">${label} (${count(k)})</button>`).join("")}
    </div>
    <select class="field" id="sec">
      <option value="">كل الشعب</option>
      ${SECTIONS.map(s => `<option value="${s}" ${s === sectionFilter ? "selected" : ""}>شعبة ${s}</option>`).join("")}
    </select>
    <div id="list">${list.length ? "" : stateCard("empty", "لا يوجد طلاب هنا.", "list")}</div>
    <div class="card">
      <h2>${ic("plus")} إضافة طالب</h2>
      <p class="muted">تسوّي للطالب اسم مستخدم ورقم سري وتعطيه إياهم. الحساب يُقبل مباشرة، وينضاف إلى <b>${GRADES[G]}</b>.</p>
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
    <div class="card" id="liveBox">${liveHtml(liveUsers.filter(isOnline))}</div>
    <button class="card unit" id="probBtn" style="font:inherit;color:inherit">
      <span class="num">${ic("alert", 24)}</span>
      <span class="info"><span class="title-row"><b>مشاكل الطلاب</b><span class="pill gold" id="probCount">${liveProblems ? liveProblems + " مشكلة" : "…"}</span></span>
        <div class="muted">الأخطاء اللي صارت عند كل طالب، واللي كتبها الطلاب بنفسهم</div></span></button>
    <div class="ttiles">
      <button id="tAnn">${ic("bell", 24)}<b>الإعلانات</b></button>
      <button id="tHw">${ic("list", 24)}<b>الواجبات</b></button>
      <button id="tStats">${ic("chart", 24)}<b>الإحصائيات</b></button>
      <button id="tAtt">${ic("clock", 24)}<b>الحضور والغياب</b></button>
      <button id="tGrades">${ic("exam", 24)}<b>كشف الدرجات</b></button>
      <button id="tClass">${ic("teach", 24)}<b>أدوات الصف</b></button>
    </div>
    <button class="card unit" id="wrBtn" style="font:inherit;color:inherit">
      <span class="num">${ic("teach", 24)}</span>
      <span class="info"><span class="title-row"><b>كتابات الطلاب</b><span class="pill gold" id="wrCount">…</span></span>
        <div class="muted">تمارين الكتابة من «سُلّم الإنجليزية» تنتظر تصحيحك</div></span></button>
    <details class="card upl">
      <summary>${ic("upload")} أدوات رفع المحتوى <span class="muted">(الكتاب، النشاط، الملازم، الصفحات، القاموس)</span></summary>
    <div class="upl-sec">
      <p class="muted" style="margin:0 0 8px">كل ملف ترفعه هنا ينضاف إلى <b>${GRADES[G]}</b> فقط.</p>
      <h2>${ic("upload")} رفع محتوى الكتاب</h2>
      <p class="muted">اختر ملف <b>units.js</b> من حاسوبك. سيصل المحتوى الجديد لكل الطلاب المقبولين.</p>
      <input type="file" id="file" accept=".js,.txt" class="field">
      <p id="upmsg"></p>
    </div>
    <div class="upl-sec">
      <h2>${ic("pencil")} رفع تمارين النشاط</h2>
      <p class="muted">اختر ملف <b>activity.json</b>. يظهر للطلاب بتبويب «النشاط» بكل وحدة.</p>
      <input type="file" id="actfile" accept=".json" class="field">
      <p id="actmsg"></p>
    </div>
    <div class="upl-sec">
      <h2>${ic("teach")} رفع شرح الملازم</h2>
      <p class="muted">اختر ملفات <b>notes-1</b> و<b>notes-2</b> و<b>notes-3</b> معاً، أو ملف <b>notes-aj-part1</b> (ملزمة AJ، تنضاف بدون ما تمسح الموجود). يظهر للطلاب بتبويب «شرح» بكل وحدة، مع أشكال القواعد.</p>
      <input type="file" id="notesfile" accept=".json" class="field" multiple>
      <p id="notesmsg"></p>
    </div>
    <div class="upl-sec">
      <h2>${ic("pages")} رفع صفحات الكتاب الملوّن</h2>
      <p class="muted">اختر ملف <b>book-pages.json</b>. الصفحات محمية ولا يراها إلا الطلاب المقبولون.</p>
      <input type="file" id="bookfile" accept=".json" class="field">
      <p id="bookmsg"></p>
    </div>
    <div class="upl-sec">
      <h2>${ic("words")} قاموس الترجمة الفورية</h2>
      <p class="muted">يترجم كل كلمات الكتاب مرة واحدة ويحفظها، حتى يطلع معنى الكلمة للطالب فوراً بدون انتظار. يأخذ دقيقة تقريباً.</p>
      <button class="primary" id="dictbtn">تجهيز القاموس</button>
      <p id="dictmsg"></p>
    </div>
    </details>
    <button class="secondary" id="out">${ic("logout")} تسجيل الخروج</button>`;

  app.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { filter = b.dataset.f; showTeacher(); });
  app.querySelector("#sec").onchange = e => { sectionFilter = e.target.value; showTeacher(); };
  app.querySelector("#grade").onchange = async e => {
    G = Number(e.target.value); EB.me.grade = G; localStorage.setItem(GRADE_KEY, String(G));
    app.innerHTML = stateCard("loading", "جارٍ تحميل " + GRADES[G] + "…");
    EB.setUnits(await loadUnits()); EB.resetGradeCache && EB.resetGradeCache();
    showTeacher();
  };
  app.querySelector("#out").onclick = EB.logout;
  app.querySelector("#file").onchange = e => uploadUnits(e.target.files[0]);
  app.querySelector("#bookfile").onchange = e => uploadBookPages(e.target.files[0]);
  app.querySelector("#actfile").onchange = e => uploadActivity(e.target.files[0]);
  app.querySelector("#notesfile").onchange = e => uploadNotes([...e.target.files]);
  app.querySelector("#wrBtn").onclick = () => showWritings();
  app.querySelector("#probBtn").onclick = () => showProblems();
  watchStudents();
  app.querySelector("#tAnn").onclick = () => showAnnTeacher();
  app.querySelector("#tHw").onclick = () => showHwTeacher();
  app.querySelector("#tStats").onclick = () => showStats(students);
  app.querySelector("#tAtt").onclick = () => showAttendance();
  app.querySelector("#tGrades").onclick = () => showGrades();
  app.querySelector("#tClass").onclick = () => showClassroom({ db, doc, getDoc, setDoc, sectionStudents, SECTIONS });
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
      name, section, grade: G, email: user + STUDENT_DOMAIN, status: "pending", createdAt: serverTimestamp()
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
  const d = await cachedDoc(doc(db, "bookPages", gid("index")));
  return d.exists() ? d.data().units || {} : {};
};
// الذكاء الاصطناعي: حد يومي لكل طالب (50 طلب باليوم). الأستاذ بلا حد.
const AI_DAILY = 50;
EB.aiUse = async () => {
  if (!EB.me || EB.me.teacher) return { ok: true, left: Infinity };
  // يوم بغداد (UTC+3). القواعد تقارنه بوقت السيرفر، فتغيير ساعة الجهاز ما يفيد
  const day = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
  const ref = doc(db, "aiUsage", EB.me.uid + "_" + day);
  const d = await getDoc(ref);
  const n = d.exists() ? d.data().n || 0 : 0;
  if (n >= AI_DAILY) return { ok: false, left: 0 };
  try { await setDoc(ref, { n: n + 1, uid: EB.me.uid, day }); }
  catch (e) { if (e.code === "permission-denied") return { ok: false, left: 0, err: "تأكد من تاريخ ووقت الجهاز" }; throw e; }
  return { ok: true, left: AI_DAILY - n - 1 };
};

// شرح الملازم: فهرس لكل وحدة (bookPages/notes-uN) وصفحة لكل صورة (bookPages/mN-...)
EB.loadNotes = async unit => {
  const ref = doc(db, "bookPages", gid("notes-u" + unit));
  try { const d = await getDocFromServer(ref); return d.exists() ? JSON.parse(d.data().data) : []; }
  catch (e) { try { const c = await getDocFromCache(ref); if (c.exists()) return JSON.parse(c.data().data); } catch (e2) {} return null; }
};
EB.loadNotePage = async id => {
  const d = await cachedDoc(doc(db, "bookPages", gid(id)));
  return d.exists() ? d.data().img : "";
};
EB.loadBookPage = async (unit, n) => {
  const d = await cachedDoc(doc(db, "bookPages", gid(`u${unit}-${String(n).padStart(2, "0")}`)));
  return d.exists() ? { img: d.data().img, blocks: d.data().blocks || [] } : null;
};

// قاموس الترجمة الفورية: يُحفظ في Firebase مرة واحدة، وينزل لكل تلفون مرة واحدة
EB.loadDict = async () => {
  const d = await cachedDoc(doc(db, "bookPages", gid("dict")));
  return d.exists() ? d.data().map || {} : {};
};

// ---------- الإعلانات (الأستاذ) ----------
const secOpts = (sel = "") => `<option value="">كل الشعب</option>` +
  SECTIONS.map(s => `<option value="${s}" ${s === sel ? "selected" : ""}>شعبة ${s}</option>`).join("");
const dateAr = t => t?.seconds ? new Date(t.seconds * 1000).toLocaleDateString("ar-IQ") : "";
async function showAnnTeacher() {
  EB.setPage("الإعلانات", "teacher", () => EB.showTeacher());
  const list = await EB.loadAnnouncements();
  app.innerHTML = `<div class="card">
      <h2>${ic("bell")} إعلان جديد</h2>
      <textarea class="field" id="aText" rows="3" maxlength="500" placeholder="مثلاً: امتحان الوحدة الثانية يوم الأحد"></textarea>
      <select class="field" id="aSec">${secOpts()}</select>
      <button class="primary" id="aSend">نشر الإعلان للطلاب</button><p id="aMsg"></p></div>
    <div class="sect-h"><h2>الإعلانات المنشورة</h2></div>
    ${list.length ? "" : `<div class="card muted center">لا توجد إعلانات.</div>`}
    ${list.map(a => `<div class="card"><div style="white-space:pre-wrap">${esc(a.text)}</div>
      <div class="title-row" style="margin-top:8px"><span class="muted">${a.section ? "شعبة " + esc(a.section) : "كل الشعب"} · ${dateAr(a.created)}</span>
      <button class="grey" data-del="${a.id}" style="padding:6px 12px;border-radius:10px;border:0">${ic("trash")} حذف</button></div></div>`).join("")}`;
  app.querySelector("#aSend").onclick = async e => {
    const text = app.querySelector("#aText").value.trim();
    if (!text) return;
    e.currentTarget.disabled = true;
    try { await addDoc(collection(db, "announcements"), { text, section: app.querySelector("#aSec").value, grade: G, created: serverTimestamp() }); showAnnTeacher(); }
    catch (err) { app.querySelector("#aMsg").innerHTML = `<div class="error">تعذّر النشر: ${esc(err.code)}</div>`; e.currentTarget.disabled = false; }
  };
  app.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
    if (!confirm("حذف الإعلان؟")) return;
    try { await deleteDoc(doc(db, "announcements", b.dataset.del)); showAnnTeacher(); } catch (err) { alert("تعذّر الحذف: " + err.code); }
  });
}

// ---------- الواجبات (الأستاذ) ----------
async function showHwTeacher() {
  EB.setPage("الواجبات", "teacher", () => EB.showTeacher());
  app.innerHTML = stateCard("loading", "جارٍ التحميل…");
  const units = EB.getUnits();
  const [list, res] = await Promise.all([EB.loadHomework(),
    getDocs(query(collection(db, "results"), where("kind", "==", "hw"))).then(q => q.docs.map(d => d.data())).catch(() => [])]);
  const lessonsOf = u => [...new Set((u?.quiz || []).map(q => q.lesson).filter(Boolean))].sort((a, b) => a - b);
  const due = new Date(Date.now() + 3 * 864e5).toLocaleDateString("en-CA");
  app.innerHTML = `<div class="card">
      <h2>${ic("plus")} واجب جديد</h2>
      <label>الوحدة</label><select class="field" id="hU">${units.map(u => `<option value="${u.number}">Unit ${u.number}</option>`).join("")}</select>
      <label>الدرس</label><select class="field" id="hL"></select>
      <label>عدد الأسئلة</label><input class="field en" id="hN" type="number" min="3" max="30" value="10">
      <label>الشعبة</label><select class="field" id="hS">${secOpts()}</select>
      <label>آخر موعد للحل</label><input class="field en" id="hD" type="date" value="${due}">
      <button class="primary" id="hSend">إرسال الواجب</button><p id="hMsg"></p></div>
    <div class="sect-h"><h2>الواجبات المرسلة</h2></div>
    ${list.length ? "" : `<div class="card muted center">لا توجد واجبات.</div>`}
    ${list.map(h => { const rs = res.filter(r => r.hwId === h.id);
      const avg = rs.length ? Math.round(rs.reduce((s, r) => s + (r.percent || 0), 0) / rs.length) : 0;
      return `<div class="card"><div class="title-row"><b>${esc(h.title)}</b><span class="pill">${h.section ? "شعبة " + esc(h.section) : "كل الشعب"}</span></div>
        <div class="muted">${h.qs.length} أسئلة · آخر موعد <bdi>${esc(h.due)}</bdi> · حلّه <b>${rs.length}</b> طالب${rs.length ? ` · المعدل ${EB.pct(avg)}` : ""}</div>
        ${rs.length ? `<details style="margin-top:8px"><summary class="muted">من حلّ؟</summary>${rs.sort((a, b) => b.percent - a.percent).map(r =>
          `<div class="title-row" style="padding:4px 0"><span>${esc(r.name)} <span class="muted">· ${esc(r.section)}</span></span><b>${EB.pct(r.percent)}</b></div>`).join("")}</details>` : ""}
        <button class="grey" data-del="${h.id}" style="margin-top:8px;padding:6px 12px;border-radius:10px;border:0">${ic("trash")} حذف</button></div>`; }).join("")}`;
  const fillL = () => { const u = units.find(x => x.number == app.querySelector("#hU").value);
    app.querySelector("#hL").innerHTML = `<option value="">كل الوحدة</option>` + lessonsOf(u).map(n => {
      const r = (u.reading || []).find(p => p && p.lesson === n); return `<option value="${n}">الدرس ${n}${r ? " · " + esc(r.title) : ""}</option>`; }).join(""); };
  fillL(); app.querySelector("#hU").onchange = fillL;
  app.querySelector("#hSend").onclick = async e => {
    const u = units.find(x => x.number == app.querySelector("#hU").value), L = +app.querySelector("#hL").value || 0;
    const pool = u.quiz.filter(q => !L || q.lesson === L);
    const n = Math.max(3, Math.min(30, +app.querySelector("#hN").value || 10));
    const qs = pool.slice().sort(() => Math.random() - .5).slice(0, n).map(q => ({ q: q.q, options: q.options, answer: q.answer }));
    if (!qs.length) return;
    e.currentTarget.disabled = true;
    const r = L && (u.reading || []).find(p => p && p.lesson === L);
    try { await addDoc(collection(db, "homework"), { title: `Unit ${u.number}` + (L ? ` · ${r ? r.title : "Lesson " + L}` : ""),
        unit: u.number, lesson: L, qs, section: app.querySelector("#hS").value, grade: G, due: app.querySelector("#hD").value, created: serverTimestamp() });
      showHwTeacher(); }
    catch (err) { app.querySelector("#hMsg").innerHTML = `<div class="error">تعذّر الإرسال: ${esc(err.code)}</div>`; e.currentTarget.disabled = false; }
  };
  app.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
    if (!confirm("حذف الواجب؟")) return;
    try { await deleteDoc(doc(db, "homework", b.dataset.del)); showHwTeacher(); } catch (err) { alert("تعذّر الحذف: " + err.code); }
  });
}

// ---------- إحصائيات الشعب (الأستاذ) ----------
function percentOf(p, units) {
  if (!units.length) return 0;
  return Math.round(units.reduce((s, u) => {
    const quiz = (p?.quiz || {})[u.number] || 0;
    const words = u.words.length ? u.words.filter(w => (p?.known || {})[w.en]).length / u.words.length * 100 : 0;
    return s + (quiz + words) / 2; }, 0) / units.length);
}
async function showStats(students) {
  EB.setPage("الإحصائيات", "teacher", () => EB.showTeacher());
  app.innerHTML = stateCard("loading", "جارٍ التحميل…");
  const units = EB.getUnits();
  const exams = await getDocs(query(collection(db, "results"), where("kind", "==", "exam"))).then(q => q.docs.map(d => d.data())).catch(() => []);
  const focus = (await getDocs(query(collection(db, "results"), where("kind", "==", "focus"))).then(q => q.docs.map(d => d.data())).catch(() => []))
    .filter(r => students.some(s => s.id === r.userId)).sort((a, b) => (b.at?.seconds || 0) - (a.at?.seconds || 0)).slice(0, 20);
  const week = Date.now() / 1000 - 7 * 86400;
  const st = students.filter(s => s.status === "approved").map(s => {
    const ex = exams.filter(e => e.userId === s.id);
    return { ...s, pc: percentOf(s.progress, units), xp: s.progress?.xp || 0, seen: s.lastSeen?.seconds || 0,
      exam: ex.length ? Math.max(...ex.map(e => e.percent || 0)) : null };
  });
  const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
  const ago = t => { if (!t) return "لم يدخل"; const d = Math.floor((Date.now() / 1000 - t) / 86400); return d < 1 ? "اليوم" : d === 1 ? "أمس" : `قبل ${d} أيام`; };
  const secs = SECTIONS.map(sec => { const g = st.filter(s => s.section === sec); return { sec, g,
    active: g.filter(s => s.seen > week).length, pc: avg(g.map(s => s.pc)), ex: avg(g.filter(s => s.exam !== null).map(s => s.exam)),
    exN: g.filter(s => s.exam !== null).length }; }).filter(x => x.g.length);
  const weak = st.filter(s => s.seen < week || s.pc < 20).sort((a, b) => a.seen - b.seen).slice(0, 20);
  app.innerHTML = `<div class="card hero"><div class="eyebrow">كل الشعب</div>
      <h2>${st.length} طالب مقبول</h2><div class="muted">نشِط هذا الأسبوع: ${st.filter(s => s.seen > week).length} · معدل الإنجاز ${EB.pct(avg(st.map(s => s.pc)))}</div></div>
    <div class="sect-h"><h2>حسب الشعبة</h2></div>
    <div class="ugrid">${secs.map(x => `<div class="utile" style="cursor:default">
      <span class="utop"><span class="unum">${esc(x.sec)}</span><span class="ust">${x.g.length} طالب</span></span>
      <b>معدل الإنجاز ${EB.pct(x.pc)}</b>${EB.bar(x.pc)}
      <span class="muted">نشِط الأسبوع: ${x.active}/${x.g.length}</span>
      <span class="muted">الامتحان الشامل: ${x.exN ? EB.pct(x.ex) + ` (${x.exN})` : "—"}</span></div>`).join("")}</div>
    <div class="sect-h"><h2>يحتاجون متابعة</h2><span class="muted">غائب أسبوع أو إنجاز قليل</span></div>
    <div class="card plist">${weak.length ? weak.map(s => `<div class="prow" style="display:block">
      <div class="title-row"><b>${esc(s.name)} <span class="muted">· ${esc(s.section)}</span></b><span class="pct en">${s.pc}%</span></div>
      <div class="pmeta"><span>آخر دخول: <b>${ago(s.seen)}</b></span><span>النقاط: <b class="en">${s.xp}</b></span></div></div>`).join("")
      : `<div class="muted center" style="padding:12px">كل الطلاب بخير 👏</div>`}</div>
    ${focus.length ? `<div class="sect-h"><h2>آخر الامتحانات المركّزة</h2></div>
    <div class="card plist">${focus.map(r => `<div class="prow" style="display:block">
      <div class="title-row"><b>${esc(r.name)} <span class="muted">· ${esc(r.section)}</span></b><span class="pct en">${Number(r.percent) || 0}%</span></div>
      <div class="pmeta"><span>${esc(r.title || "الامتحان المركّز")}</span><span>صح <bdi>${Number(r.score) || 0}</bdi> من <bdi>${Number(r.total) || 0}</bdi></span><span>${ago(r.at?.seconds || 0)}</span></div></div>`).join("")}</div>` : ""}
    <div class="sect-h"><h2>الأوائل</h2></div>
    <div class="card plist">${st.slice().sort((a, b) => b.pc - a.pc || b.xp - a.xp).slice(0, 10).map((s, i) => `<div class="prow">
      <span class="unum">${i + 1}</span><div class="pmid"><div class="title-row"><b>${esc(s.name)} <span class="muted">· ${esc(s.section)}</span></b><span class="pct en">${s.pc}%</span></div>
      <div class="pmeta"><span>الامتحان الشامل: <b>${s.exam === null ? "—" : EB.pct(s.exam)}</b></span><span>آخر دخول: <b>${ago(s.seen)}</b></span></div></div></div>`).join("")}</div>`;
}

// =====================================================
//  الحضور والغياب + كشف الدرجات (الأستاذ فقط)
//  attendance/{شعبة}_{تاريخ}: { section, date, marks: { uid: "a" غائب | "e" مجاز } }
//  grades/{uid}: { name, section, marks: { s1m1: {l,r,s,w}, ... } }
// =====================================================
const EXAMS = [
  ["s1m1", "الشهر الأول", "الفصل الأول"], ["s1m2", "الشهر الثاني", "الفصل الأول"],
  ["mid", "نصف السنة", ""],
  ["s2m1", "الشهر الأول", "الفصل الثاني"], ["s2m2", "الشهر الثاني", "الفصل الثاني"]];
const PARTS = [["l", "Listening", 10], ["r", "Reading", 5], ["s", "Speaking", 5], ["w", "تحريري", 80]];
const examName = k => { const e = EXAMS.find(x => x[0] === k); return e[1] + (e[2] ? " – " + e[2] : ""); };
const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
let gSec = "", gExam = "s1m1", gView = "enter", attDate = "";

async function sectionStudents(sec) {
  const all = (await getDocs(collection(db, "users"))).docs.map(d => ({ id: d.id, ...d.data() }));
  return all.filter(s => s.status === "approved" && s.section === sec && sameGrade(s))
            .sort((a, b) => a.name.localeCompare(b.name, "ar"));
}
const secPicker = (sel, id) => `<select class="field" id="${id}"><option value="">— اختر الشعبة —</option>
  ${SECTIONS.map(s => `<option value="${s}" ${s === sel ? "selected" : ""}>شعبة ${s}</option>`).join("")}</select>`;

// ---------- الحضور والغياب ----------
async function showAttendance() {
  EB.setPage("الحضور والغياب", "teacher", () => EB.showTeacher());
  attDate = attDate || todayISO();
  app.innerHTML = `<div class="card">${secPicker(gSec, "aSecP")}
    <label>التاريخ</label><input type="date" class="field" id="aDate" value="${attDate}" max="${todayISO()}"></div>
    <div id="attBox"></div>`;
  app.querySelector("#aSecP").onchange = e => { gSec = e.target.value; showAttendance(); };
  app.querySelector("#aDate").onchange = e => { attDate = e.target.value || todayISO(); showAttendance(); };
  const box = app.querySelector("#attBox");
  if (!gSec) { box.innerHTML = stateCard("empty", "اختر الشعبة حتى تسجّل الغياب.", "list"); return; }
  box.innerHTML = stateCard("loading", "جارٍ التحميل…");
  let st, marks = {}, history = [];
  try {
    st = await sectionStudents(gSec);
    const d = await getDoc(doc(db, "attendance", gid(`${gSec}_${attDate}`)));
    if (d.exists()) marks = { ...(d.data().marks || {}) };
    history = (await getDocs(query(collection(db, "attendance"), where("section", "==", gSec)))).docs.map(x => x.data()).filter(sameGrade);
  } catch (e) { box.innerHTML = `<div class="error">تعذّر التحميل: ${esc(e.code)}. تأكد أن قواعد Firebase الجديدة منشورة.</div>`; return; }
  if (!st.length) { box.innerHTML = stateCard("empty", "لا يوجد طلاب مقبولون في هذه الشعبة.", "list"); return; }
  const LBL = { p: "حاضر", a: "غائب", e: "مجاز" };
  const row = s => { const m = marks[s.id] || "p";
    return `<div class="prow" data-id="${s.id}"><div class="pmid"><b>${esc(s.name)}</b></div>
      <div style="display:flex;gap:4px">${["p", "a", "e"].map(k => `<button data-k="${k}" class="${m === k ? "primary" : "secondary"}"
        style="padding:6px 10px;width:auto;margin:0;font-size:13px">${LBL[k]}</button>`).join("")}</div></div>`; };
  const count = () => { const v = Object.values(marks); return `غائب ${v.filter(x => x === "a").length} · مجاز ${v.filter(x => x === "e").length} · حاضر ${st.length - v.length}`; };
  // تقرير الغيابات لكل طالب من كل الأيام المسجّلة
  const tot = id => history.filter(h => h.date !== attDate).reduce((t, h) => {
    const m = (h.marks || {})[id]; if (m === "a") t.a++; if (m === "e") t.e++; return t; }, { a: 0, e: 0 });
  box.innerHTML = `<div class="card"><div class="title-row"><b>شعبة ${esc(gSec)} · ${esc(attDate)}</b><span class="muted" id="aCnt">${count()}</span></div>
      <div class="plist">${st.map(row).join("")}</div>
      <button class="primary" id="aSave">حفظ الغياب</button><p id="aMsg"></p></div>
    <div class="sect-h"><h2>تقرير الغيابات</h2><span class="muted">${history.length} يوم مسجّل</span></div>
    <div class="card plist">${st.map(s => ({ s, t: tot(s.id) })).map(x => { if (marks[x.s.id] === "a") x.t.a++; if (marks[x.s.id] === "e") x.t.e++; return x; })
      .sort((a, b) => b.t.a - a.t.a).map(x => `<div class="prow"><div class="pmid"><b>${esc(x.s.name)}</b></div>
      <span class="${x.t.a >= 5 ? "pill gold" : "muted"}">غياب ${x.t.a}${x.t.e ? ` · مجاز ${x.t.e}` : ""}</span></div>`).join("")}</div>`;
  box.querySelectorAll(".prow[data-id] [data-k]").forEach(b => b.onclick = () => {
    const id = b.closest(".prow").dataset.id;
    if (b.dataset.k === "p") delete marks[id]; else marks[id] = b.dataset.k;
    b.parentElement.querySelectorAll("button").forEach(x => x.className = x === b ? "primary" : "secondary");
    box.querySelector("#aCnt").textContent = count();
  });
  box.querySelector("#aSave").onclick = async e => {
    const msg = box.querySelector("#aMsg"); e.currentTarget.disabled = true;
    try {
      await setDoc(doc(db, "attendance", gid(`${gSec}_${attDate}`)), { section: gSec, grade: G, date: attDate, marks, at: serverTimestamp() });
      msg.innerHTML = `<div class="ok" style="padding:10px;border-radius:10px">${ic("check")} تم حفظ غياب ${esc(attDate)}.</div>`;
      setTimeout(showAttendance, 900);
    } catch (err) { msg.innerHTML = `<div class="error">تعذّر الحفظ: ${esc(err.code)}</div>`; e.currentTarget.disabled = false; }
  };
}

// ---------- كشف الدرجات ----------
const examTotal = m => m && PARTS.some(([k]) => m[k] !== undefined && m[k] !== "")
  ? PARTS.reduce((t, [k]) => t + (Number(m[k]) || 0), 0) : null;
const avgOf = a => { const v = a.filter(x => x !== null); return v.length ? Math.round(v.reduce((x, y) => x + y, 0) / v.length) : null; };
function kashfRow(g) {
  const t = k => examTotal((g?.marks || {})[k]);
  const s1 = avgOf([t("s1m1"), t("s1m2")]), mid = t("mid"), s2 = avgOf([t("s2m1"), t("s2m2")]);
  return { cells: [t("s1m1"), t("s1m2"), s1, mid, t("s2m1"), t("s2m2"), s2], year: avgOf([s1, mid, s2]) };
}
const KASHF_HEAD = ["الشهر الأول", "الشهر الثاني", "معدل الفصل الأول", "نصف السنة", "الشهر الأول", "الشهر الثاني", "معدل الفصل الثاني", "السعي السنوي"];

async function showGrades() {
  EB.setPage("كشف الدرجات", "teacher", () => EB.showTeacher());
  app.innerHTML = `<div class="tabs">
      <button data-v="enter" class="${gView === "enter" ? "active" : ""}">إدخال الدرجات</button>
      <button data-v="kashf" class="${gView === "kashf" ? "active" : ""}">الكشف</button>
      <button data-v="import" class="${gView === "import" ? "active" : ""}">استيراد الفصل الأول</button></div>
    ${gView === "import" ? "" : `<div class="card">${secPicker(gSec, "gSecP")}
      ${gView === "enter" ? `<select class="field" id="gExamP">${EXAMS.map(([k]) => `<option value="${k}" ${k === gExam ? "selected" : ""}>${examName(k)}</option>`).join("")}</select>` : ""}</div>`}
    <div id="gBox"></div>`;
  app.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { gView = b.dataset.v; showGrades(); });
  const box = app.querySelector("#gBox");
  if (gView === "import") return gradesImport(box);
  app.querySelector("#gSecP").onchange = e => { gSec = e.target.value; showGrades(); };
  const ex = app.querySelector("#gExamP"); if (ex) ex.onchange = e => { gExam = e.target.value; showGrades(); };
  if (!gSec) { box.innerHTML = stateCard("empty", "اختر الشعبة.", "list"); return; }
  box.innerHTML = stateCard("loading", "جارٍ التحميل…");
  let st, grades = {};
  try {
    st = await sectionStudents(gSec);
    (await getDocs(query(collection(db, "grades"), where("section", "==", gSec)))).docs.forEach(d => grades[d.id] = d.data());
  } catch (e) { box.innerHTML = `<div class="error">تعذّر التحميل: ${esc(e.code)}. تأكد أن قواعد Firebase الجديدة منشورة.</div>`; return; }
  if (!st.length) { box.innerHTML = stateCard("empty", "لا يوجد طلاب مقبولون في هذه الشعبة.", "list"); return; }
  if (gView === "enter") return gradesEntry(box, st, grades);
  gradesKashf(box, st, grades);
}

// ---------- استيراد درجات الفصل الأول من سجل المدرسة (مرة وحدة) ----------
// شهر 1: تفصيل Listening/Reading/Speaking/تحريري كامل من الإكسل.
// شهر 2: بالسجل رقم مجمّع بس (لا يوجد تفصيل)، فينحط كامل بحقل "تحريري" والباقي صفر —
// المجموع والمعدلات تطلع صح بالكشف، بس بدون تفصيل Listening/Reading/Speaking لشهر 2.
const normName = s => String(s || "").trim()
  .replace(/[\u064B-\u0652\u0640]/g, "")           // تشكيل وتطويل
  .replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
  .replace(/\s+/g, " ");

async function gradesImport(box) {
  box.innerHTML = stateCard("loading", "جارٍ المطابقة مع الطلاب الموجودين بالتطبيق…");
  let matched = [], unmatched = [];
  try {
    for (const sec of SECTIONS) {
      const st = await sectionStudents(sec);
      const byName = new Map(st.map(s => [normName(s.name), s]));
      GRADES_IMPORT_S1.filter(r => r.c === sec).forEach(r => {
        const s = byName.get(normName(r.n));
        if (s) matched.push({ s, r }); else unmatched.push(r);
      });
    }
  } catch (e) { box.innerHTML = `<div class="error">تعذّر التحميل: ${esc(e.code)}</div>`; return; }
  box.innerHTML = `<div class="card">
      <div class="muted" style="margin-bottom:6px">من ملف سجل المدرسة (${GRADES_IMPORT_S1.length} طالب) — شهر 1 وشهر 2 للفصل الأول فقط.</div>
      <div><b>${matched.length}</b> موجودين بالتطبيق وراح تنحط لهم الدرجات.</div>
      <div class="muted">${unmatched.length} غير موجودين بالتطبيق (تم تجاوزهم تلقائياً).</div>
      ${unmatched.length ? `<details style="margin-top:8px"><summary class="muted">عرض الأسماء غير الموجودة</summary>
        <div class="muted" style="font-size:12.5px;margin-top:6px">${unmatched.map(r => `شعبة ${esc(r.c)} — ${esc(r.n)}`).join("<br>")}</div></details>` : ""}
      <button class="primary" id="gImpGo" style="margin-top:10px" ${matched.length ? "" : "disabled"}>${ic("check")} تنفيذ الاستيراد لـ ${matched.length} طالب</button>
      <p id="gImpMsg"></p></div>`;
  box.querySelector("#gImpGo").onclick = async e => {
    e.currentTarget.disabled = true;
    const msg = box.querySelector("#gImpMsg");
    msg.textContent = "⏳ جارٍ الحفظ…";
    try {
      for (let i = 0; i < matched.length; i += 400) {
        const batch = writeBatch(db);
        matched.slice(i, i + 400).forEach(({ s, r }) => {
          const marks = {};
          if (r.m1) marks.s1m1 = r.m1;
          if (r.m2 != null) marks.s1m2 = { l: 0, r: 0, s: 0, w: r.m2 };
          batch.set(doc(db, "grades", s.id), { name: s.name, section: s.section, grade: G, marks, updated: serverTimestamp() }, { merge: true });
        });
        await batch.commit();
      }
      msg.innerHTML = `<div class="ok" style="padding:10px;border-radius:10px">${ic("check")} تم استيراد درجات ${matched.length} طالب.</div>`;
    } catch (err) { msg.innerHTML = `<div class="error">تعذّر الحفظ: ${esc(err.code)}</div>`; e.currentTarget.disabled = false; }
  };
}

function gradesEntry(box, st, grades) {
  const inp = (s, k, max) => { const v = (grades[s.id]?.marks?.[gExam] || {})[k];
    return `<input class="field en" type="number" inputmode="numeric" min="0" max="${max}" data-k="${k}" data-max="${max}"
      value="${v ?? ""}" style="margin:0;padding:8px 4px;text-align:center">`; };
  box.innerHTML = `<div class="card"><div class="muted" style="margin-bottom:6px">${examName(gExam)} · شعبة ${esc(gSec)}</div>
    <div style="overflow-x:auto"><table class="gtab"><thead><tr><th>الطالب</th>${PARTS.map(([, n, m]) => `<th>${n}<br><span class="muted en">${m}</span></th>`).join("")}<th>المجموع</th></tr></thead>
    <tbody>${st.map(s => `<tr data-id="${s.id}"><td class="gname">${esc(s.name)}</td>${PARTS.map(([k, , m]) => `<td>${inp(s, k, m)}</td>`).join("")}<td class="gsum en"></td></tr>`).join("")}</tbody></table></div>
    <button class="primary" id="gSave">حفظ الدرجات</button><p id="gMsg"></p></div>`;
  const sum = tr => { const ins = [...tr.querySelectorAll("input")];
    const any = ins.some(i => i.value !== "");
    tr.querySelector(".gsum").textContent = any ? ins.reduce((t, i) => t + (Number(i.value) || 0), 0) : "—"; };
  box.querySelectorAll("tbody tr").forEach(tr => { sum(tr); tr.querySelectorAll("input").forEach(i => i.oninput = () => {
    i.style.outline = Number(i.value) > Number(i.dataset.max) || Number(i.value) < 0 ? "2px solid #c0392b" : ""; sum(tr); }); });
  box.querySelector("#gSave").onclick = async e => {
    const msg = box.querySelector("#gMsg");
    const bad = [...box.querySelectorAll("input")].find(i => i.value !== "" && (Number(i.value) > Number(i.dataset.max) || Number(i.value) < 0));
    if (bad) { msg.innerHTML = `<div class="error">في درجة أكبر من الحد (${bad.dataset.max}). صحّح المربع الأحمر.</div>`; bad.focus(); return; }
    e.currentTarget.disabled = true;
    try {
      const batch = writeBatch(db);
      box.querySelectorAll("tbody tr").forEach(tr => {
        const s = st.find(x => x.id === tr.dataset.id), m = {};
        tr.querySelectorAll("input").forEach(i => { if (i.value !== "") m[i.dataset.k] = Number(i.value); });
        batch.set(doc(db, "grades", s.id), { name: s.name, section: s.section, grade: G, marks: { [gExam]: m }, updated: serverTimestamp() }, { merge: true });
      });
      await batch.commit();
      msg.innerHTML = `<div class="ok" style="padding:10px;border-radius:10px">${ic("check")} تم حفظ درجات ${examName(gExam)}.</div>`;
    } catch (err) { msg.innerHTML = `<div class="error">تعذّر الحفظ: ${esc(err.code)}</div>`; }
    e.currentTarget.disabled = false;
  };
}

function gradesKashf(box, st, grades) {
  const rows = st.map(s => ({ s, ...kashfRow(grades[s.id]) }));
  const cell = v => v === null ? "—" : v;
  const tableHtml = `<table class="gtab"><thead>
      <tr><th rowspan="2">ت</th><th rowspan="2">اسم الطالب</th><th colspan="3">الفصل الأول</th><th rowspan="2">نصف السنة</th><th colspan="3">الفصل الثاني</th><th rowspan="2">السعي السنوي</th></tr>
      <tr><th>شهر 1</th><th>شهر 2</th><th>المعدل</th><th>شهر 1</th><th>شهر 2</th><th>المعدل</th></tr></thead>
    <tbody>${rows.map((r, i) => `<tr><td>${i + 1}</td><td class="gname">${esc(r.s.name)}</td>${r.cells.map(v => `<td class="en${v !== null && v < 50 ? " glow" : ""}">${cell(v)}</td>`).join("")}
      <td class="en"><b>${cell(r.year)}</b></td></tr>`).join("")}</tbody></table>`;
  box.innerHTML = `<div class="card"><div style="overflow-x:auto">${tableHtml}</div>
    <div class="muted" style="font-size:12.5px;margin:8px 0">كل امتحان من 100 (Listening 10 · Reading 5 · Speaking 5 · تحريري 80). المعدلات والسعي تُحسب تلقائياً. الأحمر = أقل من 50.</div>
    <div style="display:flex;gap:8px"><button class="primary" id="kPdf">${ic("install")} PDF</button><button class="secondary" id="kXls">${ic("install")} Excel</button></div>
    <p id="kMsg"></p></div>`;
  box.querySelector("#kXls").onclick = () => {
    const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["ت", "اسم الطالب", "شهر 1 – ف1", "شهر 2 – ف1", "معدل الفصل الأول", "نصف السنة", "شهر 1 – ف2", "شهر 2 – ف2", "معدل الفصل الثاني", "السعي السنوي"];
    const lines = [head.map(q).join(","), ...rows.map((r, i) => [i + 1, r.s.name, ...r.cells, r.year].map(v => q(v ?? "")).join(","))];
    const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    EB.saveFile(blob, `كشف درجات - شعبة ${gSec}.csv`);
  };
  box.querySelector("#kPdf").onclick = async e => {
    const msg = box.querySelector("#kMsg"); e.currentTarget.disabled = true;
    try {
      await EB.htmlPdf(`<h3 style="margin:0 0 10px">كشف درجات اللغة الإنكليزية · ${GRADES[G]} · شعبة ${esc(gSec)}</h3>${tableHtml}`,
        `كشف درجات - شعبة ${gSec}.pdf`, t => msg.textContent = t);
      msg.textContent = "";
    } catch (err) { msg.innerHTML = `<div class="error">${esc(err.message)}</div>`; }
    e.currentTarget.disabled = false;
  };
}

// =====================================================
//  مشاكل الطلاب: كل خطأ صار عند طالب، مجمّع حسب الطالب، وزر «تم الحل»
// =====================================================
async function showProblems() {
  EB.setPage("مشاكل الطلاب", "teacher", () => EB.showTeacher());
  app.innerHTML = stateCard("loading", "جارٍ التحميل…");
  let list;
  try { list = (await getDocs(collection(db, "problems"))).docs.map(d => ({ id: d.id, ...d.data() })); }
  catch (e) { app.innerHTML = `<div class="error">تعذّر التحميل: ${esc(e.code)}. تأكد أن قواعد Firebase الجديدة منشورة.</div>`; return; }
  if (!list.length) { app.innerHTML = stateCard("empty", "ماكو مشاكل هسه. أي خطأ يصير عند طالب يطلع هنا.", "check"); return; }
  const by = {};
  list.forEach(p => (by[p.uid] = by[p.uid] || []).push(p));
  const groups = Object.values(by).sort((a, b) => Math.max(...b.map(p => p.when || 0)) - Math.max(...a.map(p => p.when || 0)));
  const when = t => t ? new Date(t).toLocaleString("ar-IQ", { day: "numeric", month: "numeric", hour: "numeric", minute: "2-digit" }) : "";
  const KIND = { student: "كتبها الطالب", shown: "ظهرت للطالب", load: "ملف ما تحمّل", error: "خطأ برمجي", boot: "التطبيق ما اشتغل" };
  app.innerHTML = `<p class="muted">${list.length} مشكلة عند ${groups.length} ${groups.length === 1 ? "طالب" : "طلاب"}. اضغط «تم الحل» بعد ما تحلها حتى تنشال من القائمة.</p>` +
    groups.map(g => { g.sort((a, b) => (b.when || 0) - (a.when || 0)); const s = g[0];
      return `<div class="card" data-uid="${esc(s.uid)}"><div class="title-row"><b>${esc(s.name || "طالب")}</b>
        <span class="muted">${s.section ? "شعبة " + esc(s.section) + " · " : ""}${esc(s.device || "")}</span></div>
        ${g.map(p => `<div class="prow" data-id="${p.id}"><div class="pmid">
          <div class="${p.kind === "student" ? "" : "en"}" style="font-size:13.5px;word-break:break-word">${esc(p.msg)}</div>
          <div class="muted" style="font-size:12px">${KIND[p.kind] || p.kind} · ${esc(p.where || "")} · ${when(p.when)} · ${esc(p.v || "")}</div></div>
          <button class="grey" data-done style="width:auto;margin:0;padding:6px 10px;font-size:12.5px">${ic("check")} تم الحل</button></div>`).join("")}
        ${g.length > 1 ? `<button class="secondary" data-all style="margin-top:8px">حل كل مشاكل ${esc((s.name || "").split(/\s+/)[0])}</button>` : ""}</div>`; }).join("");
  const del = async ids => { for (const id of ids) await deleteDoc(doc(db, "problems", id)).catch(() => {}); };
  app.querySelectorAll("[data-done]").forEach(b => b.onclick = async () => {
    const r = b.closest(".prow"); b.disabled = true; await del([r.dataset.id]); r.remove();
  });
  app.querySelectorAll("[data-all]").forEach(b => b.onclick = async () => {
    const c = b.closest(".card"); b.disabled = true; await del([...c.querySelectorAll(".prow")].map(r => r.dataset.id)); c.remove();
  });
}

// تصحيح كتابات الطلاب (مثل Busuu: الطالب يكتب والأستاذ يصحّح)
let wrFilter = "pending";
async function showWritings() {
  EB.setPage("كتابات الطلاب", "teacher", () => EB.showTeacher());
  app.innerHTML = stateCard("loading", "جارٍ التحميل…");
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
      <button class="secondary" data-a="ai" style="margin:8px 0">🤖 تصحيح أولي بالذكاء الاصطناعي</button>
      <div class="muted ai-note" style="font-size:12.5px"></div>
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
    div.querySelector("[data-a=ai]").onclick = async e => {
      const btn = e.currentTarget, note = div.querySelector(".ai-note");
      if (!window.AJAI) { note.textContent = "الذكاء الاصطناعي ما اشتغل. حدّث الصفحة."; return; }
      btn.disabled = true; btn.textContent = "⏳ جارٍ التصحيح…";
      try {
        const t = await window.AJAI.ask(`صحّح كتابة طالب سادس إعدادي.\nالموضوع: ${w.prompt || ""}\nكتابة الطالب:\n${w.text}\n\n` +
          `أرجع JSON فقط بدون أي نص آخر، بهذا الشكل: {"correction": "النص بعد تصحيح الأخطاء فقط مع الحفاظ على أسلوب الطالب", "comment": "ملاحظة قصيرة للطالب بالعربي عن أهم أخطائه (أقل من 250 حرف)", "stars": رقم من 1 إلى 5}`);
        const j = JSON.parse(t.replace(/^```(json)?|```$/gm, "").trim());
        if (j.correction) div.querySelector("textarea").value = String(j.correction).slice(0, 2000);
        if (j.comment) div.querySelector("input").value = String(j.comment).slice(0, 300);
        if (j.stars >= 1 && j.stars <= 5) div.querySelector(`[data-s="${Math.round(j.stars)}"]`).click();
        note.textContent = "هذا اقتراح من الذكاء الاصطناعي. راجعه وعدّل عليه قبل ما تضغط حفظ التصحيح.";
      } catch (err) { console.error(err); note.textContent = "تعذّر التصحيح التلقائي هسه. حاول مرة ثانية."; }
      btn.disabled = false; btn.textContent = "🤖 تصحيح أولي بالذكاء الاصطناعي";
    };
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
async function uploadActivity(file) {
  const msg = app.querySelector("#actmsg");
  if (!file) return;
  try {
    const list = JSON.parse(await file.text());
    const units = Array.isArray(list) ? list : [list];
    let n = 0;
    for (const a of units) {
      if (!a.unit || !a.lessons) continue;
      await setDoc(doc(db, "activity", gid("unit-" + a.unit)), { unit: a.unit, data: JSON.stringify(a), updated: serverTimestamp() });
      msg.textContent = `⏳ رفع نشاط الوحدة ${a.unit}…`; n++;
    }
    msg.innerHTML = `<div class="ok" style="padding:10px;border-radius:10px">${ic("check")} تم رفع نشاط ${n} وحدات.</div>`;
  } catch (e) { msg.innerHTML = `<div class="error">تعذّر الرفع: ${esc(e.message || e.code)}</div>`; }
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
    await setDoc(doc(db, "bookPages", gid("dict")), { map, updated: serverTimestamp() });
    msg.innerHTML = `<div class="ok" style="padding:10px;border-radius:10px">${ic("check")} تم تجهيز القاموس: ${Object.keys(map).length} كلمة.</div>`;
  } catch (e) {
    msg.innerHTML = `<div class="error">تعذّر التجهيز: ${esc(e.message || e.code)}. تأكد من الإنترنت وحاول مرة ثانية.</div>`;
  }
}

// يرفع ملف notes.json (شرح الملازم: صور الصفحات + أشكال القواعد) إلى Firebase
async function uploadNotes(files) {
  const msg = app.querySelector("#notesmsg");
  if (!files.length) return;
  let pagesN = 0, unitsN = 0;
  try {
    for (const file of files) {
      msg.textContent = `⏳ جارٍ قراءة ${file.name}…`;
      const data = JSON.parse(await file.text());
      if (data.type !== "aj-notes" || !Array.isArray(data.pages)) throw new Error(file.name + " ليس ملف شرح الملازم");
      let k = 0;
      for (const pg of data.pages) {
        await setDoc(doc(db, "bookPages", gid(pg.id)), { img: pg.img });
        msg.textContent = `⏳ ${file.name}: جارٍ رفع الصفحات… ${++k} / ${data.pages.length}`;
      }
      for (const [u, list] of Object.entries(data.units)) {
        let all = list;
        // ملزمة إضافية (mode: "add"): تنضاف بجانب الشرح الموجود بدل ما تمسحه
        if (data.mode === "add") {
          const old = await getDocFromServer(doc(db, "bookPages", gid("notes-u" + u))).catch(() => null);
          const prev = old && old.exists() ? JSON.parse(old.data().data) : [];
          all = prev.filter(p => p.src !== data.src).concat(list);
        }
        await setDoc(doc(db, "bookPages", gid("notes-u" + u)), { data: JSON.stringify(all), updated: serverTimestamp() });
      }
      pagesN += data.pages.length; unitsN += Object.keys(data.units).length;
    }
    msg.innerHTML = `<div class="ok" style="padding:10px;border-radius:10px">${ic("check")} تم رفع شرح ${unitsN} وحدات (${pagesN} صفحة).</div>`;
  } catch (e) { msg.innerHTML = `<div class="error">تعذّر الرفع: ${esc(e.message || e.code)}</div>`; }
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
      await setDoc(doc(db, "bookPages", gid(pg.id)), { unit: pg.unit, page: pg.page, img: pg.img, blocks: pg.blocks || [] });
      msg.textContent = `⏳ جارٍ رفع الصفحات… ${++k} / ${data.pages.length}`;
    }
    await setDoc(doc(db, "bookPages", gid("index")), { units: data.index });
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
      await setDoc(doc(db, "content", gid("unit-" + u.number)), { number: u.number, data: JSON.stringify(u) });
    }
    // نعيد تحميل كل الوحدات (حتى لا تختفي الوحدات التي لم تكن في الملف)
    const snap = await getDocs(collection(db, "content"));
    const mine = new RegExp("^" + gid("unit-") + "\\d+$");
    const all = snap.docs.filter(d => mine.test(d.id)).map(d => JSON.parse(d.data().data)).sort((a, b) => a.number - b.number);
    EB.setUnits(all);
    localStorage.setItem(cacheKey(), JSON.stringify(all));
    msg.innerHTML = `<div class="ok" style="padding:10px;border-radius:10px">${ic("check")} تم رفع ${units.length} وحدات.</div>`;
  } catch (e) {
    msg.innerHTML = `<div class="error">تعذّر الرفع: ${esc(e.message || e.code)}</div>`;
  }
}

// كل صفحة للأستاذ تنحفظ بسجل الرجوع والتقدم
showAnnTeacher = EB.track(showAnnTeacher); showHwTeacher = EB.track(showHwTeacher); showStats = EB.track(showStats);
showAttendance = EB.track(showAttendance); showProblems = EB.track(showProblems); showGrades = EB.track(showGrades); showWritings = EB.track(showWritings);
EB.showTeacher = EB.track(EB.showTeacher);
