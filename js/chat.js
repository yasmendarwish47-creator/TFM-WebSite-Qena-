
/* =========================================================
   TFM SMART ASSISTANT – Updated Stable Version
   FAQ: data/tfm_faq_dataset.json
   Supports:
   - Finance Institute
   - Tourism & Hotels Institute
   - Alternative Questions
   - Extra Keywords
   - Arabic normalization
   - Fuzzy FAQ matching
   - Safe translation fallback
   ========================================================= */

(() => {
  "use strict";

  // 1. PAGE ELEMENTS
  const form = document.getElementById("chatForm");
  const input = document.getElementById("userInput");
  const messages = document.getElementById("chatMessages");
  const typing = document.getElementById("typing");

  if (!form || !input || !messages || !typing) {
    console.error("TFM Chatbot: Required HTML elements are missing.");
    return;
  }

  // 2. STATE
  let FAQ = [];
  let selectedInstitute = "";
  let pendingQuestion = "";
  let awaitingInstitute = false;
  let sending = false;
  let suggestionsPanel = null;

  const INSTITUTE_NAMES = {
    finance: "المعهد التكنولوجي العالي للعلوم المالية والإدارية بقنا",
    tourism: "المعهد التكنولوجي للسياحة والفنادق بقنا"
  };

  // 3. TEXT NORMALIZATION
  function normalize(value) {
    return String(value ?? "")
      .toLowerCase()
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[ؤئ]/g, "ء")
      .replace(/[ًٌٍَُِّْـ]/g, "")
      .replace(/[؟?!.,،؛:()[\]{}«»“”"'ـ]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  const STOP_WORDS = new Set([
    "ما", "ماذا", "هل", "من", "في", "عن", "على", "الي", "ايه",
    "ازاي", "كام", "عايز", "عاوزه", "ممكن", "هو", "هي", "اللي",
    "التي", "ده", "دي", "عندكم", "المعهد", "انا", "انت", "احنا",
    "بها", "بيه", "كان", "تكون", "يكون", "لو", "ولا", "و", "او",
    "ان", "دا", "ذلك", "منه", "فيه", "هيه", "يعني"
  ]);

  function words(value) {
    return normalize(value)
      .split(" ")
      .filter(w => w.length > 1 && !STOP_WORDS.has(w));
  }

  function toArray(value) {
    if (Array.isArray(value)) return value.filter(Boolean);

    if (typeof value === "string" && value.trim()) {
      return value
        .split(/[،,;\n|]/)
        .map(x => x.trim())
        .filter(Boolean);
    }

    return [];
  }

  // 4. EXTRA KEYWORDS
  const EXTRA_KEYWORDS = {
    "FIN-ADM-001": [
      "الشهادات المطلوبة", "المؤهلات المطلوبة",
      "الثانوية التجارية", "الدبلوم التجاري"
    ],
    "FIN-ADM-002": [
      "شروط القبول", "شروط التقديم",
      "ازاي اقدم", "طريقة التقديم"
    ],
    "FIN-ADM-003": [
      "التحويل من معهد آخر", "احول من معهد تاني", "نقل القيد"
    ],
    "FIN-ADM-004": [
      "التحويل من كلية", "معهد غير مناظر", "نقل القيد من كلية"
    ],
    "FIN-ACA-001": [
      "نظام الدراسة", "نظام 2+2",
      "عدد سنوات الدراسة", "نظام الساعات المعتمدة"
    ],
    "FIN-ACA-002": [
      "اقسام العلوم المالية",
      "تخصصات العلوم المالية والادارية",
      "المحاسبة والتمويل الدولي",
      "نظم معلومات الاعمال",
      "نظم التجارة الالكترونية"
    ],
    "TOU-ACA-002": [
      "اقسام السياحة والفنادق",
      "تخصصات السياحة والفنادق",
      "الدراسات السياحية", "ادارة الضيافة"
    ],
    "TOU-ACA-003": [
      "ادارة الاعمال السياحية",
      "ادارة شركات الطيران",
      "مسارات الدراسات السياحية"
    ],
    "TOU-ACA-004": [
      "ادارة وتشغيل الفنادق",
      "ادارة وتشغيل المطاعم",
      "مسارات ادارة الضيافة"
    ],
    "TOU-ACA-007": [
      "نظام الدراسة", "عدد سنوات الدراسة",
      "اربعة مستويات", "الفصول الدراسية", "الساعات المعتمدة"
    ],
    "FIN-GPA-001": [
      "الامتياز من كام", "ممتاز من كام", "امتياز المعدل التراكمي"
    ],
    "FIN-GPA-002": [
      "نظام التقديرات", "جدول التقديرات",
      "التقديرات بالنقاط", "النسب المئوية للتقديرات"
    ],
    "FIN-GPA-003": [
      "حساب المعدل الفصلي", "طريقة حساب GPA", "ازاي احسب GPA"
    ],
    "FIN-GPA-004": [
      "حساب المعدل التراكمي", "طريقة حساب CGPA", "ازاي احسب CGPA"
    ],
    "FIN-GPA-005": [
      "الفرق بين GPA وCGPA",
      "الفرق بين المعدل الفصلي والتراكمي"
    ],
    "TOU-GPA-001": [
      "الامتياز من كام", "ممتاز من كام", "امتياز المعدل التراكمي"
    ],
    "TOU-GPA-002": [
      "نظام التقديرات", "جدول التقديرات",
      "التقديرات بالنقاط", "النسب المئوية للتقديرات"
    ],
    "TOU-GPA-003": [
      "التقدير العام", "ممتاز من كام في المعدل التراكمي",
      "التقديرات العامة"
    ],
    "TOU-GPA-007": [
      "الفرق بين GPA وCGPA",
      "الفرق بين المعدل الفصلي والتراكمي"
    ],
    "TOU-GPA-008": [
      "حساب المعدل الفصلي", "طريقة حساب GPA", "ازاي احسب GPA"
    ],
    "TOU-GPA-009": [
      "حساب المعدل التراكمي", "طريقة حساب CGPA", "ازاي احسب CGPA"
    ],
    "TOU-GPA-010": [
      "النجاح في المادة من كام", "نسبة النجاح في المادة"
    ],
    "TOU-GPA-011": [
      "إعادة المادة", "اعادة المقرر", "اي محاولة تتحسب"
    ]
  };

  // 5. INSTITUTE DETECTION
  function detectInstitute(text) {
    const q = normalize(text);

    const finance =
      /(العلوم الماليه|المالي والاداري|الماليه والاداريه|محاسبه|تمويل دولي|نظم معلومات الاعمال|bis|التجاره الالكترونيه)/.test(q);

    const tourism =
      /(السياحه|سياحه|الفنادق|فندق|ضيافه|الدراسات السياحيه)/.test(q);

    if (finance && !tourism) return "finance";
    if (tourism && !finance) return "tourism";

    return "";
  }

  function detectInstituteChoice(text) {
    const q = normalize(text);

    if (/^(1|الاول|مالي|العلوم الماليه|العلوم الماليه والاداريه|المالي والاداري)$/.test(q)) {
      return "finance";
    }

    if (/^(2|الثاني|التاني|سياحه|السياحه|الفنادق|السياحه والفنادق)$/.test(q)) {
      return "tourism";
    }

    return detectInstitute(q);
  }

  function getInstitute(value) {
    const name = normalize(value);

    if (
      name.includes("الماليه") ||
      name.includes("الاداريه") ||
      name.includes("finance")
    ) {
      return "finance";
    }

    if (
      name.includes("السياحه") ||
      name.includes("الفنادق") ||
      name.includes("tourism") ||
      name.includes("hotel")
    ) {
      return "tourism";
    }

    return "general";
  }

  // 6. LOAD FAQ DATABASE
  async function loadFAQ() {
    const dataURL = new URL(
      "./data/tfm_faq_dataset.json",
      document.baseURI
    );

    const response = await fetch(dataURL, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(
        `Database HTTP Error: ${response.status}`
      );
    }

    const data = await response.json();

    // Supports both an array and an object containing questions
    const records = Array.isArray(data)
      ? data
      : data.questions || data.faq || data.data || [];

    if (!Array.isArray(records)) {
      throw new Error("Invalid FAQ database structure.");
    }

    FAQ = records
      .filter(item => {
        return item &&
          (item.Official_Answer_AR ||
           item.answer ||
           item.Answer ||
           item.answer_ar) &&
          (item.Question ||
           item.question ||
           item.question_ar);
      })
      .map(item => {
        const id = String(
          item.Question_ID ||
          item.question_id ||
          item.id ||
          ""
        );

        const question =
          item.Question ||
          item.question ||
          item.question_ar ||
          "";

        const answer =
          item.Official_Answer_AR ||
          item.answer ||
          item.Answer ||
          item.answer_ar ||
          "";

        const alternatives = [
          ...toArray(item.Alternative_Questions),
          ...toArray(item.alternative_questions),
          ...toArray(item.alternatives),
          ...toArray(item.Alternative_Questions_AR)
        ];

        const keywords = [
          ...toArray(item.Keywords),
          ...toArray(item.keywords),
          ...toArray(item.Keyword),
          ...alternatives,
          ...(EXTRA_KEYWORDS[id] || [])
        ];

        return {
          id,
          institute: getInstitute(
            item.Institute ||
            item.institute ||
            item.institution ||
            item.Institute_Name ||
            ""
          ),
          question: String(question),
          answer: String(answer),
          keywords: [...new Set([
            question,
            ...keywords
          ])],
          source:
            item.Source_Document_and_Article ||
            item.source ||
            item.Source ||
            "",
          page:
            item.Printed_Page ||
            item.page ||
            ""
        };
      });

    if (!FAQ.length) {
      throw new Error(
        "No valid questions found in FAQ database."
      );
    }

    console.info(
      "TFM FAQ Database Loaded:",
      FAQ.length
    );

    console.info(
      "Finance:",
      FAQ.filter(x => x.institute === "finance").length
    );

    console.info(
      "Tourism:",
      FAQ.filter(x => x.institute === "tourism").length
    );

    console.info(
      "General:",
      FAQ.filter(x => x.institute === "general").length
    );

    return true;
  }

  // IMPORTANT: Initialize database before answering questions.
  const faqReady = loadFAQ().catch(error => {
    console.error("TFM FAQ Loading Error:", error);
    FAQ = [];
    return false;
  });

  // 7. SAFE ANSWER DISPLAY
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function renderAnswer(value) {
    const safe = escapeHTML(value);

    return safe
      .split(/\n{2,}/)
      .map(block => {
        const trimmed = block.trim();

        if (!trimmed) return "";

        if (/^#{1,3}\s/.test(trimmed)) {
          const heading = trimmed.replace(/^#{1,3}\s*/, "");

          return `<h3 class="bot-answer-heading">${heading.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")}</h3>`;
        }

        const lines = trimmed.split("\n").map(line =>
          line
            .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
            .replace(/^[-•]\s+/, "• ")
        );

        return `<p>${lines.join("<br>")}</p>`;
      })
      .join("");
  }

  function addMessage(text, type) {
    const el = document.createElement("div");

    el.className = `message ${type}`;

    if (type === "bot-message") {
      el.innerHTML = renderAnswer(text);
    } else {
      el.textContent = String(text ?? "");
    }

    el.style.whiteSpace = "normal";
    el.style.overflowWrap = "anywhere";
    el.style.maxHeight = "none";
    el.style.height = "auto";
    el.style.flex = "0 0 auto";

    messages.appendChild(el);

    requestAnimationFrame(() => {
      messages.scrollTop = messages.scrollHeight;

      requestAnimationFrame(() => {
        messages.scrollTop = messages.scrollHeight;
      });
    });
  }

  function formatAnswer(item) {
    if (!item) {
      return "الإجابة غير موجودة في قاعدة البيانات حاليًا.";
    }

    let result = item.answer;

    if (item.source) {
      result += `\n\n📚 المصدر: ${item.source}`;
    }

    if (item.page) {
      result += `\n📄 الصفحة: ${item.page}`;
    }

    return result;
  }

  function byId(id) {
    return FAQ.find(item => item.id === id) || null;
  }

  // 8. ACADEMIC INTENT
  function detectAcademicType(text) {
    const q = normalize(text);

    if (/(نظام الدراسه|نظام الساعات المعتمده|عدد سنوات الدراسه|مده الدراسه|كام سنه|اربعه مستويات|اربع سنوات|الفصول الدراسيه|نظام 2\s*\+\s*2)/.test(q)) {
      return "study";
    }

    if (/(نظام التقديرات|التقديرات والنقاط|جدول التقديرات|درجات التقديرات|التقدير من كام|النسبه المئويه لكل تقدير)/.test(q)) {
      return "grades";
    }

    if (/(الامتياز|امتياز|ممتاز من كام|تقدير ممتاز)/.test(q)) {
      return "honors";
    }

    if (
      /(الفرق بين|الفرق ما بين).*(gpa|cgpa|المعدل|التراكمي)/.test(q) ||
      /(gpa|cgpa).*(الفرق)/.test(q)
    ) {
      return "difference";
    }

    if (/(جيد جدا|جيد جداً)/.test(q) &&
        /(من كام|معدل|cgpa|تراكمي|تقدير)/.test(q)) {
      return "goodVery";
    }

    if (/(مقبول من كام|التقدير مقبول)/.test(q)) return "acceptable";
    if (/(جيد من كام|التقدير جيد)/.test(q)) return "good";

    if (/(التقدير العام|التقديرات العامه|التقدير التراكمي العام|ممتاز في المعدل التراكمي)/.test(q)) {
      return "overall";
    }

    if (/(النجاح في الماده|ناجح في الماده|النجاح من كام|نسبه النجاح)/.test(q)) {
      return "pass";
    }

    if (/(اعاده الماده|اعدت ماده|اعاده مقرر|المحاوله تتحسب)/.test(q)) {
      return "repeat";
    }

    if (/(المعدل التراكمي|التراكمي|cgpa|سي جي بي ايه)/.test(q)) {
      return "cgpa";
    }

    if (/(المعدل الفصلي|gpa|جي بي ايه)/.test(q)) {
      return "gpa";
    }

    return "";
  }

  const ACADEMIC_IDS = {
    finance: {
      study: "FIN-ACA-001",
      grades: "FIN-GPA-002",
      honors: "FIN-GPA-001",
      difference: "FIN-GPA-005",
      cgpa: "FIN-GPA-004",
      gpa: "FIN-GPA-003",
      overall: "FIN-GPA-001",
      goodVery: "FIN-GPA-001",
      good: "FIN-GPA-001",
      acceptable: "FIN-GPA-001",
      pass: "",
      repeat: "FIN-GPA-009"
    },

    tourism: {
      study: "TOU-ACA-007",
      grades: "TOU-GPA-002",
      honors: "TOU-GPA-001",
      difference: "TOU-GPA-007",
      cgpa: "TOU-GPA-009",
      gpa: "TOU-GPA-008",
      overall: "TOU-GPA-003",
      goodVery: "TOU-GPA-004",
      good: "TOU-GPA-005",
      acceptable: "TOU-GPA-006",
      pass: "TOU-GPA-010",
      repeat: "TOU-GPA-011"
    }
  };

  function institutePrompt(question) {
    pendingQuestion = question;
    awaitingInstitute = true;

    return "الإجابة دي بتختلف حسب لائحة كل معهد. تقصد أي معهد؟\n\n1️⃣ المعهد التكنولوجي العالي للعلوم المالية والإدارية بقنا\n2️⃣ المعهد التكنولوجي للسياحة والفنادق بقنا\n\nاكتب 1 أو 2، أو اكتب اسم المعهد.";
  }

  function answerAcademic(type, institute, originalQuestion) {
    if (!institute) {
      return institutePrompt(originalQuestion);
    }

    const id = ACADEMIC_IDS[institute]?.[type];
    const item = id ? byId(id) : null;

    if (item) return formatAnswer(item);

    return "المعلومة دي غير موجودة في قاعدة البيانات الحالية للمعهد المحدد. يفضل مراجعة شؤون الطلاب للتأكد.";
  }

  // 9. ADMISSION AND DOCUMENTS
  function isDocumentsQuestion(q) {
    return /(الاوراق المطلوبه|الاوراق اللازمه|المستندات المطلوبه|الورق المطلوب للتقديم|اوراق التقديم|ايه الورق المطلوب)/.test(q);
  }

  function documentsAnswer() {
    return "## قائمة المستندات المطلوبة\n\nتأكد من تجهيز المستندات التالية قبل التوجه لاستكمال إجراءات القيد.\n\n**01** أصل بطاقة الترشيح النهائية.\n\n**02** أصل شهادة المؤهل الدراسي.\n\n**03** أصل شهادة الميلاد المميكنة.\n\n**04** صورة بطاقة الرقم القومي للطالب.\n\n**05** صورة بطاقة الرقم القومي لولي الأمر.\n\n**06** عدد 6 صور شخصية حديثة مقاس 4×6.\n\n**07** للطلاب الذكور: نموذج 2 جند أساسي + نموذج 6 جند أو 7 جند.";
  }

  function isAdmissionQuestion(q) {
    return /(شروط القبول|شروط التقديم|شروط القيد|ما شروط القبول|ايه شروط التقديم)/.test(q);
  }

  function admissionAnswer(institute, question) {
    if (!institute) {
      return institutePrompt(question);
    }

    const id = institute === "tourism"
      ? "TOU-ADM-004"
      : "FIN-ADM-002";

    const item = byId(id);

    return item
      ? formatAnswer(item)
      : "شروط القبول غير متاحة في قاعدة البيانات الحالية.";
  }

  // 10. PROGRAMS
  function isProgramsQuestion(q) {
    return /(الاقسام والتخصصات|التخصصات المتاحه|التخصصات الموجوده|البرامج الدراسيه|ايه التخصصات|ما هي التخصصات|الاقسام الموجوده|الاقسام المتاحه|تخصصات المعهد|ما هي الاقسام|ايه الاقسام)/.test(q);
  }

  function programsAnswer(institute) {
    if (institute === "finance") {
      return formatAnswer(byId("FIN-ACA-002"));
    }

    if (institute === "tourism") {
      const main = byId("TOU-ACA-002");
      const travel = byId("TOU-ACA-003");
      const hospitality = byId("TOU-ACA-004");

      return [
        main && formatAnswer(main),
        travel && formatAnswer(travel),
        hospitality && formatAnswer(hospitality)
      ].filter(Boolean).join("\n\n");
    }

    const general = byId("GEN-ACA-001");

    if (general) return formatAnswer(general);

    return "التخصصات تختلف حسب المعهد. حدّد المعهد لأعرض لك التخصصات الصحيحة.";
  }

  // 11. FAQ MATCHING
  function similarity(item, question) {
    const q = normalize(question);
    const questionWords = new Set(words(q));

    let best = 0;

    const allKeywords = [
      item.question,
      ...(item.keywords || [])
    ];

    for (const keyword of allKeywords) {
      const k = normalize(keyword);

      if (!k) continue;

      if (q === k) {
        best = Math.max(best, 100);
        continue;
      }

      if (q.includes(k) || k.includes(q)) {
        best = Math.max(
          best,
          70 + Math.min(k.length, 30) / 3
        );
        continue;
      }

      const keywordWords = words(k);

      if (!keywordWords.length) continue;

      const hits = keywordWords.filter(
        word => questionWords.has(word)
      ).length;

      const ratio = hits / keywordWords.length;

      best = Math.max(
        best,
        ratio * 45 + (hits >= 2 ? hits * 3 : 0)
      );
    }

    return best;
  }

  function findBestFAQ(question, institute) {
    const pool = FAQ.filter(item =>
      item.institute === "general" ||
      !institute ||
      item.institute === institute
    );

    const ranked = pool
      .map(item => ({
        item,
        score: similarity(item, question)
      }))
      .sort((a, b) => b.score - a.score);

    if (!ranked.length || ranked[0].score < 22) {
      return null;
    }

    if (
      !institute &&
      ranked[0].item.institute !== "general"
    ) {
      return "ASK_INSTITUTE";
    }

    // Avoid returning a weak or ambiguous match.
    if (
      ranked.length > 1 &&
      !institute &&
      ranked[0].item.institute !== "general" &&
      ranked[1].item.institute !== "general" &&
      ranked[0].item.institute !== ranked[1].item.institute &&
      ranked[0].score - ranked[1].score < 8
    ) {
      return "ASK_INSTITUTE";
    }

    return ranked[0].item;
  }

  // 12. MAIN ANSWER ROUTER
  function answerQuestion(originalQuestion) {
    const q = normalize(originalQuestion);

    if (!FAQ.length) {
      return "قاعدة البيانات غير متاحة حاليًا. تأكد من وجود ملف data/tfm_faq_dataset.json وتشغيل الموقع باستخدام Live Server.";
    }

    const detected = detectInstitute(q);
    const institute = detected || selectedInstitute;

    if (detected) {
      selectedInstitute = detected;
    }

    if (isDocumentsQuestion(q)) {
      return documentsAnswer();
    }

    if (isAdmissionQuestion(q)) {
      return admissionAnswer(institute, originalQuestion);
    }

    const academicType = detectAcademicType(q);

    if (academicType) {
      return answerAcademic(
        academicType,
        institute,
        originalQuestion
      );
    }

    if (isProgramsQuestion(q)) {
      return programsAnswer(institute);
    }

    const match = findBestFAQ(
      originalQuestion,
      institute
    );

    if (match === "ASK_INSTITUTE") {
      return institutePrompt(originalQuestion);
    }

    if (match) {
      return formatAnswer(match);
    }

    return "مش لاقي إجابة موثقة للسؤال ده في قاعدة البيانات الحالية. جرّب صياغة السؤال بطريقة تانية أو حدّد اسم المعهد.";
  }

  // 13. RESPOND
  function respond(question) {
    const q = normalize(question);

    if (!q) return "اكتب سؤالك الأول.";

    if (awaitingInstitute) {
      const choice = detectInstituteChoice(q);

      if (!choice) {
        return "من فضلك اكتب 1 للعلوم المالية والإدارية أو 2 للسياحة والفنادق.";
      }

      selectedInstitute = choice;
      awaitingInstitute = false;

      const original = pendingQuestion;
      pendingQuestion = "";

      return answerQuestion(original);
    }

    if (/^(السلام عليكم|السلام|اهلا|مرحبا|صباح الخير|مساء الخير)/.test(q)) {
      return "أهلًا بيك في مساعد TFM ❤️\nأقدر أساعدك في القبول والتقديم والتحويل ونظام الدراسة والتقديرات والمعدل والتسجيل.";
    }

    if (/(شكرا|متشكر|تسلم|ميرسي)/.test(q)) {
      return "العفو، تحت أمرك ❤️";
    }

    if (/(غير المعهد|تغيير المعهد|الغاء اختيار المعهد|اختيار معهد اخر)/.test(q)) {
      selectedInstitute = "";
      pendingQuestion = "";
      awaitingInstitute = false;

      return "تم إلغاء اختيار المعهد. اسأل سؤالك، وسأطلب منك تحديد المعهد إذا كانت الإجابة تختلف.";
    }

    const detected = detectInstitute(q);

    if (detected) {
      selectedInstitute = detected;

      if (/^(معهد )?(العلوم الماليه والاداريه|العلوم الماليه|السياحه والفنادق|السياحه)$/.test(q)) {
        return `تم اختيار ${INSTITUTE_NAMES[detected]}. اسألني عن أي معلومة تخص المعهد.`;
      }
    }

    return answerQuestion(question);
  }

  // 14. SEND MESSAGE
  async function send(question) {
    const value = String(question || "").trim();

    if (!value || sending) return;

    sending = true;

    if (suggestionsPanel) {
      suggestionsPanel.classList.add("tfm-suggestions--hidden");
      suggestionsPanel.classList.remove("tfm-suggestions--compact");
    }

    addMessage(value, "user-message");

    input.value = "";
    typing.style.display = "block";

    try {
      // Wait until the database is ready.
      await faqReady;

      // Generate the original Arabic answer.
      let answer = respond(value);

      // Translation is optional. Failure must not break the chatbot.
      try {
        const languageApi = window.TFM_LANG;

        if (
          languageApi &&
          typeof languageApi.get === "function" &&
          typeof languageApi.translate === "function"
        ) {
          const lang = languageApi.get();

          if (lang && lang !== "ar") {
            const translated = await languageApi.translate(
              answer,
              lang,
              "ar"
            );

            if (
              typeof translated === "string" &&
              translated.trim()
            ) {
              answer = translated;
            }
          }
        }
      } catch (translationError) {
        console.warn(
          "TFM translation failed. Showing original answer.",
          translationError
        );
      }

      addMessage(answer, "bot-message");

    } catch (error) {
      console.error("TFM Chatbot send error:", error);

      addMessage(
        "حصلت مشكلة أثناء معالجة السؤال. راجع Console لمعرفة سبب المشكلة.",
        "bot-message"
      );

    } finally {
      typing.style.display = "none";
      sending = false;

      if (suggestionsPanel) {
        suggestionsPanel.classList.remove("tfm-suggestions--hidden");
        suggestionsPanel.classList.add("tfm-suggestions--compact");
      }

      input.focus();
    }
  }

  // 15. FORM SUBMISSION
  form.addEventListener("submit", event => {
    event.preventDefault();
    send(input.value);
  });

  // 16. QUICK SUGGESTIONS
  function setupQuickSuggestions() {
    document.querySelectorAll(
      ".quick-btn, .tfm-suggestions"
    ).forEach(el => el.remove());

    const suggestions = [
      {
        icon: "📄",
        title: "أوراق التقديم",
        question: "ما الأوراق المطلوبة للتقديم؟"
      },
      {
        icon: "🎓",
        title: "شروط القبول",
        question: "ما شروط القبول والتقديم؟"
      },
      {
        icon: "🔄",
        title: "التحويل",
        question: "هل يمكن التحويل من معهد آخر؟"
      },
      {
        icon: "📊",
        title: "نظام التقديرات",
        question: "ما نظام التقديرات في المعهد؟"
      },
      {
        icon: "🧮",
        title: "حساب المعدل",
        question: "كيف يتم حساب المعدل التراكمي CGPA؟"
      },
      {
        icon: "📚",
        title: "نظام الدراسة",
        question: "ما نظام الدراسة في المعهد؟"
      }
    ];

    const oldStyle = document.getElementById(
      "tfm-suggestions-style"
    );

    if (oldStyle) oldStyle.remove();

    const style = document.createElement("style");
    style.id = "tfm-suggestions-style";

    style.textContent = `
      .tfm-suggestions {
        direction:rtl;
        width:100%;
        box-sizing:border-box;
        margin:10px 0;
        padding:12px 14px;
        border:1px solid #dce9e5;
        border-radius:18px;
        background:linear-gradient(145deg,#f8fbfa,#f1f7f5);
        font-family:inherit;
        min-height:0;
        transition:all .2s ease;
      }

      .tfm-suggestions--hidden {
        display:none!important;
      }

      .tfm-suggestions--compact {
        margin:7px 0;
        padding:8px 10px;
        border-radius:14px;
      }

      .tfm-suggestions__head {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        margin-bottom:9px;
      }

      .tfm-suggestions__title {
        color:#174f4a;
        font-size:15px;
        font-weight:800;
        margin:0;
      }

      .tfm-suggestions__hint {
        color:#71827e;
        font-size:11px;
        margin:0;
      }

      .tfm-suggestions__grid {
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:8px;
        width:100%;
      }

      .tfm-suggestion {
        display:flex;
        align-items:center;
        justify-content:center;
        gap:7px;
        width:100%;
        min-height:43px;
        box-sizing:border-box;
        border:1px solid #dce9e5;
        border-radius:13px;
        padding:8px 9px;
        background:#fff;
        color:#285b55;
        font:inherit;
        font-size:13px;
        font-weight:800;
        cursor:pointer;
        transition:background .18s ease,border-color .18s ease;
      }

      .tfm-suggestion:hover {
        background:#eaf4f1;
        border-color:#9fc8bd;
      }

      .tfm-suggestion:focus-visible {
        outline:3px solid rgba(39,126,110,.25);
        outline-offset:2px;
      }

      .tfm-suggestion__icon {
        font-size:15px;
        flex-shrink:0;
      }

      .tfm-suggestions--compact .tfm-suggestions__head {
        margin-bottom:5px;
      }

      .tfm-suggestions--compact .tfm-suggestions__title {
        font-size:12px;
      }

      .tfm-suggestions--compact .tfm-suggestions__hint {
        display:none;
      }

      .tfm-suggestions--compact .tfm-suggestions__grid {
        display:flex;
        flex-wrap:wrap;
        gap:6px;
      }

      .tfm-suggestions--compact .tfm-suggestion {
        width:auto;
        min-height:30px;
        padding:5px 9px;
        border-radius:999px;
        font-size:11px;
        gap:5px;
      }

      .tfm-suggestions--compact .tfm-suggestion__icon {
        font-size:12px;
      }

      .chat-card {
        min-height:650px;
        height:650px;
        display:flex;
        flex-direction:column;
        overflow:hidden;
      }

      #chatMessages {
        flex:1 1 auto;
        min-height:0;
        overflow-y:auto;
        overscroll-behavior:contain;
        scroll-behavior:smooth;
      }

      #chatMessages .message {
        flex:0 0 auto;
        max-height:none!important;
        height:auto!important;
        min-height:0;
        white-space:normal!important;
        overflow:visible!important;
        overflow-wrap:anywhere;
        line-height:1.9;
        padding-top:14px;
        padding-bottom:14px;
        box-sizing:border-box;
      }

      #chatMessages .bot-answer-heading {
        margin:0 0 10px;
        color:#174f4a;
        font-size:1.08em;
        font-weight:800;
        line-height:1.7;
      }

      #chatMessages .bot-message p {
        margin:0 0 10px;
      }

      #chatMessages .bot-message p:last-child {
        margin-bottom:0;
      }

      #chatMessages .bot-message strong {
        font-weight:800;
        color:#174f4a;
      }

      #typing {
        flex-shrink:0;
      }

      @media(max-width:650px) {
        .tfm-suggestions {
          padding:10px;
        }

        .tfm-suggestions__head {
          align-items:center;
        }

        .tfm-suggestions__grid {
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:7px;
        }

        .tfm-suggestion {
          min-height:40px;
          font-size:12px;
          padding:7px 5px;
        }

        .tfm-suggestions--compact .tfm-suggestions__grid {
          gap:5px;
        }

        .tfm-suggestions--compact .tfm-suggestion {
          min-height:28px;
          font-size:10px;
          padding:4px 7px;
        }

        .chat-card {
          min-height:610px;
          height:610px;
        }

        #chatMessages {
          min-height:0;
        }
      }
    `;

    document.head.appendChild(style);

    const panel = document.createElement("section");

    panel.className = "tfm-suggestions";
    panel.setAttribute("aria-label", "الأسئلة المقترحة");

    suggestionsPanel = panel;

    const header = document.createElement("div");
    header.className = "tfm-suggestions__head";

    const title = document.createElement("p");
    title.className = "tfm-suggestions__title";
    title.textContent = "✨ اسأل عن";

    const hint = document.createElement("p");
    hint.className = "tfm-suggestions__hint";
    hint.textContent = "اختار موضوعًا للبدء بسرعة";

    header.append(title, hint);

    const grid = document.createElement("div");
    grid.className = "tfm-suggestions__grid";

    suggestions.forEach(item => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "tfm-suggestion";
      button.title = item.question;

      const icon = document.createElement("span");
      icon.className = "tfm-suggestion__icon";
      icon.textContent = item.icon;

      const label = document.createElement("span");
      label.textContent = item.title;

      button.append(icon, label);

      button.addEventListener("click", () => {
        send(item.question);
      });

      grid.appendChild(button);
    });

    panel.append(header, grid);

    if (form.parentElement) {
      form.parentElement.insertBefore(panel, form);
    } else if (messages.parentElement) {
      messages.parentElement.insertBefore(
        panel,
        messages.nextSibling
      );
    }
  }

  // 17. INITIALIZATION
  setupQuickSuggestions();

  console.info("TFM Chatbot initialized.");

  faqReady.then(loaded => {
    if (loaded) {
      console.info(
        "TFM Smart Assistant is ready.",
        FAQ.length,
        "FAQ records loaded."
      );
    } else {
      console.error(
        "TFM Smart Assistant started without a database."
      );
    }
  });

})();
