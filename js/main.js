
/* TFM Qena – homepage behaviour (vanilla ES6+) */
(() => {
  "use strict";

  const C = window.TFM_CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nf = new Intl.NumberFormat("ar-EG");
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- Loader ---------- */
  window.addEventListener("load", () => {
    const loader = $("#loader");
    if (loader) loader.classList.add("is-done");
  });

  /* ---------- Sticky header ---------- */
  const header = $("#header");
  const toTop = $("#toTop");

  const onScroll = () => {
    if (header) header.classList.toggle("is-stuck", window.scrollY > 60);
    if (toTop) toTop.classList.toggle("is-on", window.scrollY > 600);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: reduceMotion ? "auto" : "smooth"
      });
    });
  }

  /* ---------- Contact navigation ---------- */
  const contactSection = $("#contact");
  const contactButtons = $$('a[href="#contact"]');

  contactButtons.forEach(link => {
    link.addEventListener("click", event => {
      if (!contactSection) return;

      event.preventDefault();

      // إغلاق القائمة المنسدلة وقائمة الموبايل
      $$(".has-sub.is-open").forEach(item => {
        item.classList.remove("is-open");
        const button = item.querySelector(":scope > button");
        if (button) button.setAttribute("aria-expanded", "false");
      });

      const menu = $("#menu");
      const burger = $("#burger");

      if (menu) menu.classList.remove("is-open");
      if (burger) burger.setAttribute("aria-expanded", "false");

      // الانتقال إلى قسم التواصل
      contactSection.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
      });

      // تحديث الرابط في عنوان الصفحة
      history.replaceState(null, "", "#contact");
    });
  });

  /* ---------- Mobile menu + dropdowns ---------- */
  const burger = $("#burger");
  const menu = $("#menu");

  if (burger && menu) {
    burger.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open);
    });
  }

  $$(".has-sub > button").forEach(btn => {
    btn.addEventListener("click", e => {
      const li = btn.parentElement;
      const open = !li.classList.contains("is-open");

      $$(".has-sub.is-open").forEach(item => {
        item.classList.remove("is-open");
        const button = item.querySelector(":scope > button");
        if (button) button.setAttribute("aria-expanded", "false");
      });

      li.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open);

      e.stopPropagation();
    });
  });

  document.addEventListener("click", () => {
    $$(".has-sub.is-open").forEach(item => {
      item.classList.remove("is-open");
      const button = item.querySelector(":scope > button");
      if (button) button.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      $$(".has-sub.is-open").forEach(item => {
        item.classList.remove("is-open");
        const button = item.querySelector(":scope > button");
        if (button) button.setAttribute("aria-expanded", "false");
      });
    }
  });

  /* ---------- Hero slider ---------- */
  const slides = $$(".slide");
  const dotsBox = $("#dots");

  if (slides.length && dotsBox) {
    let cur = 0;
    let timer;

    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", "شريحة " + (i + 1));

      dot.addEventListener("click", () => {
        go(i);
        restart();
      });

      dotsBox.append(dot);
    });

    const dots = [...dotsBox.children];

    function go(i) {
      cur = (i + slides.length) % slides.length;

      slides.forEach((slide, k) => {
        slide.classList.toggle("is-on", k === cur);
      });

      dots.forEach((dot, k) => {
        dot.classList.toggle("is-on", k === cur);
      });
    }

    const restart = () => {
      clearInterval(timer);

      if (!reduceMotion && C) {
        timer = setInterval(
          () => go(cur + 1),
          C.heroInterval || 5000
        );
      }
    };

    const next = $("#next");
    const prev = $("#prev");
    const hero = $("#hero");

    if (next) {
      next.addEventListener("click", () => {
        go(cur + 1);
        restart();
      });
    }

    if (prev) {
      prev.addEventListener("click", () => {
        go(cur - 1);
        restart();
      });
    }

    if (hero) {
      hero.addEventListener("mouseenter", () => clearInterval(timer));
      hero.addEventListener("mouseleave", restart);
    }

    go(0);
    restart();
  }

  /* ---------- Stats ---------- */
  const statsBox = $("#stats");

  if (statsBox && C && C.stats) {
    statsBox.innerHTML = C.stats.map(s => `
      <div class="stat"${s.note ? ` title="${s.note}"` : ""}>
        <strong data-to="${s.value ?? ""}"
                data-suffix="${s.suffix || ""}">
          ${s.value == null ? "—" : "0"}
        </strong>
        <span>${s.label}</span>
      </div>
    `).join("");

    const count = el => {
      const to = +el.dataset.to;
      const suffix = el.dataset.suffix;
      const start = performance.now();
      const duration = 1600;

      const step = now => {
        const progress = Math.min((now - start) / duration, 1);

        el.textContent =
          nf.format(
            Math.round(to * (1 - Math.pow(1 - progress, 3)))
          ) + (progress === 1 ? suffix : "");

        if (progress < 1) requestAnimationFrame(step);
      };

      if (reduceMotion) {
        el.textContent = nf.format(to) + suffix;
      } else {
        requestAnimationFrame(step);
      }
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            $$("strong[data-to]:not([data-to=''])", entry.target)
              .forEach(count);

            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 }).observe(statsBox);
    }
  }

  /* ---------- Student & exam services ---------- */
  const servicesBox = $("#services");
  if (servicesBox && C && Array.isArray(C.services)) {
    const groups = [
      {
        id: "student",
        className: "student-hub__panel--student",
        number: "01",
        icon: "🎓",
        title: "الخدمات الطلابية",
        subtitle: "كل ما تحتاجه خلال رحلتك الدراسية",
        description: "تابع محاضراتك ومقرراتك ومصادرك التعليمية من مكان واحد.",
        keys: ["portal", "lectures", "library", "news"],
        action: "الدخول للخدمات الطلابية"
      },
      {
        id: "exams",
        className: "student-hub__panel--exams",
        number: "02",
        icon: "📝",
        title: "خدمات الامتحانات",
        subtitle: "استعد لامتحاناتك وتابع نتيجتك",
        description: "اعرف مواعيد الامتحانات وبيانات جلوسك ونتيجتك بسهولة.",
        keys: ["exams", "seat", "committees", "results"],
        action: "الدخول لخدمات الامتحانات"
      }
    ];
    const icons = {
      portal: "🖥️", lectures: "📅", library: "📚", news: "📢",
      exams: "🗓️", seat: "🎫", committees: "🏛️", results: "🏆"
    };
    const renderService = service => `
      <a class="hub-service" href="${service.url}" data-service="${service.key}">
        <span class="hub-service__icon" aria-hidden="true">${icons[service.key] || "↗"}</span>
        <span class="hub-service__copy"><strong>${service.title}</strong><small>${service.desc}</small></span>
        <span class="hub-service__arrow" aria-hidden="true">↗</span>
      </a>`;

    servicesBox.innerHTML = groups.map(group => {
      const services = group.keys
        .map(key => C.services.find(service => service.key === key))
        .filter(Boolean);
      return `
        <article id="${group.id}-services" class="student-hub__panel ${group.className}">
          <div class="student-hub__panel-top">
            <span class="student-hub__number">${group.number} / TFM</span>
            <span class="student-hub__main-icon" aria-hidden="true">${group.icon}</span>
          </div>
          <div class="student-hub__intro">
            <span class="student-hub__subtitle">${group.subtitle}</span>
            <h3>${group.title}</h3>
            <p>${group.description}</p>
          </div>
          <div class="student-hub__services">${services.map(renderService).join("")}</div>
          <a class="student-hub__action" href="#${group.id}-services">${group.action}<span aria-hidden="true">←</span></a>
        </article>`;
    }).join("");

    // Keep service destinations in both the section and navigation controlled by config.
    $$('[data-service]').forEach(link => {
      const service = C.services.find(item => item.key === link.dataset.service);
      if (!service) return;
      link.href = service.url;
      if (service.url === "#") {
        link.addEventListener("click", event => {
          event.preventDefault();
          link.classList.add("is-unavailable");
          const note = link.querySelector("small");
          if (note) note.textContent = "سيتم إتاحة الخدمة قريبًا";
        });
      }
    });
  }

  /* ---------- News ---------- */
  const newsGrid = $("#newsGrid");

  if (newsGrid && C && C.news) {
    const fmt = date =>
      new Intl.DateTimeFormat("ar-EG", {
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(new Date(date));

    newsGrid.innerHTML = C.news.map(n => `
      <article class="news${n.placeholder ? " news--ph" : ""}">
        <img src="assets/images/${n.image}" alt="" loading="lazy">
        <div class="news__body">
          <p class="news__meta">
            ${n.category}
            ${n.date ? ` – <time datetime="${n.date}">${fmt(n.date)}</time>` : ""}
          </p>
          <h3>${n.title}</h3>
          ${n.summary ? `
            <p>${n.summary}</p>
            <a class="more" href="${n.url}">اقرأ المزيد</a>
          ` : ""}
        </div>
      </article>
    `).join("");
  }

  /* ---------- Footer contact ---------- */
  const contactList = $("#contactList");

  if (contactList) {
    contactList.innerHTML = `
      <li>
        <span>📞</span>
        <a href="tel:01132318731" dir="ltr">01132318731</a>
      </li>

      <li>
        <span>📞</span>
        <a href="tel:01132318734" dir="ltr">01132318734</a>
      </li>

      <li>
        <span>💬</span>
        <a href="https://wa.me/201132318731"
           target="_blank"
           rel="noopener noreferrer">
          تواصل معنا عبر واتساب
        </a>
      </li>

      <li>
        <span>📍</span>
        <span>
          مدينة غرب قنا – على الطريق الغربي مباشرة عند مدخل قنا،
          بعد كومباوند جاردينز ساويرس.
        </span>
      </li>
    `;
  }

  /* ---------- Social media ---------- */
  if (C && C.social) {
    $$("[data-social]").forEach(a => {
      a.href = C.social[a.dataset.social] || "#";
    });
  }

  /* ---------- Year ---------- */
  const year = $("#year");

  if (year) {
    year.textContent = nf.format(new Date().getFullYear()).replace(/٬/g, "");
  }

  /* ---------- Site search ---------- */
  const searchBtn = $("#searchBtn");
  if (searchBtn) {
    const pages = [
      ["الرئيسية", "index.html"], ["عن المعهد والرؤية والرسالة", "about.html"],
      ["كلمات القيادات", "leadership.html"], ["التخصصات والبرامج الأكاديمية", "departments.html"],
      ["القبول والتسجيل والأوراق المطلوبة", "admissions.html"], ["الحياة الطلابية والأنشطة", "student-life.html"],
      ["التدريب والقاعات", "student-life.html#training"], ["الفعاليات واللقاءات", "student-life.html#events"],
      ["الأخبار والإعلانات", "news.html"], ["معرض الصور", "gallery.html"], ["الخدمات الإلكترونية", "index.html#eservices"],
      ["التواصل والعنوان", "contact.html"]
    ];
    const overlay = document.createElement("div");
    overlay.className = "site-search";
    overlay.hidden = true;
    overlay.innerHTML = `<div class="site-search__panel" role="dialog" aria-modal="true" aria-labelledby="siteSearchTitle"><button class="site-search__close" type="button" aria-label="إغلاق البحث">×</button><span class="eyebrow">TFM QENA</span><h2 id="siteSearchTitle">ابحث في الموقع</h2><label class="sr-only" for="siteSearchInput">كلمة البحث</label><input id="siteSearchInput" type="search" placeholder="اكتب كلمة أو موضوعًا..." autocomplete="off"><div class="site-search__results" aria-live="polite"></div></div>`;
    document.body.append(overlay);
    const input = $("#siteSearchInput", overlay);
    const results = $(".site-search__results", overlay);
    const close = () => { overlay.hidden = true; document.body.classList.remove("search-open"); searchBtn.focus(); };
    const render = value => {
      const q = value.trim().toLocaleLowerCase("ar");
      const matches = q ? pages.filter(([label]) => label.toLocaleLowerCase("ar").includes(q)) : pages.slice(0, 6);
      results.innerHTML = matches.length ? matches.map(([label, href]) => `<a href="${href}">${label}<span>←</span></a>`).join("") : `<p class="search-empty">لا توجد نتائج مطابقة. جرّب كلمة أخرى.</p>`;
    };
    searchBtn.addEventListener("click", () => { overlay.hidden = false; document.body.classList.add("search-open"); render(""); input.value = ""; input.focus(); });
    input.addEventListener("input", () => render(input.value));
    $(".site-search__close", overlay).addEventListener("click", close);
    overlay.addEventListener("click", event => { if (event.target === overlay) close(); });
    document.addEventListener("keydown", event => { if (event.key === "Escape" && !overlay.hidden) close(); });
  }

})();
