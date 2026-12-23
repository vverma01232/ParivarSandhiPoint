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
  bookingAppFallback.textContent = message;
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

  pageLabel.textContent = viewLabels[viewName];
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