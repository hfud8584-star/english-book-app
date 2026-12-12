// =====================================================
//  إعدادات Firebase — منسوخة من موقع Firebase (Project settings ← Your apps)
//  هذه البيانات ليست سرّية؛ الحماية الحقيقية في قواعد firestore.rules و App Check
// =====================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-check.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import "./protect.js";   // حماية المحتوى للطلاب

export const firebaseConfig = {
  apiKey: "AIzaSyD6mGuEytIVIAAx-lCyKkQFMJ4YiDvReQM",
  authDomain: "english-book-72f52.firebaseapp.com",
  projectId: "english-book-72f52",
  storageBucket: "english-book-72f52.firebasestorage.app",
  messagingSenderId: "106249967215",
  appId: "1:106249967215:web:9b63f71b5c4e1459af5f9a"
};

// =====================================================
//  App Check: يسمح لتطبيق AJ English فقط بالوصول لقاعدة البيانات وتسجيل الدخول
//  نفس مفتاح reCAPTCHA Enterprise المستعمل في ai.js
//  ننشئ نسخ Firebase هنا أولاً، فلما يستدعي auth.js و sullam.html الدالة initializeApp
//  بنفس الإعدادات يرجع لهم نفس النسخة المحمية
//  للتجربة على الكمبيوتر: افتح الرابط مع ?appcheck-debug مرة وحدة، وانسخ الرمز
//  اللي يطلع في Console وأضفه في Firebase ← App Check ← Manage debug tokens
// =====================================================
const APPCHECK_SITE_KEY = "6Lf-qUEuAAAAAMfGqW-nyamTvzD7fKNFgCXl54-y";
try {
  if (location.search.includes("appcheck-debug")) localStorage.setItem("aj-appcheck-debug", "1");
  if (localStorage.getItem("aj-appcheck-debug")) self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
} catch (e) {}

function protectApp(fbApp) {
  try {
    initializeAppCheck(fbApp, { provider: new ReCaptchaEnterpriseProvider(APPCHECK_SITE_KEY), isTokenAutoRefreshEnabled: true });
  } catch (e) { console.warn("App Check ما اشتغل", e); }
  return fbApp;
}
const mainApp = protectApp(initializeApp(firebaseConfig));
protectApp(initializeApp(firebaseConfig, "creator"));   // نسخة إنشاء حسابات الطلاب في auth.js

// علامة مائية ومنع النسخ: لحسابات الطلاب (اسم مستخدم) فقط، وليس للأستاذ
const STUDENT_DOMAIN = "@users.english-book.app";
onAuthStateChanged(getAuth(mainApp), user => {
  if (!window.AJProtect) return;
  const mail = (user && user.email) || "";
  if (mail.endsWith(STUDENT_DOMAIN)) AJProtect.start("AJ English · " + mail.replace(STUDENT_DOMAIN, ""));
  else AJProtect.stop();
});
