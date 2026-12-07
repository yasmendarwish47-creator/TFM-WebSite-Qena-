/* =========================================================
   TFM Qena – editable site configuration
   Everything here can be changed without touching main.js.
   value: null  => shown as "—" until an official figure is supplied.
   ========================================================= */
window.TFM_CONFIG = {
  // Destination URLs for e-services. Replace "#" with real links.
  services: [
    
    {
  key: "results",
  title: "نتيجة الامتحانات",
  desc: "استعلم عن نتيجتك الامتحانية إلكترونيًا.",
  url: "https://script.google.com/macros/s/AKfycbzIma1LHCoo9HWPvavZWvja8S3JlfPjbPylihTarCsoAEhd8olFjufDBkxtK2BZZHA/exec",
  featured: true
    },
 
    
{
  key: "portal",
  title: "منصة الطالب",
  desc: "ادخل إلى منصة التعلم الإلكتروني ومتابعة المقررات الدراسية.",
  url: "https://tfmqena.com/lms/",
  featured: true
},

    { key: "lectures", title: "جداول المحاضرات",     desc: "مواعيد المحاضرات لكل فرقة.",       url: "#" },
    { key: "exams",    title: "جداول الامتحانات",    desc: "مواعيد وقاعات الامتحانات.",        url: "#" },
    { key: "seat",     title: "رقم الجلوس",           desc: "استعلم عن رقم جلوسك قبل الامتحان.", url: "#" },
    { key: "committees", title: "اللجان وأماكن الامتحان", desc: "تعرف على لجنتك ومقر انعقاد الامتحان.", url: "#" },
    { key: "library",  title: "المكتبة الإلكترونية", desc: "مراجع وكتب للطلاب.",               url: "#" },
    { key: "news",     title: "الإعلانات الأكاديمية", desc: "آخر قرارات وتنبيهات المعهد.",     url: "news.html" }
  ],

  // Statistics. null = official figure not yet supplied.
  stats: [
    { label: "طالب وطالبة",       value: null },
    { label: "خريج",              value: null },
    { label: "أقسام علمية",       value: 2 },
    { label: "سنوات من التميز",   value: null }
  ],

  // News. Only add real announcements. image = file in assets/images
  news: [
    { title: "بدء فعاليات حفل تخرج دفعة 2025", date: "2025-11-23", category: "حفلات التخرج",
      summary: "أُعلن عن بدء فعاليات حفل تخرج دفعة 2025.", image: "hall.jpg", url: "news.html" },
  ],

  // Contact details. Replace placeholders when official data is provided.
  contact: {
    address: "[العنوان الرسمي – قنا، مصر]",
    phone:   "[رقم الهاتف]",
    email:   "[البريد الإلكتروني الرسمي]"
  },

  social: { facebook: "https://www.facebook.com/share/1KgYQsszBu/", instagram: "https://www.instagram.com/tfm.qena?gwpx=MTh4aTZqdGxmZHlmYg==", tiktok: "https://www.tiktok.com/@tfmqena?_r=1&_t=ZS-9BkvhRNhscE" },
  heroInterval: 6000
};
