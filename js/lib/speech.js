// طبقة النطق — اليوم Web Speech API (SpeechSynthesis) مجانًا وبلا مفاتيح.
// مصمّمة كواجهة بسيطة يمكن لاحقًا توصيلها بملفات صوت بشرية أو خدمة TTS أفضل
// (يكفي تعديل هذا الملف فقط).
//
// تحسين موثوقية مؤقت (ضمن المحرّك الحيّ، ريثما تُعتمد ملفات الصوت المولّدة مسبقًا):
//   • لا نُلغي النطق إلا إذا كان هناك نطق جارٍ/منتظر — لتفادي سباق cancel→speak
//     المعروف الذي يُسقط النطق أحيانًا عند الضغط اليدوي.
//   • resume() قبل التشغيل لمعالجة علّة توقّف المحرّك في Chrome.
//   • إعادة محاولة واحدة عند فشل غير مقصود (synthesis-failed / audio-busy …).
//   • محاولة تحميل الأصوات مبكرًا، مع اختيار الصوت عند أول نطق إن لزم.

let cachedVoice = null;

// سرعة النطق التعليمية الموحّدة للكلمات والجمل — أبطأ قليلًا من الطبيعي (1.0)
// لتوضيح النطق للمبتدئ، دون بطء مصطنع مزعج. مصدر واحد لكل مواضع النطق.
const SPEECH_RATE = 0.75;

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function pickEnglishVoice() {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  // نُفضّل صوتًا إنجليزيًا (US ثم أي en) لوضوح المبتدئ.
  return (
    voices.find((v) => /en[-_]US/i.test(v.lang)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    null
  );
}

function ensureVoice() {
  if (!cachedVoice) cachedVoice = pickEnglishVoice();
  return cachedVoice;
}

// أصوات المتصفح قد تُحمّل بشكل غير متزامن.
if (isSpeechSupported()) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = pickEnglishVoice();
  };
  // محاولة مبكرة لتحفيز تحميل قائمة الأصوات.
  try {
    window.speechSynthesis.getVoices();
  } catch {
    /* تجاهل */
  }
}

function buildUtterance(text, rate) {
  const utter = new SpeechSynthesisUtterance(text);
  const voice = ensureVoice();
  if (voice) utter.voice = voice;
  utter.lang = (voice && voice.lang) || 'en-US';
  utter.rate = rate;
  utter.pitch = 1;
  return utter;
}

// نطق نص إنجليزي بسرعة مناسبة للمبتدئ.
// ملاحظة: التنفيذ متزامن داخل نقرة المستخدم (لا setTimeout) للحفاظ على سماح التشغيل في iOS.
export function speak(text, rate = SPEECH_RATE) {
  if (!isSpeechSupported() || !text) return;
  const synth = window.speechSynthesis;
  try {
    // لا نُلغي إلا عند وجود نطق فعلي — يتفادى سباق cancel→speak في الحالة الشائعة.
    if (synth.speaking || synth.pending) synth.cancel();
    // علّة توقّف المحرّك في بعض إصدارات Chrome — resume غير ضارّ إن لم يكن متوقفًا.
    try {
      synth.resume();
    } catch {
      /* تجاهل */
    }

    let retried = false;
    const utter = buildUtterance(text, rate);
    utter.onerror = (e) => {
      // لا نُعيد المحاولة إذا كان الإلغاء مقصودًا (انتقال/نطق جديد).
      const err = e && e.error;
      if (retried || err === 'canceled' || err === 'interrupted') return;
      retried = true;
      try {
        synth.speak(buildUtterance(text, rate));
      } catch {
        /* تجاهل */
      }
    };
    synth.speak(utter);
  } catch {
    // في حال منع المتصفح النطق — نتجاهل بهدوء.
  }
}

export function stopSpeaking() {
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}
