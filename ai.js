// =====================================================
//  الذكاء الاصطناعي (Gemini عبر Firebase AI Logic)
//  تطبيق Firebase منفصل بنسخة أحدث، محمي بـ App Check (reCAPTCHA)
//  الاستعمال من app.js:  await window.AJAI.ask(prompt, system)
// =====================================================
import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app-check.js";
import { getAI, getGenerativeModel, GoogleAIBackend } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-ai.js";

const SITE_KEY = "6Lf-qUEuAAAAAMfGqW-nyamTvzD7fKNFgCXl54-y";
let model = null;

function setup() {
  if (model) return model;
  const app = initializeApp(firebaseConfig, "aj-ai");
  initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(SITE_KEY), isTokenAutoRefreshEnabled: true });
  const ai = getAI(app, { backend: new GoogleAIBackend() });
  model = getGenerativeModel(ai, {
    model: "gemini-3.5-flash-lite",
    systemInstruction:
      "أنت مساعد تعليمي في تطبيق AJ English لطلاب السادس الإعدادي في العراق (منهج English for Iraq). " +
      "اكتب بالعربية الفصحى البسيطة القريبة من اللهجة العراقية، واكتب الأمثلة والكلمات الإنكليزية بالإنكليزي. " +
      "كن قصيراً وواضحاً ومشجّعاً. لا تخرج عن تعليم اللغة الإنكليزية ومنهج السادس الإعدادي.",
    generationConfig: { maxOutputTokens: 700, temperature: 0.4 }
  });
  return model;
}

window.AJAI = {
  async ask(prompt) {
    const r = await setup().generateContent(prompt);
    return r.response.text().trim();
  },
  // محادثة: history = [{ role: "user" | "model", text }]
  async chat(history, message) {
    const chat = setup().startChat({ history: history.map(h => ({ role: h.role, parts: [{ text: h.text }] })) });
    const r = await chat.sendMessage(message);
    return r.response.text().trim();
  }
};
