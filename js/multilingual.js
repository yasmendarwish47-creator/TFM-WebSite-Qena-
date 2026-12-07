/* TFM Qena – Complete Language Switcher (AR / EN / RU) */
(() => {
  "use strict";

  // ==========================================
  // 1. Supported Languages & Flag Assets
  // ==========================================

  const LANGS = {
    ar: {
      label: "العربية",
      code: "EG",
      flag: "assets/flags/EG.jpeg",
      emoji: "🇪🇬",
      dir: "rtl"
    },
    en: {
      label: "English",
      code: "GB",
      flag: "assets/flags/GB.jpeg",
      emoji: "🇬🇧",
      dir: "ltr"
    },
    ru: {
      label: "Русский",
      code: "RU",
      flag: "assets/flags/RU.jpeg",
      emoji: "🇷🇺",
      dir: "ltr"
    }
  };

  const KEY = "tfm-site-language";

  let googleWaitTimer = null;
  let googleObserver = null;

  // ==========================================
  // 2. Left Side Inside Header & Responsive Styles
  // ==========================================

  const getHeaderTargetContainer = () => {
    return (
      document.querySelector(".navbar__in") ||
      document.querySelector(".navbar") ||
      document.querySelector("header.site-header .wrap") ||
      document.querySelector("header.site-header") ||
      document.body
    );
  };

  const placeSwitcherOnLeftInHeader = (switcher) => {
    const target = getHeaderTargetContainer();
    if (!target || !switcher) return;

    if (switcher.parentElement !== target) {
      target.appendChild(switcher);
    }
  };

  const injectResponsiveFlagStyles = () => {
    if (document.getElementById("tfmLangResponsiveFlagsStyle")) {
      return;
    }

    const style = document.createElement("style");
    style.id = "tfmLangResponsiveFlagsStyle";
    style.textContent = `
      .navbar__in {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      #tfmLanguageSwitcher.tfm-language-switcher {
        position: static !important;
        top: auto !important;
        bottom: auto !important;
        left: auto !important;
        right: auto !important;
        margin-inline-start: auto !important;
        margin-right: 0 !important;
        order: 2;
        display: inline-flex !important;
        align-items: center;
        gap: 6px;
        padding: 5px 10px;
        background-color: #13315c;
        color: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 999px;
        visibility: visible !important;
        opacity: 1 !important;
        flex-shrink: 0;
        min-width: 0;
        z-index: 1050;
      }

      #tfmLanguageSwitcher select {
        display: inline-block !important;
        visibility: visible !important;
        opacity: 1 !important;
        background: transparent;
        color: #ffffff;
        border: none;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        outline: none;
        padding: 0 2px;
      }

      #tfmLanguageSwitcher select option {
        background-color: #0b2545;
        color: #ffffff;
      }

      #tfmLanguageSwitcher .tfm-flag-img {
        width: 20px;
        height: 14px;
        border-radius: 2px;
        object-fit: cover;
        display: inline-block;
        flex-shrink: 0;
      }

      #tfmLanguageSwitcher .tfm-lang-code-badge {
        font-size: 11px;
        font-weight: 800;
        color: #f4b44a;
        letter-spacing: 0.3px;
      }

      .tfm-logo-flag {
        width: 28px;
        height: 19px;
        border-radius: 3px;
        object-fit: cover;
        display: inline-block;
        vertical-align: middle;
        margin-inline-start: 8px;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
      }

      @media (max-width: 768px) {
        .navbar__in {
          gap: 6px;
        }

        #tfmLanguageSwitcher.tfm-language-switcher {
          margin-inline-start: auto !important;
          margin-right: 0 !important;
          order: 2;
          display: inline-flex !important;
          visibility: visible !important;
          opacity: 1 !important;
          padding: 4px 8px;
          gap: 5px;
        }

        #tfmLanguageSwitcher select {
          font-size: 11.5px !important;
          max-width: 90px;
        }

        #tfmLanguageSwitcher .tfm-flag-img {
          width: 16px;
          height: 11px;
        }

        #tfmLanguageSwitcher .tfm-lang-code-badge {
          font-size: 10px;
        }

        .tfm-logo-flag {
          width: 22px;
          height: 15px;
          margin-inline-start: 5px;
        }
      }
    `;

    document.head.appendChild(style);
  };

  // ==========================================
  // 3. Read & Save Language
  // ==========================================

  const readLang = () => {
    try {
      const saved = localStorage.getItem(KEY);
      return LANGS[saved] ? saved : "ar";
    } catch (_) {
      return "ar";
    }
  };

  const saveLang = (lang) => {
    try {
      localStorage.setItem(KEY, lang);
    } catch (_) {}
  };

  // ==========================================
  // 4. Google Translate Cookies
  // ==========================================

  const writeCookie = (lang) => {
    const value = `/ar/${lang}`;

    document.cookie =
      `googtrans=${value};path=/;max-age=31536000;SameSite=Lax`;

    if (
      location.hostname &&
      location.hostname !== "localhost"
    ) {
      document.cookie =
        `googtrans=${value};path=/;domain=${location.hostname};max-age=31536000;SameSite=Lax`;
    }
  };

  const clearGoogleCookies = () => {
    document.cookie =
      "googtrans=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT";

    if (
      location.hostname &&
      location.hostname !== "localhost"
    ) {
      document.cookie =
        `googtrans=;path=/;domain=${location.hostname};expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    }
  };

  // ==========================================
  // 5. Update Page Direction, Flags & Labels
  // ==========================================

  const setVisualLanguage = (lang) => {
    const meta = LANGS[lang] || LANGS.ar;

    const html = document.documentElement;
    const body = document.body;

    html.lang = lang;
    html.dir = meta.dir;

    if (body) {
      body.dataset.language = lang;
      body.classList.toggle("tfm-ltr", meta.dir === "ltr");
      body.classList.toggle("tfm-rtl", meta.dir === "rtl");
    }

    const picker = document.getElementById("tfmLanguageSelect");
    if (picker) {
      picker.value = lang;
    }

    const switcherFlagImg = document.getElementById("tfmActiveFlagImg");
    if (switcherFlagImg) {
      switcherFlagImg.src = meta.flag;
      switcherFlagImg.alt = meta.code;
    }

    const codeBadge = document.getElementById("tfmLangCodeBadge");
    if (codeBadge) {
      codeBadge.textContent = meta.code;
    }

    document.querySelectorAll(".tfm-logo-flag").forEach((img) => {
      if (img.tagName === "IMG") {
        img.src = meta.flag;
        img.alt = meta.label;
      }
    });

    document.querySelectorAll(".tfm-language-globe").forEach((el) => {
      if (el.tagName === "IMG") {
        el.src = meta.flag;
        el.alt = meta.label;
      } else if (el.id !== "tfmActiveFlagImg") {
        el.textContent = meta.emoji;
      }
    });

    document.querySelectorAll("[data-tfm-language-label]").forEach((el) => {
      el.textContent = `${meta.code} · ${meta.label}`;
    });

    const switcher = document.getElementById("tfmLanguageSwitcher");
    if (switcher) {
      placeSwitcherOnLeftInHeader(switcher);
    }
  };

  // ==========================================
  // 6. Apply Google Translate
  // ==========================================

  const applyGoogleLanguage = (lang) => {
    const googleSelect = document.querySelector(".goog-te-combo");

    if (!googleSelect) {
      return false;
    }

    googleSelect.value = lang;

    googleSelect.dispatchEvent(
      new Event("change", {
        bubbles: true
      })
    );

    return true;
  };

  const waitForGoogleTranslate = (lang) => {
    if (googleWaitTimer) {
      clearInterval(googleWaitTimer);
      googleWaitTimer = null;
    }

    if (googleObserver) {
      googleObserver.disconnect();
      googleObserver = null;
    }

    if (applyGoogleLanguage(lang)) {
      return;
    }

    googleWaitTimer = setInterval(() => {
      if (applyGoogleLanguage(lang)) {
        clearInterval(googleWaitTimer);
        googleWaitTimer = null;

        if (googleObserver) {
          googleObserver.disconnect();
          googleObserver = null;
        }
      }
    }, 300);

    googleObserver = new MutationObserver(() => {
      if (applyGoogleLanguage(lang)) {
        if (googleWaitTimer) {
          clearInterval(googleWaitTimer);
          googleWaitTimer = null;
        }

        googleObserver.disconnect();
        googleObserver = null;
      }
    });

    if (document.body) {
      googleObserver.observe(document.body, {
        childList: true,
        subtree: true
      });
    }

    setTimeout(() => {
      if (googleWaitTimer) {
        clearInterval(googleWaitTimer);
        googleWaitTimer = null;
      }

      if (googleObserver) {
        googleObserver.disconnect();
        googleObserver = null;
      }
    }, 12000);
  };

  // ==========================================
  // 7. Main Language Function
  // ==========================================

  const applyLanguage = (lang) => {
    if (!LANGS[lang]) {
      lang = "ar";
    }

    const previousLang = readLang();

    saveLang(lang);
    setVisualLanguage(lang);

    if (lang === "ar") {
      if (previousLang !== "ar") {
        clearGoogleCookies();
        location.reload();
      }

      return;
    }

    writeCookie(lang);
    waitForGoogleTranslate(lang);
  };

  // ==========================================
  // 8. Public TFM Language API
  // ==========================================

  window.setLanguage = applyLanguage;

  window.TFM_LANG = {
    get: readLang,

    set: applyLanguage,

    translate: async (
      text,
      target,
      source = "auto"
    ) => {
      if (!text || !LANGS[target]) {
        return text;
      }

      if (target === "ar" && source === "ar") {
        return text;
      }

      const url =
        "https://translate.googleapis.com/translate_a/single" +
        "?client=gtx" +
        "&sl=" + encodeURIComponent(source) +
        "&tl=" + encodeURIComponent(target) +
        "&dt=t" +
        "&q=" + encodeURIComponent(text);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Translation service unavailable");
      }

      const data = await response.json();

      return (data[0] || [])
        .map((part) => part[0] || "")
        .join("") || text;
    }
  };

  // ==========================================
  // 9. Google Translate Initialization
  // ==========================================

  window.googleTranslateElementInit = function () {
    if (
      !window.google ||
      !window.google.translate
    ) {
      return;
    }

    new google.translate.TranslateElement(
      {
        pageLanguage: "ar",
        includedLanguages: "ar,en,ru",
        autoDisplay: false,
        multilanguagePage: true
      },
      "google_translate_element"
    );

    const lang = readLang();

    setVisualLanguage(lang);

    if (lang !== "ar") {
      waitForGoogleTranslate(lang);
    }
  };

  // ==========================================
  // 10. Enhance Switcher On Left Side Of Header
  // ==========================================

  const mount = () => {
    injectResponsiveFlagStyles();

    const currentLang = readLang();
    const currentMeta = LANGS[currentLang] || LANGS.ar;

    let wrap = document.getElementById("tfmLanguageSwitcher");

    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "tfmLanguageSwitcher";
      wrap.className = "tfm-language-switcher";
      wrap.setAttribute("aria-label", "Choose website language");

      wrap.innerHTML = `
        <img
          id="tfmActiveFlagImg"
          class="tfm-flag-img"
          src="${currentMeta.flag}"
          alt="${currentMeta.code}"
        >

        <label
          class="tfm-sr-only"
          for="tfmLanguageSelect"
        >
          Website language
        </label>

        <select
          id="tfmLanguageSelect"
          aria-label="Website language"
        >
          <option value="ar">العربية</option>
          <option value="en">English</option>
          <option value="ru">Русский</option>
        </select>

        <span id="tfmLangCodeBadge" class="tfm-lang-code-badge">${currentMeta.code}</span>
      `;
    } else {
      if (!document.getElementById("tfmActiveFlagImg")) {
        const flagImg = document.createElement("img");
        flagImg.id = "tfmActiveFlagImg";
        flagImg.className = "tfm-flag-img";
        flagImg.src = currentMeta.flag;
        flagImg.alt = currentMeta.code;
        wrap.prepend(flagImg);
      }

      if (!document.getElementById("tfmLangCodeBadge")) {
        const badge = document.createElement("span");
        badge.id = "tfmLangCodeBadge";
        badge.className = "tfm-lang-code-badge";
        badge.textContent = currentMeta.code;
        wrap.appendChild(badge);
      }
    }

    placeSwitcherOnLeftInHeader(wrap);

    const picker = document.getElementById("tfmLanguageSelect");
    if (picker) {
      picker.value = currentLang;
      picker.addEventListener("change", () => {
        applyLanguage(picker.value);
      });
    }

    if (!document.getElementById("google_translate_element")) {
      const hidden = document.createElement("div");
      hidden.id = "google_translate_element";
      hidden.setAttribute("aria-hidden", "true");
      document.body.appendChild(hidden);
    }

    setVisualLanguage(currentLang);
    writeCookie(currentLang);
  };

  // ==========================================
  // 11. Start
  // ==========================================

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      mount,
      { once: true }
    );
  } else {
    mount();
  }

})();
