
/* TFM multilingual welcome — fixed visibility + language choice */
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

  const languageButtons = [
    ...screen.querySelectorAll("[data-welcome-lang]")
  ];

  // Stop safely if required welcome elements are missing.
  if (!enter || !skip || !mute || !muteText || !note) {
    console.error("TFM Welcome: Required elements are missing.");
    return;
  }

  const KEY = "tfm-site-language";

  // AI-generated Egyptian Arabic female welcome recording.
  const AR_WELCOME_AUDIO =
    "https://resource2.heygen.ai/text_to_speech/e3070d0ee86149bda3699e3edde89116/720ec24d71b94d42a06a074650f7076b/id=b329955d438649f89f61f4d24b4c4edd.mp3";

  let welcomeAudio = null;

  const COPY = {
    ar: {
      langTitle: "اختاري اللغة",
      eyebrow: "أهلاً بكم في",
      heading: 'معاهد <span>TFM</span> قنا',
      tagline: "بوابتكم نحو المعرفة والتميز",
      description: "حيث يبدأ الطموح… ويُصنع المستقبل",
      enter: "ابدأ رحلتك",
      continue: "الدخول إلى الموقع",
      skip: "تخطي المقدمة",
      note: "اضغطي «ابدأ رحلتك» لسماع الترحيب والدخول إلى الموقع",
      mute: "الصوت مفعّل",
      muted: "الصوت مكتوم",
      preparing: "جاري تجهيز الترحيب...",
      speaking: "جاري الترحيب بكم...",
      finished: "انتهى الترحيب. يمكنك الآن الدخول إلى الموقع",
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
      continue: "Enter Website",
      skip: "Skip Intro",
      note: "Press “Start Your Journey” to hear our welcome message",
      mute: "Sound On",
      muted: "Sound Off",
      preparing: "Preparing your welcome...",
      speaking: "A warm welcome to you...",
      finished: "The welcome message has ended. You can now enter the website.",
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
      continue: "Перейти на сайт",
      skip: "Пропустить вступление",
      note: "Нажмите «Начать путешествие», чтобы услышать приветствие",
      mute: "Звук включён",
      muted: "Звук выключен",
      preparing: "Подготавливаем приветствие...",
      speaking: "Рады приветствовать вас...",
      finished: "Приветствие завершено. Теперь вы можете перейти на сайт.",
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
  let greetingFinished = false;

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

    window.speechSynthesis.addEventListener?.(
      "voiceschanged",
      loadVoices
    );
  }

  function chooseVoice(lang) {
    loadVoices();

    const prefix =
      lang === "ar" ? "ar" :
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

    const languageTitle = $("tfmWelcomeLanguageTitle");
    const languageTitleText =
      languageTitle?.querySelector("span:last-child");

    if (languageTitleText) {
      languageTitleText.textContent = c.langTitle;
    }

    if ($("tfmWelcomeEyebrow")) {
      $("tfmWelcomeEyebrow").textContent = c.eyebrow;
    }

    if ($("tfmWelcomeHeading")) {
      $("tfmWelcomeHeading").innerHTML = c.heading;
    }

    if ($("tfmWelcomeTagline")) {
      $("tfmWelcomeTagline").textContent = c.tagline;
    }

    if ($("tfmWelcomeDescription")) {
      $("tfmWelcomeDescription").textContent = c.description;
    }

    if ($("tfmWelcomeEnterText")) {
      $("tfmWelcomeEnterText").textContent =
        greetingFinished ? c.continue : c.enter;
    }

    skip.textContent = c.skip;
    muteText.textContent = soundEnabled ? c.mute : c.muted;

    if (speaking) {
      note.textContent = c.speaking;
    } else if (greetingFinished) {
      note.textContent = c.finished;
    } else {
      note.textContent = c.note;
    }

    document.documentElement.lang = lang;
    document.documentElement.dir =
      lang === "ar" ? "rtl" : "ltr";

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

    if (hasSpeech()) {
      window.speechSynthesis.cancel();
    }

    speaking = false;
  }

  // Close only after the visitor chooses to enter or skip.
  function closeWelcome() {
    if (
      !screen.isConnected ||
      screen.classList.contains("is-leaving")
    ) {
      return;
    }

    stopAllSpeech();

    screen.classList.add("is-leaving");
    document.body.classList.remove("tfm-welcome-open");

    window.setTimeout(() => {
      screen.remove();
    }, 900);
  }

  function finishGreeting() {
    speaking = false;
    greetingFinished = true;

    enter.disabled = false;

    $("tfmWelcomeEnterText").textContent =
      COPY[selectedLang].continue;

    note.textContent = COPY[selectedLang].finished;
  }

  // Play the prerecorded Egyptian Arabic welcome.
  function startArabicAudio() {
    if (!screen.isConnected || speaking) return;

    stopAllSpeech();

    welcomeAudio = new Audio(AR_WELCOME_AUDIO);
    welcomeAudio.preload = "auto";
    welcomeAudio.volume = 1;

    welcomeAudio.onplaying = () => {
      speaking = true;

      $("tfmWelcomeEnterText").textContent =
        COPY.ar.speaking;

      note.textContent = COPY.ar.speaking;
    };

    // Audio ending must NOT close the welcome screen.
    welcomeAudio.onended = () => {
      welcomeAudio = null;
      finishGreeting();
    };

    welcomeAudio.onerror = () => {
      speaking = false;
      greetingFinished = true;

      enter.disabled = false;

      $("tfmWelcomeEnterText").textContent =
        COPY[selectedLang].continue;

      note.textContent =
        "تعذر تشغيل التسجيل الصوتي. تأكدي من اتصال الإنترنت أو اضغطي للدخول إلى الموقع.";

      welcomeAudio = null;
    };

    const playRequest = welcomeAudio.play();

    if (
      playRequest &&
      typeof playRequest.catch === "function"
    ) {
      playRequest.catch(error => {
        console.warn(
          "TFM Arabic welcome audio error:",
          error
        );

        if (!screen.isConnected) return;

        speaking = false;
        greetingFinished = true;

        enter.disabled = false;

        $("tfmWelcomeEnterText").textContent =
          COPY[selectedLang].continue;

        note.textContent =
          "تعذر تشغيل التسجيل الصوتي. تأكدي من اتصال الإنترنت أو اضغطي للدخول إلى الموقع.";

        welcomeAudio = null;
      });
    }
  }

  // English and Russian use available browser voices.
  function startSpeech() {
    if (!screen.isConnected || speaking) return;

    if (selectedLang === "ar") {
      startArabicAudio();
      return;
    }

    if (!hasSpeech()) {
      note.textContent = COPY[selectedLang].noVoice;

      greetingFinished = true;
      enter.disabled = false;

      $("tfmWelcomeEnterText").textContent =
        COPY[selectedLang].continue;

      return;
    }

    const voice = chooseVoice(selectedLang);

    if (!voice) {
      note.textContent = COPY[selectedLang].noVoice;

      greetingFinished = true;
      enter.disabled = false;

      $("tfmWelcomeEnterText").textContent =
        COPY[selectedLang].continue;

      return;
    }

    const synth = window.speechSynthesis;

    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(
      COPY[selectedLang].greeting
    );

    utterance.voice = voice;
    utterance.lang = VOICE_LANG[selectedLang];
    utterance.rate =
      selectedLang === "ru" ? 0.91 : 0.9;
    utterance.pitch = 1.12;
    utterance.volume = 1;

    utterance.onstart = () => {
      speaking = true;

      $("tfmWelcomeEnterText").textContent =
        COPY[selectedLang].speaking;

      note.textContent = COPY[selectedLang].speaking;
    };

    // Speech ending must NOT close the welcome screen.
    utterance.onend = finishGreeting;

    utterance.onerror = event => {
      speaking = false;

      console.warn(
        "TFM welcome speech error:",
        event.error
      );

      greetingFinished = true;
      enter.disabled = false;

      $("tfmWelcomeEnterText").textContent =
        COPY[selectedLang].continue;

      note.textContent = COPY[selectedLang].noVoice;
    };

    synth.resume();
    synth.speak(utterance);
  }

  // Always show the welcome screen on page load.
  document.body.classList.add("tfm-welcome-open");

  let saved = "ar";

  try {
    saved = localStorage.getItem(KEY) || "ar";
  } catch (_) {}

  setLanguage(saved, false);

  // Language selection.
  languageButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      stopAllSpeech();

      greetingFinished = false;
      enter.disabled = false;

      setLanguage(btn.dataset.welcomeLang, true);
    });
  });

  // Main enter button.
  enter.addEventListener("click", () => {
    if (enter.disabled) return;

    // If greeting has finished, enter the website.
    if (greetingFinished || !soundEnabled) {
      closeWelcome();
      return;
    }

    enter.disabled = true;

    $("tfmWelcomeEnterText").textContent =
      COPY[selectedLang].preparing;

    startSpeech();
  });

  // Skip introduction.
  skip.addEventListener("click", closeWelcome);

  // Mute / unmute.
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

      greetingFinished = true;
      enter.disabled = false;

      $("tfmWelcomeEnterText").textContent =
        COPY[selectedLang].continue;

      note.textContent = COPY[selectedLang].finished;
    } else {
      greetingFinished = false;
      enter.disabled = false;

      $("tfmWelcomeEnterText").textContent =
        COPY[selectedLang].enter;

      note.textContent = COPY[selectedLang].note;
    }
  });

  // IMPORTANT:
  // No sessionStorage check that removes the welcome screen.
  // No automatic closing when audio or speech ends.

})();
