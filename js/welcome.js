
/* TFM multilingual welcome — language choice + improved browser voice */
(() => {
  "use strict";

  const screen = document.getElementById("tfmWelcome");
  if (!screen) return;

  const $ = (id) => document.getElementById(id);
  const enter = $("tfmWelcomeEnter");
  const skip = $("tfmWelcomeSkip");
  const mute = $("tfmWelcomeMute");
  const muteText = $("tfmWelcomeMuteText");
  const note = $("tfmWelcomeNote");
  const languageButtons = [...screen.querySelectorAll("[data-welcome-lang]")];

  const KEY = "tfm-site-language";

  // AI-generated Egyptian Arabic female welcome recording (HeyGen).
  const AR_WELCOME_AUDIO = "https://resource2.heygen.ai/text_to_speech/e3070d0ee86149bda3699e3edde89116/720ec24d71b94d42a06a074650f7076b/id=b329955d438649f89f61f4d24b4c4edd.mp3";
  let welcomeAudio = null;

  const COPY = {
    ar: {
      langTitle: "اختاري اللغة",
      eyebrow: "أهلاً بكم في",
      heading: 'معاهد <span>TFM</span> قنا',
      tagline: "بوابتكم نحو المعرفة والتميز",
      description: "حيث يبدأ الطموح… ويُصنع المستقبل",
      enter: "ابدأ رحلتك",
      skip: "تخطي المقدمة",
      note: "اضغطي «ابدأ رحلتك» لسماع الترحيب والدخول إلى الموقع",
      mute: "الصوت مفعّل",
      muted: "الصوت مكتوم",
      preparing: "جاري تجهيز الترحيب...",
      speaking: "جاري الترحيب بكم...",
      greeting: "أهلاً بيكم في معاهد تي إف إم قنا. مبسوطين بوجودكم معانا. اكتشفوا برامجنا وخدماتنا، وابدأوا رحلتكم نحو المعرفة والتميز. معاهد تي إف إم قنا، مستقبلكم بيبدأ من هنا!",
      noVoice: "لم يتوفر صوت عربي مناسب على هذا الجهاز. يمكنك متابعة الدخول أو تجربة جهاز آخر."
    },

    en: {
      langTitle: "Choose your language",
      eyebrow: "WELCOME TO",
      heading: '<span>TFM</span> Institutes Qena',
      tagline: "Your Gateway to Knowledge and Excellence",
      description: "Where ambition begins and the future takes shape.",
      enter: "Start Your Journey",
      skip: "Skip Intro",
      note: "Press “Start Your Journey” to hear our welcome message",
      mute: "Sound On",
      muted: "Sound Off",
      preparing: "Preparing your welcome...",
      speaking: "A warm welcome to you...",
      greeting: "Welcome to TFM Institutes Qena. We are delighted to have you here. Explore our academic programs and services, and begin your journey toward knowledge and excellence. TFM Institutes Qena. Your future starts here.",
      noVoice: "An English voice is not available on this device. You can continue or try another device."
    },

    ru: {
      langTitle: "Выберите язык",
      eyebrow: "ДОБРО ПОЖАЛОВАТЬ В",
      heading: 'Институты <span>TFM</span> — Кена',
      tagline: "Ваш путь к знаниям и совершенству",
      description: "Здесь начинается стремление и создаётся будущее.",
      enter: "Начать путешествие",
      skip: "Пропустить вступление",
      note: "Нажмите «Начать путешествие», чтобы услышать приветствие",
      mute: "Звук включён",
      muted: "Звук выключен",
      preparing: "Подготавливаем приветствие...",
      speaking: "Рады приветствовать вас...",
      greeting: "Добро пожаловать в институты TFM в Кене. Мы рады видеть вас. Познакомьтесь с нашими образовательными программами и услугами и начните свой путь к знаниям и успеху. Институты TFM в Кене. Ваше будущее начинается здесь.",
      noVoice: "На этом устройстве нет доступного русского голоса. Вы можете продолжить или попробовать другое устройство."
    }
  };

  const VOICE_LANG = {
    ar: "ar-EG",
    en: "en-GB",
    ru: "ru-RU"
  };

  let selectedLang = "ar";
  let soundEnabled = true;
  let voices = [];
  let speaking = false;

  const hasSpeech = () =>
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window;

  function loadVoices() {
    if (hasSpeech()) {
      voices = window.speechSynthesis.getVoices() || [];
    }
  }

  if (hasSpeech()) {
    loadVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
  }

  function chooseVoice(lang) {
    loadVoices();

    const prefix = lang === "ar" ? "ar" :
                   lang === "en" ? "en" : "ru";

    const matches = voices.filter(v =>
      (v.lang || "").toLowerCase().startsWith(prefix)
    );

    const feminine =
      /female|woman|zira|samantha|victoria|karen|moira|tessa|susan|hazel|sara|sarah|laila|leila|amira|salma|mona|nour|noor|milena|irina|anna|alena|katya/i;

    if (lang === "ar") {
      const egyptian = matches.filter(v =>
        (v.lang || "").toLowerCase() === "ar-eg"
      );

      return (
        egyptian.find(v => feminine.test(v.name || "")) ||
        egyptian[0] ||
        matches.find(v => feminine.test(v.name || "")) ||
        matches.find(v => v.default) ||
        matches[0] ||
        null
      );
    }

    return (
      matches.find(v => feminine.test(v.name || "")) ||
      matches.find(v => v.default) ||
      matches[0] ||
      null
    );
  }

  function setLanguage(lang, applyToSite = true) {
    if (!COPY[lang]) lang = "ar";

    selectedLang = lang;
    const c = COPY[lang];

    languageButtons.forEach(btn => {
      const active = btn.dataset.welcomeLang === lang;
      btn.classList.toggle("is-selected", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    $("tfmWelcomeLanguageTitle").querySelector("span:last-child").textContent = c.langTitle;
    $("tfmWelcomeEyebrow").textContent = c.eyebrow;
    $("tfmWelcomeHeading").innerHTML = c.heading;
    $("tfmWelcomeTagline").textContent = c.tagline;
    $("tfmWelcomeDescription").textContent = c.description;
    $("tfmWelcomeEnterText").textContent = c.enter;

    skip.textContent = c.skip;
    note.textContent = c.note;
    muteText.textContent = soundEnabled ? c.mute : c.muted;

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    try {
      localStorage.setItem(KEY, lang);
    } catch (_) {}

    if (applyToSite && window.TFM_LANG?.set) {
      window.TFM_LANG.set(lang);
    } else {
      document.cookie =
        `googtrans=/ar/${lang};path=/;max-age=31536000;SameSite=Lax`;
    }
  }

  function stopWelcomeAudio() {
    if (welcomeAudio) {
      welcomeAudio.pause();
      welcomeAudio.currentTime = 0;
      welcomeAudio.onplaying = null;
      welcomeAudio.onended = null;
      welcomeAudio.onerror = null;
      welcomeAudio = null;
    }
  }

  function stopAllSpeech() {
    stopWelcomeAudio();
    if (hasSpeech()) window.speechSynthesis.cancel();
    speaking = false;
  }

  function closeWelcome() {
    if (screen.classList.contains("is-leaving")) return;

    stopAllSpeech();

    screen.classList.add("is-leaving");
    document.body.classList.remove("tfm-welcome-open");

    window.setTimeout(() => screen.remove(), 900);

    try {
      sessionStorage.setItem("tfmWelcomeSeen", "1");
    } catch (_) {}
  }

  // Play the same prerecorded Egyptian female voice on every device.
  function startArabicAudio() {
    if (!screen.isConnected || speaking) return;

    stopAllSpeech();
    welcomeAudio = new Audio(AR_WELCOME_AUDIO);
    welcomeAudio.preload = "auto";
    welcomeAudio.volume = 1;

    welcomeAudio.onplaying = () => {
      speaking = true;
      $("tfmWelcomeEnterText").textContent = COPY.ar.speaking;
      note.textContent = COPY.ar.speaking;
    };

    welcomeAudio.onended = () => {
      speaking = false;
      closeWelcome();
    };

    welcomeAudio.onerror = () => {
      speaking = false;
      enter.disabled = false;
      $("tfmWelcomeEnterText").textContent = COPY.ar.enter;
      note.textContent = "تعذر تشغيل التسجيل الصوتي. تأكدي من اتصال الإنترنت أو اضغطي تخطي المقدمة.";
      welcomeAudio = null;
    };

    const playRequest = welcomeAudio.play();
    if (playRequest && typeof playRequest.catch === "function") {
      playRequest.catch((error) => {
        console.warn("TFM Arabic welcome audio error:", error);
        if (!screen.isConnected) return;
        speaking = false;
        enter.disabled = false;
        $("tfmWelcomeEnterText").textContent = COPY.ar.enter;
        note.textContent = "تعذر تشغيل التسجيل الصوتي. تأكدي من اتصال الإنترنت أو اضغطي تخطي المقدمة.";
        welcomeAudio = null;
      });
    }
  }

  // English and Russian continue using the browser's available voices.
  function startSpeech() {
    if (!screen.isConnected || speaking) return;

    if (selectedLang === "ar") {
      startArabicAudio();
      return;
    }

    if (!hasSpeech()) {
      note.textContent = COPY[selectedLang].noVoice;
      enter.disabled = false;
      return;
    }

    const voice = chooseVoice(selectedLang);

    if (!voice) {
      note.textContent = COPY[selectedLang].noVoice;
      enter.disabled = false;
      return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(
      COPY[selectedLang].greeting
    );

    utterance.voice = voice;
    utterance.lang = VOICE_LANG[selectedLang];
    utterance.rate = selectedLang === "ru" ? 0.91 : 0.9;
    utterance.pitch = 1.12;
    utterance.volume = 1;

    utterance.onstart = () => {
      speaking = true;
      $("tfmWelcomeEnterText").textContent = COPY[selectedLang].speaking;
      note.textContent = COPY[selectedLang].speaking;
    };

    utterance.onend = () => {
      speaking = false;
      closeWelcome();
    };

    utterance.onerror = (event) => {
      speaking = false;
      console.warn("TFM welcome speech error:", event.error);
      note.textContent = COPY[selectedLang].noVoice;
      enter.disabled = false;
      $("tfmWelcomeEnterText").textContent = COPY[selectedLang].enter;
    };

    synth.resume();
    synth.speak(utterance);
  }

  document.body.classList.add("tfm-welcome-open");

  let saved = "ar";

  try {
    saved = localStorage.getItem(KEY) || "ar";
  } catch (_) {}

  setLanguage(saved, false);

  languageButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      stopAllSpeech();
      enter.disabled = false;

      setLanguage(btn.dataset.welcomeLang, true);
    });
  });

  enter.addEventListener("click", () => {
    if (enter.disabled) return;

    enter.disabled = true;

    $("tfmWelcomeEnterText").textContent =
      COPY[selectedLang].preparing;

    if (!soundEnabled) {
      closeWelcome();
      return;
    }

    startSpeech();
  });

  skip.addEventListener("click", closeWelcome);

  mute.addEventListener("click", () => {
    soundEnabled = !soundEnabled;

    mute.setAttribute(
      "aria-pressed",
      String(!soundEnabled)
    );

    muteText.textContent =
      soundEnabled
        ? COPY[selectedLang].mute
        : COPY[selectedLang].muted;

    if (!soundEnabled) {
      stopAllSpeech();
      enter.disabled = false;
      $("tfmWelcomeEnterText").textContent = COPY[selectedLang].enter;
    }

    note.textContent =
      soundEnabled
        ? COPY[selectedLang].note
        : COPY[selectedLang].muted;
  });

  try {
    if (sessionStorage.getItem("tfmWelcomeSeen") === "1") {
      screen.remove();
      document.body.classList.remove("tfm-welcome-open");
    }
  } catch (_) {}

})();
