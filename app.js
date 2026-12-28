const navItems = [...document.querySelectorAll(".nav-item[data-view]")];
const pageViews = [...document.querySelectorAll(".page-view")];
const pageLabel = document.querySelector("#page-label");
const sidebar = document.querySelector("#sidebar");
const mobileMenu = document.querySelector("#mobile-menu");
const bookingAppFrame = document.querySelector("#booking-app-frame");
const bookingAppFallback = document.querySelector("#booking-app-fallback");
const welcomeScreen = document.querySelector("#welcome-screen");
const enterDashboardButton = document.querySelector("#enter-dashboard");
const appShell = document.querySelector(".app-shell");

const viewLabels = {
  home: "DASHBOARD",
  plans: "PLANS",
  appointment: "BOOK AN APPOINTMENT",
  services: "SERVICES & ABOUT",
  policies: "POLICIES & TERMS",
  achievements: "ACHIEVEMENTS",
};

let bookingLoaded = false;
let bookingStarted = false;
let currentBookingMode = "book";
let bookingLoadTimer = null;

function getBookingUrl(mode = "book") {
  const endpoint = bookingAppFrame.dataset.endpoint.trim();
  if (!endpoint) return null;

  const url = new URL(endpoint);

  if (mode === "lookup") {
    url.searchParams.set("mode", "lookup");
  } else {
    url.searchParams.delete("mode");
  }

  return url.toString();
}

function showBookingLoading(message = "Loading your appointment portal…") {
  bookingAppFallback.textContent =
  window.pspTranslate?.(message) || message;
  bookingAppFallback.hidden = false;
}

function hideBookingLoading() {
  bookingAppFallback.hidden = true;
}

function loadBookingApp(mode = "book") {
  const url = getBookingUrl(mode);
  if (!url) {
    showBookingLoading("The appointment portal URL is missing.");
    return;
  }

  currentBookingMode = mode;

  // Show the iframe without restarting it if it is already loaded
  bookingAppFrame.hidden = false;

  if (bookingStarted && bookingLoaded) {
    const currentUrl = new URL(bookingAppFrame.src);
    const nextUrl = new URL(url);

    // Reload only when switching between booking and lookup modes
    if (currentUrl.href !== nextUrl.href) {
      bookingLoaded = false;
      bookingStarted = false;
    } else {
      hideBookingLoading();
      return;
    }
  }

  if (bookingStarted) {
    showBookingLoading();
    return;
  }

  showBookingLoading();
  bookingStarted = true;

  clearTimeout(bookingLoadTimer);

  bookingLoadTimer = setTimeout(() => {
    if (!bookingLoaded) {
      showBookingLoading(
        "The portal is taking longer than expected. Please wait or retry."
      );
    }
  }, 12000);

  bookingAppFrame.src = url;
}

function preloadBookingApp() {
  // Warm the normal booking page in the background.
  // Do not overwrite a booking/lookup page that has already started.
  if (!bookingStarted) {
    loadBookingApp("book");
  }
}

bookingAppFrame.addEventListener("load", () => {
  bookingLoaded = true;
  bookingStarted = true;
  clearTimeout(bookingLoadTimer);
  hideBookingLoading();
});

function showView(viewName, bookingMode = "book") {
  if (!viewLabels[viewName]) return;

  pageViews.forEach((view) => {
    const isCurrent = view.id === `view-${viewName}`;
    view.hidden = !isCurrent;
    view.classList.toggle("is-visible", isCurrent);
  });

  navItems.forEach((item) => {
    const isCurrent = item.dataset.view === viewName;
    item.classList.toggle("is-active", isCurrent);

    if (isCurrent) {
      item.setAttribute("aria-current", "page");
    } else {
      item.removeAttribute("aria-current");
    }
  });

  const englishPageLabel = viewLabels[viewName];

  pageLabel.textContent =
  window.pspTranslate?.(englishPageLabel) || englishPageLabel;
  sidebar.classList.remove("is-open");
  mobileMenu.setAttribute("aria-expanded", "false");

  if (viewName === "appointment") {
    loadBookingApp(bookingMode);
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function enterDashboard() {
  enterDashboardButton.disabled = true;
  welcomeScreen.classList.add("is-exiting");

  const delay = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches
    ? 0
    : 420;

  window.setTimeout(() => {
    welcomeScreen.hidden = true;
    welcomeScreen.setAttribute("aria-hidden", "true");
    appShell.hidden = false;
    appShell.classList.add("is-entering");

    showView("home");

    // Start loading the booking page before the user needs it.
    preloadBookingApp();

    document.querySelector("#welcome-title").focus({
      preventScroll: true,
    });
  }, delay);
}

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    showView(item.dataset.view);
  });
});

document.querySelectorAll("[data-view-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();

    showView(
      link.dataset.viewLink,
      link.dataset.bookingMode || "book"
    );
  });
});

enterDashboardButton.addEventListener("click", enterDashboard);

mobileMenu.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("is-open");
  mobileMenu.setAttribute("aria-expanded", String(isOpen));
});

document
  .querySelector("#registration-form")
  ?.addEventListener("submit", (event) => {
    event.preventDefault();

    const status = document.querySelector("#registration-status");

    if (status) {
      status.textContent =
        "Your details have not been sent or saved. " +
        "Please contact us to complete your registration.";
    }
  });


/* =========================================
   PARIVAR SANDHI POINT — ENGLISH / HINDI
   Custom bilingual website translation
   ========================================= */

(() => {
  const toggle = document.getElementById("language-toggle");
  const label = document.getElementById("language-label");

  if (!toggle || !label) return;

  let currentLanguage = "en";

  /*
   * Text is matched after whitespace normalization.
   * Keep the English keys as the original website text.
   */
  const translations = {
    // Welcome screen
    "A NEW WAY FORWARD": "एक नई शुरुआत",
    "Together": "साथ",
    "Forever": "हमेशा",
    "Better": "बेहतर",
    "A thoughtful space for better conversations, stronger relationships, and happier families.":
      "बेहतर बातचीत, मजबूत रिश्तों और खुशहाल परिवारों के लिए एक संवेदनशील और सहयोगपूर्ण स्थान।",
    "Explore the dashboard": "डैशबोर्ड देखें",
    "LISTEN": "सुनें",
    "UNDERSTAND": "समझें",
    "RESOLVE": "समाधान करें",
    "TOGETHER, ONE CONVERSATION AT A TIME":
      "हर बातचीत के साथ, साथ-साथ आगे बढ़ें",
    "EST. WITH CARE": "अपनत्व और देखभाल के साथ",

    // Navigation and header
    "RELATIONSHIP GUIDANCE": "रिश्तों के लिए मार्गदर्शन",
    "COUPLES & FAMILIES": "जोड़े और परिवार",
    "PARIVAR SANDHI POINT": "परिवार संधि पॉइंट",
    "Dashboard": "डैशबोर्ड",
    "Plans": "सेशन प्लान",
    "Book an appointment": "अपॉइंटमेंट बुक करें",
    "Services & About": "सेवाएँ और परिचय",
    "Policies & Terms": "नीतियाँ और शर्तें",
    "Guidance for every family": "हर परिवार के लिए मार्गदर्शन",
    "DASHBOARD": "डैशबोर्ड",
    "PLANS": "सेशन प्लान",
    "BOOK AN APPOINTMENT": "अपॉइंटमेंट बुक करें",
    "SERVICES & ABOUT": "सेवाएँ और परिचय",
    "POLICIES & TERMS": "नीतियाँ और शर्तें",
    "Main navigation": "मुख्य नेविगेशन",
    "Open navigation": "नेविगेशन खोलें",
    "Parivar Sandhi Point dashboard": "परिवार संधि पॉइंट डैशबोर्ड",
    "Back to dashboard": "डैशबोर्ड पर वापस जाएँ",

    // Sidebar
    "Small, honest conversations can open a new way forward.":
      "छोटी और ईमानदार बातचीत भी आगे बढ़ने का नया रास्ता खोल सकती है।",
    "ONE STEP AT A TIME": "एक समय में एक कदम",
    "Relationship guidance": "रिश्तों के लिए मार्गदर्शन",

    // Dashboard introduction
    "RELATIONSHIP GUIDANCE, AT YOUR PACE":
      "आपकी सुविधा के अनुसार रिश्तों के लिए मार्गदर्शन",
    "Make room for": "जगह बनाएँ",
    "understanding.": "एक-दूसरे को समझने के लिए।",
    "A calm place to find support, choose your next step, and keep track of your sessions.":
      "सहयोग पाने, अगला कदम चुनने और अपने सेशन्स की जानकारी रखने के लिए एक शांत और सहयोगपूर्ण जगह।",
    "Together... Forever... Better...": "साथ... हमेशा... बेहतर...",
    "Rishtey judne": "रिश्ते जुड़ने",
    "ke liye hote hain.": "के लिए होते हैं।",
    "Thoughtful guidance for better conversations and stronger relationships.":
      "बेहतर बातचीत और मजबूत रिश्तों के लिए सोच-समझकर दिया गया मार्गदर्शन।",
    "Explore session plans": "सेशन प्लान देखें",

    // Dashboard: about section
    "A SPACE FOR BETTER RELATIONSHIPS":
      "बेहतर रिश्तों के लिए एक जगह",
    "01 / OUR PURPOSE": "01 / हमारा उद्देश्य",
    "Every relationship": "हर रिश्ता",
    "deserves a chance to": "एक मौका पाने का हकदार है",
    "be understood.": "समझे जाने का।",
    "Welcome to Parivar Sandhi Point — a thoughtful space for individuals and couples navigating the complexities of marriage, family, and relationships. We encourage open conversations, mutual understanding, and meaningful steps towards a better way forward.":
      "परिवार संधि पॉइंट में आपका स्वागत है — यह उन व्यक्तियों और जोड़ों के लिए एक सहयोगपूर्ण स्थान है जो विवाह, परिवार और रिश्तों की जटिलताओं से गुजर रहे हैं। हम खुलकर बातचीत करने, एक-दूसरे को समझने और बेहतर भविष्य की ओर सार्थक कदम उठाने को प्रोत्साहित करते हैं।",
    "Marriage & Family Coaching": "विवाह और परिवार के लिए मार्गदर्शन",
    "Communication & Conflict Resolution": "संवाद और मतभेदों का समाधान",
    "Pre & Post-Marital Guidance": "विवाह से पहले और बाद में मार्गदर्शन",
    "Online Consultations": "ऑनलाइन परामर्श",
    "LISTEN WITH CARE.": "ध्यान और संवेदनशीलता से सुनें।",
    "UNDERSTAND WITH EMPATHY.": "सहानुभूति के साथ समझें।",
    "MOVE FORWARD TOGETHER. ↗": "मिलकर आगे बढ़ें। ↗",

    // Dashboard: next steps
    "YOUR NEXT STEP": "आपका अगला कदम",
    "02 / LET'S BEGIN": "02 / शुरुआत करें",
    "Support, made simple": "सहयोग को आसान बनाएँ",
    "Every meaningful change begins with a conversation. Choose the next step that feels right for you.":
      "हर सार्थक बदलाव की शुरुआत बातचीत से होती है। वह अगला कदम चुनें जो आपके लिए सही लगे।",
    "BEGIN YOUR JOURNEY": "अपनी यात्रा शुरू करें",
    "CONTINUE YOUR JOURNEY": "अपनी यात्रा आगे बढ़ाएँ",
    "Choose a time": "समय चुनें",
    "that works for you.": "जो आपके लिए सुविधाजनक हो।",
    "Explore available appointments, find a convenient time, and select a session package for your journey.":
      "उपलब्ध अपॉइंटमेंट देखें, सुविधाजनक समय चुनें और अपनी यात्रा के लिए सेशन पैकेज चुनें।",
    "Your journey,": "आपकी यात्रा,",
    "at your own pace.": "आपकी अपनी गति से।",
    "Revisit your booking, check appointment status, and see how many sessions remain in your package.":
      "अपनी बुकिंग देखें, अपॉइंटमेंट की स्थिति जाँचें और अपने पैकेज में बचे सेशन्स की जानकारी पाएँ।",
    "Check your appointment": "अपॉइंटमेंट की स्थिति जाँचें",

    // Dashboard: process
    "A GENTLE WAY FORWARD": "आगे बढ़ने का सहज रास्ता",
    "03 / THE PROCESS": "03 / प्रक्रिया",
    "Three steps.": "तीन कदम।",
    "One step at a time.": "एक समय में एक कदम।",
    "No rush, no pressure. Just a thoughtful process designed around listening, understanding, and moving forward.":
      "न कोई जल्दबाज़ी, न कोई दबाव। यह सुनने, समझने और आगे बढ़ने पर आधारित एक विचारशील प्रक्रिया है।",
    "Share": "अपनी बात साझा करें",
    "Begin with your concerns, your experiences, and what matters to you.":
      "अपनी चिंताओं, अनुभवों और अपने लिए महत्वपूर्ण बातों से शुरुआत करें।",
    "Understand": "समझें",
    "Explore perspectives and choose a session plan that suits your needs.":
      "अलग-अलग दृष्टिकोणों को समझें और अपनी ज़रूरतों के अनुसार सेशन प्लान चुनें।",
    "Move forward": "आगे बढ़ें",
    "Choose an available time. Your appointment is confirmed after payment verification.":
      "उपलब्ध समय चुनें। भुगतान की पुष्टि के बाद आपका अपॉइंटमेंट कन्फर्म होगा।",
    "35 MINUTES PER SESSION": "हर सेशन 35 मिनट का",
    "LISTEN WITH CARE. MOVE FORWARD TOGETHER. ↗":
      "ध्यान से सुनें। मिलकर आगे बढ़ें। ↗",

    // Plans page
    "✳ PARIVAR SANDHI POINT": "✳ परिवार संधि पॉइंट",
    "Welcome to": "स्वागत है",
    "Find the right starting point for better conversations, stronger relationships, and happier families.":
      "बेहतर बातचीत, मजबूत रिश्तों और खुशहाल परिवारों की दिशा में सही शुरुआत चुनें।",
    "CLEAR OPTIONS, CONFIRMED BEFORE BOOKING":
      "स्पष्ट विकल्प, बुकिंग से पहले पुष्टि",
    "Coaching": "कोचिंग",
    "plans.": "प्लान।",
    "Choose a session package that suits the support needed. Each session is 35 minutes. Payment is verified before an appointment is confirmed.":
      "अपनी ज़रूरत के अनुसार सेशन पैकेज चुनें। हर सेशन 35 मिनट का है। अपॉइंटमेंट की पुष्टि से पहले भुगतान सत्यापित किया जाता है।",
    "START HERE": "यहाँ से शुरुआत करें",
    "DEMO PLAN": "डेमो प्लान",
    "01 SESSION": "01 सेशन",
    "Take the first step with an introductory session to discuss your concerns and understand the guidance process.":
      "अपनी चिंताओं पर चर्चा करने और मार्गदर्शन की प्रक्रिया समझने के लिए शुरुआती सेशन के साथ पहला कदम उठाएँ।",
    "Book demo plan": "डेमो प्लान बुक करें",
    "A FIRST STEP": "पहला कदम",
    "03 SESSIONS": "03 सेशन",
    "A place to begin, reflect, and find a way forward.":
      "शुरुआत करने, विचार करने और आगे का रास्ता खोजने के लिए एक जगह।",
    "Book this plan": "यह प्लान बुक करें",
    "FIVE SESSION PACKAGE": "पाँच सेशन का पैकेज",
    "KEEP THE CONVERSATION GOING": "बातचीत जारी रखें",
    "05 SESSIONS": "05 सेशन",
    "More time to practice new ways of listening and connecting.":
      "सुनने और जुड़ने के नए तरीकों का अभ्यास करने के लिए अधिक समय।",
    "BUILD ON YOUR PROGRESS": "अपनी प्रगति को आगे बढ़ाएँ",
    "07 SESSIONS": "07 सेशन",
    "A steady, supported path for deeper relationship work.":
      "रिश्तों को बेहतर बनाने के लिए निरंतर सहयोग और गहराई से काम करने का रास्ता।",
    "The displayed package prices are the total amounts; there is no additional registration fee. Payment is verified before an appointment is confirmed.":
      "दिखाई गई कीमतें पूरे पैकेज की कुल राशि हैं। कोई अतिरिक्त पंजीकरण शुल्क नहीं है। अपॉइंटमेंट की पुष्टि से पहले भुगतान सत्यापित किया जाता है।",
    "READY TO BOOK?": "बुकिंग के लिए तैयार हैं?",
    "Choose an open appointment slot and your session package.":
      "उपलब्ध अपॉइंटमेंट समय और अपना सेशन पैकेज चुनें।",

    // Appointment page
    "OPEN TIMES, VERIFIED PAYMENTS":
      "उपलब्ध समय, सत्यापित भुगतान",
    "Book an": "बुक करें",
    "appointment.": "अपॉइंटमेंट।",
    "Choose an open 35-minute slot, select a session plan, and submit your UPI transaction reference. Your appointment is confirmed after payment verification.":
      "उपलब्ध 35 मिनट का समय चुनें, सेशन प्लान चुनें और अपना UPI ट्रांज़ैक्शन रेफरेंस जमा करें। भुगतान सत्यापित होने के बाद आपके अपॉइंटमेंट की पुष्टि की जाएगी।",
    "Appointment booking and session status":
      "अपॉइंटमेंट बुकिंग और सेशन की स्थिति",
    "Preparing your appointment portal…":
      "आपका अपॉइंटमेंट पोर्टल तैयार हो रहा है…",
    "Loading your appointment portal…":
      "आपका अपॉइंटमेंट पोर्टल लोड हो रहा है…",
    "The appointment portal URL is missing.":
      "अपॉइंटमेंट पोर्टल का URL उपलब्ध नहीं है।",
    "The portal is taking longer than expected. Please wait or retry.":
      "पोर्टल लोड होने में अपेक्षा से अधिक समय लग रहा है। कृपया प्रतीक्षा करें या दोबारा प्रयास करें।",
    "PAY SECURELY BY UPI": "UPI से सुरक्षित भुगतान करें",
    "Scan to pay": "भुगतान के लिए स्कैन करें",
    "UPI payment QR for Parivar Sandhi Point":
      "परिवार संधि पॉइंट के लिए UPI भुगतान QR",
    "Enter the exact plan amount shown in the booking form. There is no additional registration fee.":
      "बुकिंग फ़ॉर्म में दिखाई गई प्लान की सही राशि जमा करें। कोई अतिरिक्त पंजीकरण शुल्क नहीं है।",
    "UPI ID": "UPI आईडी",
    "Payment is checked manually. The selected slot remains pending until it is verified.":
      "भुगतान की जाँच मैन्युअल रूप से की जाती है। सत्यापन होने तक चुना गया समय लंबित रहेगा।",
    "For additional relationship context,": "रिश्तों से जुड़ी अतिरिक्त जानकारी के लिए",
    "complete the intake form": "प्रारंभिक जानकारी वाला फ़ॉर्म भरें",

    // Services page
    "LISTEN · UNDERSTAND · RESOLVE": "सुनें · समझें · समाधान करें",
    "Relationships deserve": "रिश्ते हकदार हैं",
    "understanding.": "समझे जाने के।",
    "Parivar Sandhi Point provides a thoughtful space for individuals, couples, and families to communicate more openly, understand different perspectives, and explore constructive ways forward.":
      "परिवार संधि पॉइंट व्यक्तियों, जोड़ों और परिवारों को खुलकर बातचीत करने, अलग-अलग दृष्टिकोण समझने और आगे बढ़ने के सकारात्मक रास्ते खोजने के लिए सहयोगपूर्ण स्थान प्रदान करता है।",
    "Relationship guidance":
      "रिश्तों के लिए मार्गदर्शन",
    "Create space for honest conversations, better understanding, and practical next steps when relationship concerns arise.":
      "रिश्तों से जुड़ी चिंताओं के समय ईमानदार बातचीत, बेहतर समझ और व्यावहारिक अगले कदमों के लिए जगह बनाएँ।",
    "Couples and family support":
      "जोड़ों और परिवारों के लिए सहयोग",
    "Explore communication difficulties, misunderstandings, expectations, and ways to approach difficult conversations with care and respect.":
      "बातचीत की कठिनाइयों, गलतफहमियों, अपेक्षाओं और कठिन विषयों पर संवेदनशीलता व सम्मान के साथ चर्चा करने के तरीकों को समझें।",
    "A respectful environment": "सम्मानपूर्ण वातावरण",
    "We aim to provide a considerate, non-judgmental space where concerns can be discussed respectfully and individual perspectives can be heard.":
      "हम ऐसा संवेदनशील और बिना किसी पूर्वाग्रह वाला वातावरण प्रदान करने का प्रयास करते हैं जहाँ चिंताओं पर सम्मानपूर्वक चर्चा हो सके और हर व्यक्ति की बात सुनी जा सके।",
    "Structured sessions": "सुव्यवस्थित सेशन",
    "Each listed session is 35 minutes. Choose a package on the Plans page and use the appointment portal to select an available slot.":
      "हर सेशन 35 मिनट का है। प्लान पेज पर पैकेज चुनें और उपलब्ध समय चुनने के लिए अपॉइंटमेंट पोर्टल का उपयोग करें।",
    "ABOUT PARIVAR SANDHI POINT": "परिवार संधि पॉइंट के बारे में",
    "Our guiding belief is simple: relationships benefit when people have the opportunity to listen, understand, and communicate thoughtfully. Parivar Sandhi Point aims to help people explore constructive conversations at their own pace.":
      "हमारा विश्वास सरल है: जब लोगों को सुनने, समझने और सोच-समझकर बातचीत करने का अवसर मिलता है, तो रिश्तों को लाभ होता है। परिवार संधि पॉइंट लोगों को अपनी गति से सकारात्मक बातचीत के रास्ते खोजने में मदद करने का प्रयास करता है।",
    "The service provides relationship guidance and coaching. It is not a substitute for licensed mental-health treatment, legal advice, or emergency assistance, and no particular relationship outcome can be guaranteed.":
      "यह सेवा रिश्तों से जुड़ा मार्गदर्शन और कोचिंग प्रदान करती है। यह लाइसेंस प्राप्त मानसिक स्वास्थ्य उपचार, कानूनी सलाह या आपातकालीन सहायता का विकल्प नहीं है। किसी विशेष रिश्ते के परिणाम की गारंटी नहीं दी जा सकती।",
    "Explore our plans": "हमारे प्लान देखें",
    "TAKE YOUR NEXT STEP": "अपना अगला कदम उठाएँ",
    "Start with a conversation.": "बातचीत से शुरुआत करें।",
    "Review the available plans and choose an appointment slot.":
      "उपलब्ध प्लान देखें और अपॉइंटमेंट का समय चुनें।",

    // Policies page: introduction
    "TRANSPARENCY · RESPECT · CLARITY": "पारदर्शिता · सम्मान · स्पष्टता",
    "Policies &": "नीतियाँ और",
    "terms.": "शर्तें।",
    "Please review these policies before selecting a plan, making a payment, or booking a session.":
      "प्लान चुनने, भुगतान करने या सेशन बुक करने से पहले कृपया इन नीतियों को पढ़ें।",
    "Please read before booking.": "बुकिंग से पहले कृपया पढ़ें।",
    "By booking or participating in a session, you acknowledge that you have reviewed the applicable service terms. Please clarify any questions about pricing, cancellation, rescheduling, or refunds before making a payment.":
      "सेशन बुक करके या उसमें भाग लेकर आप स्वीकार करते हैं कि आपने लागू सेवा शर्तों को पढ़ लिया है। भुगतान से पहले कीमत, रद्द करने, समय बदलने या रिफंड से जुड़े किसी भी प्रश्न को स्पष्ट कर लें।",

    // Policy headings
    "1. Services and scope": "1. सेवाएँ और उनका दायरा",
    "2. No guarantee of results": "2. परिणामों की कोई गारंटी नहीं",
    "3. Voluntary participation": "3. स्वैच्छिक भागीदारी",
    "4. Plans, session duration and pricing": "4. प्लान, सेशन की अवधि और कीमत",
    "5. Appointments, cancellations and rescheduling": "5. अपॉइंटमेंट, रद्द करना और समय बदलना",
    "6. Booking and payment verification": "6. बुकिंग और भुगतान सत्यापन",
    "7. Confidentiality and privacy": "7. गोपनीयता और निजता",
    "8. Professional limitations": "8. पेशेवर सीमाएँ",
    "9. Safety and domestic violence": "9. सुरक्षा और घरेलू हिंसा",
    "10. Client responsibilities": "10. क्लाइंट की ज़िम्मेदारियाँ",
    "11. Intellectual property": "11. बौद्धिक संपदा",
    "12. Limitation of liability": "12. दायित्व की सीमा",
    "13. Changes to these terms": "13. इन शर्तों में बदलाव",
    "14. Governing law and jurisdiction": "14. लागू कानून और न्यायिक क्षेत्र",

    // Policy body text
    "Parivar Sandhi Point offers relationship guidance, marriage coaching, and support intended to encourage constructive communication, mutual understanding, reflection, and respectful discussion.":
      "परिवार संधि पॉइंट रिश्तों के लिए मार्गदर्शन, विवाह संबंधी कोचिंग और ऐसा सहयोग प्रदान करता है जिसका उद्देश्य सकारात्मक संवाद, आपसी समझ, आत्मचिंतन और सम्मानपूर्ण चर्चा को प्रोत्साहित करना है।",
    "Our services are not a substitute for legal advice, medical treatment, psychiatric care, or professional mental-health treatment. Where appropriate, clients may be encouraged to consult qualified lawyers, doctors, or mental-health professionals.":
      "हमारी सेवाएँ कानूनी सलाह, चिकित्सा उपचार, मनोरोग देखभाल या पेशेवर मानसिक स्वास्थ्य उपचार का विकल्प नहीं हैं। आवश्यकता होने पर क्लाइंट को योग्य वकील, डॉक्टर या मानसिक स्वास्थ्य विशेषज्ञ से परामर्श लेने की सलाह दी जा सकती है।",
    "We aim to help couples improve communication, understanding, and mutual relationships. However, Parivar Sandhi Point does not guarantee reconciliation, settlement, restoration of a marriage, continuation of a relationship, or any particular outcome.":
      "हम जोड़ों को संवाद, समझ और आपसी संबंध बेहतर बनाने में सहायता देने का प्रयास करते हैं। हालाँकि, परिवार संधि पॉइंट सुलह, विवाद के निपटारे, विवाह बहाल होने, रिश्ता जारी रहने या किसी विशेष परिणाम की गारंटी नहीं देता।",
    "Results depend on individual circumstances, personal choices, and the willingness of the people involved to participate constructively. The final decision to continue, modify, or end a relationship rests entirely with the individuals concerned.":
      "परिणाम व्यक्तिगत परिस्थितियों, निजी निर्णयों और संबंधित लोगों की सकारात्मक रूप से भाग लेने की इच्छा पर निर्भर करते हैं। रिश्ता जारी रखने, उसमें बदलाव करने या उसे समाप्त करने का अंतिम निर्णय संबंधित व्यक्तियों का ही होगा।",
    "All coaching, relationship guidance, and dispute-resolution sessions must be voluntary. No individual should be forced, threatened, or pressured into participating in a session or agreeing to a settlement.":
      "सभी कोचिंग, संबंध मार्गदर्शन और विवाद समाधान सेशन स्वैच्छिक होने चाहिए। किसी भी व्यक्ति को सेशन में भाग लेने या समझौता स्वीकार करने के लिए मजबूर, धमकाया या दबाव में नहीं रखा जाना चाहिए।",
    "Participants are encouraged to express their views freely and make their own decisions without coercion.":
      "प्रतिभागियों को बिना किसी दबाव के अपनी बात खुलकर रखने और अपने निर्णय स्वयं लेने के लिए प्रोत्साहित किया जाता है।",
    "Available session packages and their listed prices are displayed on the Plans page. Each session is scheduled for 35 minutes, subject to the details communicated at the time of booking.":
      "उपलब्ध सेशन पैकेज और उनकी कीमतें प्लान पेज पर दिखाई गई हैं। बुकिंग के समय बताई गई जानकारी के अनुसार प्रत्येक सेशन 35 मिनट का निर्धारित है।",
    "Please review the selected package, total price, and applicable conditions before making payment. Any change to the agreed package or price should be communicated and accepted before payment or booking confirmation.":
      "भुगतान करने से पहले चुने गए पैकेज, कुल कीमत और लागू शर्तों की समीक्षा करें। तय पैकेज या कीमत में किसी भी बदलाव की जानकारी भुगतान या बुकिंग की पुष्टि से पहले दी जानी चाहिए और उसे स्वीकार किया जाना चाहिए।",
    "Appointments must be booked in advance.":
      "अपॉइंटमेंट पहले से बुक करना आवश्यक है।",
    "Clients should inform us as early as reasonably possible if they need to cancel or reschedule an appointment.":
      "यदि क्लाइंट को अपॉइंटमेंट रद्द करना या उसका समय बदलना हो, तो उन्हें यथासंभव पहले सूचित करना चाहिए।",
    "Applicable consultation fees and refund conditions will be communicated before booking.":
      "लागू परामर्श शुल्क और रिफंड की शर्तें बुकिंग से पहले बताई जाएँगी।",
    "Clients should retain their booking reference and payment transaction reference for any appointment-related request.":
      "अपॉइंटमेंट से संबंधित अनुरोधों के लिए क्लाइंट को अपना बुकिंग रेफरेंस और भुगतान ट्रांज़ैक्शन रेफरेंस सुरक्षित रखना चाहिए।",
    "Cancellation notice periods, rescheduling conditions, refund eligibility, and processing timelines will be subject to the terms communicated and applicable law. Please seek clarification before paying if any condition is unclear.":
      "रद्द करने की सूचना अवधि, समय बदलने की शर्तें, रिफंड की पात्रता और प्रक्रिया में लगने वाला समय बताई गई शर्तों तथा लागू कानून के अधीन होंगे। कोई शर्त स्पष्ट न हो तो भुगतान से पहले जानकारी लें।",
    "Select an available appointment slot and the intended session package through the appointment portal. Submit the payment reference requested by the portal.":
      "अपॉइंटमेंट पोर्टल पर उपलब्ध समय और अपना इच्छित सेशन पैकेज चुनें। पोर्टल द्वारा माँगा गया भुगतान रेफरेंस जमा करें।",
    "Submitting a booking request or payment reference does not by itself confirm an appointment. Payment may be subject to verification, and the appointment should be treated as confirmed only after confirmation has been communicated to you.":
      "केवल बुकिंग अनुरोध या भुगतान रेफरेंस जमा करने से अपॉइंटमेंट की पुष्टि नहीं होती। भुगतान का सत्यापन किया जा सकता है। अपॉइंटमेंट को तभी कन्फर्म मानें जब आपको इसकी पुष्टि भेज दी जाए।",
    "Please retain your transaction reference and booking confirmation. Never share your UPI PIN, banking password, or one-time password (OTP) with anyone.":
      "अपना ट्रांज़ैक्शन रेफरेंस और बुकिंग की पुष्टि सुरक्षित रखें। अपना UPI PIN, बैंकिंग पासवर्ड या वन-टाइम पासवर्ड (OTP) किसी के साथ साझा न करें।",
    "We respect the privacy of our clients. Personal information and discussions shared during sessions will be handled confidentially, subject to applicable laws and legal obligations.":
      "हम अपने क्लाइंट की निजता का सम्मान करते हैं। सेशन के दौरान साझा की गई व्यक्तिगत जानकारी और बातचीत को लागू कानूनों और कानूनी दायित्वों के अधीन गोपनीय रखा जाएगा।",
    "Confidentiality may be limited where disclosure is required or permitted by law or where appropriate action is necessary in response to safety concerns. Absolute confidentiality cannot be guaranteed in every circumstance.":
      "जहाँ कानून के अनुसार जानकारी साझा करना आवश्यक या अनुमत हो, या सुरक्षा संबंधी चिंताओं के कारण उचित कार्रवाई ज़रूरी हो, वहाँ गोपनीयता सीमित हो सकती है। हर परिस्थिति में पूर्ण गोपनीयता की गारंटी नहीं दी जा सकती।",
    "Please provide only the information reasonably necessary to arrange and deliver our services. Do not include passwords, banking credentials, or unnecessary sensitive information in booking forms.":
      "हमारी सेवाएँ व्यवस्थित करने और प्रदान करने के लिए आवश्यक जानकारी ही दें। बुकिंग फ़ॉर्म में पासवर्ड, बैंकिंग विवरण या अनावश्यक संवेदनशील जानकारी न भरें।",
    "If an external booking form or service provider is used, that provider may process information under its own privacy terms. Please review the relevant notices before submitting information.":
      "यदि किसी बाहरी बुकिंग फ़ॉर्म या सेवा प्रदाता का उपयोग किया जाता है, तो वह अपनी निजता नीतियों के अनुसार जानकारी संसाधित कर सकता है। जानकारी जमा करने से पहले संबंधित सूचनाएँ पढ़ें।",
    "Marriage coaching and relationship guidance are not a substitute for legal advice, medical treatment, psychiatric care, or professional mental-health treatment.":
      "विवाह संबंधी कोचिंग और रिश्तों के लिए मार्गदर्शन, कानूनी सलाह, चिकित्सा उपचार, मनोरोग देखभाल या पेशेवर मानसिक स्वास्थ्य उपचार का विकल्प नहीं हैं।",
    "Where necessary, clients may be advised to consult qualified lawyers, doctors, mental-health professionals, or other appropriate specialists for assistance suited to their circumstances.":
      "आवश्यकता होने पर क्लाइंट को अपनी परिस्थितियों के अनुसार सहायता के लिए योग्य वकील, डॉक्टर, मानसिक स्वास्थ्य विशेषज्ञ या अन्य उपयुक्त पेशेवर से परामर्श लेने की सलाह दी जा सकती है।",
    "In situations involving domestic violence, threats, abuse, coercion, or immediate danger, the safety of the affected person must be the priority. Joint coaching or dispute-resolution sessions may not be appropriate in such circumstances.":
      "घरेलू हिंसा, धमकी, दुर्व्यवहार, दबाव या तत्काल खतरे की स्थिति में प्रभावित व्यक्ति की सुरक्षा सर्वोच्च प्राथमिकता होनी चाहिए। ऐसी परिस्थितियों में संयुक्त कोचिंग या विवाद समाधान सेशन उपयुक्त नहीं हो सकते।",
    "Such situations may require assistance from appropriate authorities, qualified professionals, or support organizations. Anyone facing immediate danger should contact local emergency services.":
      "ऐसी परिस्थितियों में संबंधित अधिकारियों, योग्य पेशेवरों या सहायता संगठनों की मदद की आवश्यकता हो सकती है। तत्काल खतरे का सामना कर रहे व्यक्ति को स्थानीय आपातकालीन सेवाओं से संपर्क करना चाहिए।",
    "By using our services, clients agree to:":
      "हमारी सेवाओं का उपयोग करके क्लाइंट निम्नलिखित बातों से सहमत होते हैं:",
    "Provide accurate and truthful information.":
      "सही और सच्ची जानकारी प्रदान करना।",
    "Review the selected plan, price, and applicable terms before paying.":
      "भुगतान से पहले चुने गए प्लान, कीमत और लागू शर्तों की समीक्षा करना।",
    "Behave respectfully during sessions.":
      "सेशन के दौरान सम्मानपूर्वक व्यवहार करना।",
    "Refrain from threatening, harassing, intimidating, or abusing other participants or staff.":
      "अन्य प्रतिभागियों या कर्मचारियों को धमकाने, परेशान करने, डराने या दुर्व्यवहार करने से बचना।",
    "Respect the voluntary participation and personal decisions of others.":
      "दूसरों की स्वैच्छिक भागीदारी और व्यक्तिगत निर्णयों का सम्मान करना।",
    "Not misuse the website, booking portal, or services.":
      "वेबसाइट, बुकिंग पोर्टल या सेवाओं का दुरुपयोग न करना।",
    "Not submit false or misleading information.":
      "झूठी या भ्रामक जानकारी जमा न करना।",
    "Unless otherwise stated, website content, logos, designs, text, graphics, and other materials are the property of their respective owners or rights holders, including Married Life Coach where applicable.":
      "अन्यथा उल्लेख न होने पर, वेबसाइट की सामग्री, लोगो, डिज़ाइन, टेक्स्ट, ग्राफ़िक्स और अन्य सामग्री उनके संबंधित मालिकों या अधिकार धारकों की संपत्ति हैं। जहाँ लागू हो, इसमें Married Life Coach भी शामिल है।",
    "Unauthorized copying, reproduction, distribution, or commercial use of protected material is prohibited except where permitted by applicable law or with the necessary authorization.":
      "सुरक्षित सामग्री की अनधिकृत नकल, पुनरुत्पादन, वितरण या व्यावसायिक उपयोग निषिद्ध है, सिवाय उन परिस्थितियों के जहाँ लागू कानून इसकी अनुमति देता हो या आवश्यक अनुमति प्राप्त हो।",
    "To the extent permitted by applicable law, Parivar Sandhi Point is not responsible for personal relationship decisions, outcomes that cannot be guaranteed, or indirect losses arising from the use of its coaching and guidance services.":
      "लागू कानून द्वारा अनुमत सीमा तक, परिवार संधि पॉइंट व्यक्तिगत संबंध संबंधी निर्णयों, ऐसे परिणामों जिनकी गारंटी नहीं दी जा सकती, या कोचिंग और मार्गदर्शन सेवाओं के उपयोग से होने वाली अप्रत्यक्ष हानि के लिए उत्तरदायी नहीं होगा।",
    "Nothing in these terms excludes or limits any liability or consumer rights that cannot lawfully be excluded or limited.":
      "इन शर्तों का कोई भी प्रावधान ऐसे दायित्व या उपभोक्ता अधिकारों को समाप्त या सीमित नहीं करता जिन्हें कानूनन समाप्त या सीमित नहीं किया जा सकता।",
    "We may update or modify these policies from time to time. Updated terms will be published on this website. Clients should review the current version before booking a session or using our services.":
      "हम समय-समय पर इन नीतियों को अपडेट या संशोधित कर सकते हैं। अपडेट की गई शर्तें इस वेबसाइट पर प्रकाशित की जाएँगी। सेशन बुक करने या हमारी सेवाओं का उपयोग करने से पहले क्लाइंट को वर्तमान संस्करण पढ़ना चाहिए।",
    "Where required by applicable law, material changes will be communicated in an appropriate manner.":
      "जहाँ लागू कानून के अनुसार आवश्यक होगा, महत्वपूर्ण बदलावों की जानकारी उचित तरीके से दी जाएगी।",
    "All disputes are subject to Ghaziabad jurisdiction only.":
      "सभी विवाद केवल गाज़ियाबाद के न्यायिक क्षेत्राधिकार के अधीन होंगे।",

    // Policy contact
    "Need clarification?": "कोई सवाल है?",
    "Please email us if you have questions about our services, appointment terms, cancellation conditions, or privacy practices before booking.":
      "बुकिंग से पहले हमारी सेवाओं, अपॉइंटमेंट की शर्तों, रद्द करने की प्रक्रिया या निजता संबंधी नियमों के बारे में कोई सवाल हो तो कृपया हमें ईमेल करें।",
    "Email us": "हमें ईमेल करें",

        // Achievements page
    "ACHIEVEMENTS": "उपलब्धियाँ",
    "Achievements": "उपलब्धियाँ",
    "ACHIEVEMENTS": "उपलब्धियाँ",
    "Achievements": "उपलब्धियाँ",
    "Achievement": "उपलब्धियाँ",
    "ACHIEVEMENT": "उपलब्धियाँ",
    "LISTEN · UNDERSTAND · MOVE FORWARD":
      "सुनें · समझें · आगे बढ़ें",
    "A year of": "एक वर्ष की",
    "meaningful progress.": "सार्थक प्रगति।",
    "Every situation has its own story. These cases represent instances where communication and intervention were followed by litigation withdrawal during 2026.":
      "हर परिस्थिति की अपनी कहानी होती है। ये मामले उन परिस्थितियों को दर्शाते हैं, जहाँ वर्ष 2026 में संवाद और हस्तक्षेप के बाद मुकदमे वापस लिए गए।",
    "OUR 2026 RECORD": "2026 का हमारा रिकॉर्ड",
    "Progress begins": "प्रगति की शुरुआत होती है",
    "with a conversation.": "एक बातचीत से।",
    "A record of 31 listed cases in which litigation withdrawal was reported following communication and intervention.":
      "31 दर्ज मामलों का विवरण, जिनमें संवाद और हस्तक्षेप के बाद मुकदमे वापस लिए जाने की जानकारी मिली।",
    "CASES LISTED": "दर्ज मामले",
    "THE YEAR IN REVIEW": "वर्ष की उपलब्धियों पर एक नज़र",
    "Cases & outcomes.": "मामले और परिणाम।",
    "31 ENTRIES · 2026": "31 मामले · 2026",
    "vs": "बनाम",
    "Litigation Withdrawal": "मुकदमा वापस लिया गया",
    "Each case involves individual circumstances. Litigation withdrawal does not necessarily establish reconciliation or that a couple is living together. Outcomes depend on the decisions of the people involved. Names should be published only with appropriate consent.":
      "हर मामले की परिस्थितियाँ अलग होती हैं। मुकदमा वापस लिए जाने का अर्थ यह आवश्यक नहीं है कि दंपति के बीच सुलह हो गई है या वे साथ रहने लगे हैं। परिणाम संबंधित व्यक्तियों के निर्णयों पर निर्भर करते हैं। नाम केवल उचित सहमति प्राप्त होने पर ही प्रकाशित किए जाने चाहिए।",
    "EVERY CONVERSATION MATTERS": "हर बातचीत मायने रखती है",
    "A better way forward starts with listening.":
      "बेहतर भविष्य की शुरुआत सुनने और समझने से होती है।",
    "Explore our relationship guidance and coaching plans.":
      "हमारे संबंध मार्गदर्शन और कोचिंग प्लान देखें।",
    "View All Achievements": "सभी उपलब्धियाँ देखें",
    "OUR ACHIEVEMENTS": "हमारी उपलब्धियाँ",
    "Every step towards understanding matters.":
      "समझ की ओर बढ़ाया गया हर कदम मायने रखता है。",
    "LITIGATION WITHDRAWAL AFTER OUR COMMUNICATION":
      "हमारे संवाद के बाद मुकदमा वापस लिया गया",
    "Every resolved dispute represents a step towards understanding and a better way forward.":
      "हर सुलझा हुआ विवाद समझ और बेहतर भविष्य की ओर एक कदम है。",

    // Footer
    "A space for understanding, communication, and healthier relationships.":
      "समझ, संवाद और बेहतर रिश्तों के लिए एक जगह।",
    "Coaching is not therapy, legal advice, or a guarantee of relationship outcomes.":
      "कोचिंग, थेरेपी या कानूनी सलाह का विकल्प नहीं है और न ही रिश्तों के किसी परिणाम की गारंटी देती है।",
    "Contact Us": "संपर्क करें",
    "Email": "ईमेल",
    "Phone": "फ़ोन",
    "Our Address": "हमारा पता",
    "49/5 Double Storey,": "49/5 डबल स्टोरी,",
    "RDC Rajnagar,": "आरडीसी, राजनगर,",
    "Ghaziabad, Uttar Pradesh 201002,": "गाज़ियाबाद, उत्तर प्रदेश 201002,",
    "Govindpuri, Modinagar,": "गोविंदपुरी, मोदीनगर,",
    "Ghaziabad, Uttar Pradesh 201204,": "गाज़ियाबाद, उत्तर प्रदेश 201204,",
    "India": "भारत",
    "© 2026 Parivar Sandhi Point. All rights reserved.":
      "© 2026 परिवार संधि पॉइंट। सर्वाधिकार सुरक्षित।",
    "Made for better understanding and stronger relationships.":
      "बेहतर समझ और मजबूत रिश्तों के लिए बनाया गया।"
  };

  // Keep original text so English can be restored exactly.
  const originalText = new Map();
  const originalAttributes = new Map();

  function normalize(text) {
    return text.replace(/\s+/g, " ").trim();
  }

  function translateText(language) {
    /*
     * Include the welcome screen and the whole website,
     * not only .app-shell.
     */
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          if (!node.nodeValue.trim()) {
            return NodeFilter.FILTER_REJECT;
          }

          const parent = node.parentElement;

          if (
            !parent ||
            parent.closest(
              "script, style, svg, iframe, code, textarea, input, select, option, button.language-toggle"
            )
          ) {
            return NodeFilter.FILTER_REJECT;
          }

          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    const nodes = [];
    while (walker.nextNode()) {
      nodes.push(walker.currentNode);
    }

    nodes.forEach((node) => {
      if (!originalText.has(node)) {
        originalText.set(node, node.nodeValue);
      }

      const original = originalText.get(node);
      const key = normalize(original);

      if (language === "en") {
        node.nodeValue = original;
        return;
      }

      const translated = translations[key];

      if (translated) {
        const leading = original.match(/^\s*/)?.[0] || "";
        const trailing = original.match(/\s*$/)?.[0] || "";

        node.nodeValue = leading + translated + trailing;
      }
    });
  }

  function translateAttributes(language) {
    const elements = document.querySelectorAll(
      "[aria-label], [title], [alt], [placeholder]"
    );

    elements.forEach((element) => {
      ["aria-label", "title", "alt", "placeholder"].forEach((attribute) => {
        if (!element.hasAttribute(attribute)) return;

        let saved = originalAttributes.get(element);

        if (!saved) {
          saved = {};
          originalAttributes.set(element, saved);
        }

        if (!(attribute in saved)) {
          saved[attribute] = element.getAttribute(attribute);
        }

        const original = saved[attribute];

        if (language === "en") {
          element.setAttribute(attribute, original);
          return;
        }

        const translated = translations[normalize(original)];

        if (translated) {
          element.setAttribute(attribute, translated);
        }
      });
    });
  }

  function applyLanguage(language) {
    currentLanguage = language;

    translateText(language);
    translateAttributes(language);

    document.documentElement.lang = language;

    label.textContent =
      language === "hi" ? "हिंदी → EN" : "EN → हिंदी";

    toggle.setAttribute(
      "aria-label",
      language === "hi"
        ? "Switch to English"
        : "Translate website into Hindi"
    );

    toggle.title =
      language === "hi"
        ? "Switch to English"
        : "हिंदी में अनुवाद करें";

    /*
     * Update dynamic labels that are managed by app.js.
     */
    const pageLabel = document.getElementById("page-label");

    if (pageLabel) {
      const view = document.querySelector(".page-view.is-visible");
      const viewId = view?.id?.replace("view-", "");

      const labels = {
        home: "DASHBOARD",
        plans: "PLANS",
        appointment: "BOOK AN APPOINTMENT",
        services: "SERVICES & ABOUT",
        policies: "POLICIES & TERMS",
        achievements: "ACHIEVEMENTS"
      };

      const englishLabel = labels[viewId];

      if (englishLabel) {
        pageLabel.textContent =
          language === "hi"
            ? (translations[englishLabel] || englishLabel)
            : englishLabel;
      }
    }
  }

  toggle.addEventListener("click", () => {
    applyLanguage(currentLanguage === "en" ? "hi" : "en");
  });

  // Allow other parts of app.js to translate dynamic messages.
  window.pspTranslate = (englishText) => {
    if (currentLanguage === "en") return englishText;
    return translations[normalize(englishText)] || englishText;
  };

  window.pspCurrentLanguage = () => currentLanguage;
})();

// Rotate the dashboard achievement
(() => {
  const display = document.getElementById("dashboard-achievement-couple");
  const cases = document.querySelectorAll(".achievement-case h3");
  if (!display || !cases.length) return;

  let index = 0;

  setInterval(() => {
    index = (index + 1) % cases.length;
    display.textContent = cases[index].textContent.trim();
    display.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
  }, 3000); // 3000 = 3 seconds
})();
