
document.addEventListener("DOMContentLoaded", function () {

    const welcome = document.getElementById("tfmWelcome");

    if (!welcome) return;

    const enterBtn = document.getElementById("tfmWelcomeEnter");
    const skipBtn = document.getElementById("tfmWelcomeSkip");
    const muteBtn = document.getElementById("tfmWelcomeMute");

    const languageButtons = welcome.querySelectorAll("[data-lang]");

    let currentLanguage = localStorage.getItem("tfm-site-language") || "ar";
    let isMuted = false;
    let greetingFinished = false;
    let isLeaving = false;

    // تثبيت شاشة الترحيب ومنع ظهور الموقع خلفها
    document.documentElement.classList.add("tfm-welcome-active");
    document.body.classList.add("tfm-welcome-open");

    welcome.classList.remove("is-leaving");

    const translations = {
        ar: {
            title: "أهلاً بيك في TFM",
            description: "اكتشف عالمنا وابدأ رحلتك التعليمية معنا",
            enter: "ابدأ رحلتك",
            skip: "تخطي"
        },
        en: {
            title: "Welcome to TFM",
            description: "Discover our world and start your educational journey with us",
            enter: "Start Your Journey",
            skip: "Skip"
        },
        ru: {
            title: "Добро пожаловать в TFM",
            description: "Откройте для себя наш мир и начните образовательное путешествие",
            enter: "Начать путешествие",
            skip: "Пропустить"
        }
    };

    function updateLanguage(language) {

        if (!translations[language]) {
            language = "ar";
        }

        currentLanguage = language;

        localStorage.setItem("tfm-site-language", language);

        document.documentElement.lang = language;
        document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

        languageButtons.forEach(button => {
            const selected = button.dataset.lang === language;

            button.classList.toggle("active", selected);
            button.setAttribute("aria-pressed", selected ? "true" : "false");
        });

        const title = welcome.querySelector("#tfmWelcomeTitle");
        const description = welcome.querySelector("#tfmWelcomeDescription");

        if (title) title.textContent = translations[language].title;

        if (description) {
            description.textContent = translations[language].description;
        }

        if (enterBtn) {
            const text = enterBtn.querySelector("span");

            if (text) {
                text.textContent = translations[language].enter;
            }
        }

        if (skipBtn) {
            const text = skipBtn.querySelector("span");

            if (text) {
                text.textContent = translations[language].skip;
            }
        }
    }

    function stopGreeting() {

        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }

        const audio = welcome.querySelector("audio");

        if (audio) {
            audio.pause();
            audio.currentTime = 0;
        }
    }

    function closeWelcome() {

        if (isLeaving) return;

        isLeaving = true;

        stopGreeting();

        welcome.classList.add("is-leaving");

        document.body.classList.remove("tfm-welcome-open");
        document.documentElement.classList.remove("tfm-welcome-active");

        setTimeout(() => {
            welcome.style.display = "none";
        }, 900);
    }

    function finishGreeting() {
        greetingFinished = true;

        if (enterBtn) {
            enterBtn.classList.remove("playing");
        }
    }

    function playGreeting() {

        if (greetingFinished) {
            closeWelcome();
            return;
        }

        if (isMuted) {
            finishGreeting();
            return;
        }

        if (enterBtn) {
            enterBtn.classList.add("playing");
        }

        if (currentLanguage === "ar") {

            const audio = welcome.querySelector("audio");

            if (audio) {
                audio.currentTime = 0;

                const playPromise = audio.play();

                if (playPromise) {
                    playPromise
                        .then(() => {
                            audio.onended = finishGreeting;
                        })
                        .catch(() => {
                            finishGreeting();
                        });
                } else {
                    finishGreeting();
                }

            } else {
                finishGreeting();
            }

        } else if ("speechSynthesis" in window) {

            const messages = {
                en: "Welcome to TFM. Discover our world and start your educational journey with us.",
                ru: "Добро пожаловать в TFM. Откройте для себя наш мир."
            };

            const utterance = new SpeechSynthesisUtterance(
                messages[currentLanguage]
            );

            utterance.lang = currentLanguage === "en" ? "en-US" : "ru-RU";

            utterance.onend = finishGreeting;
            utterance.onerror = finishGreeting;

            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);

        } else {
            finishGreeting();
        }
    }

    // اختيار اللغة
    languageButtons.forEach(button => {

        button.addEventListener("click", function () {

            const language = button.dataset.lang;

            updateLanguage(language);

            stopGreeting();

            greetingFinished = false;

            if (enterBtn) {
                enterBtn.classList.remove("playing");
            }
        });

    });

    // زر الدخول
    if (enterBtn) {
        enterBtn.addEventListener("click", function () {
            playGreeting();
        });
    }

    // زر التخطي
    if (skipBtn) {
        skipBtn.addEventListener("click", function () {
            closeWelcome();
        });
    }

    // كتم الصوت
    if (muteBtn) {
        muteBtn.addEventListener("click", function () {

            isMuted = !isMuted;

            muteBtn.classList.toggle("muted", isMuted);

            if (isMuted) {
                stopGreeting();
                finishGreeting();
            }

        });
    }

    // تفعيل اللغة المحفوظة
    updateLanguage(currentLanguage);

});
