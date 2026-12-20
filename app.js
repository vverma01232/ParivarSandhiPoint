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
};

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
    if (isCurrent) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });

  pageLabel.textContent = viewLabels[viewName];
  sidebar.classList.remove("is-open");
  mobileMenu.setAttribute("aria-expanded", "false");
  if (viewName === "appointment") loadBookingApp(bookingMode);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function loadBookingApp(mode) {
  const endpoint = bookingAppFrame.dataset.endpoint.trim();
  if (!endpoint) return;

  const url = new URL(endpoint);
  if (mode === "lookup") url.searchParams.set("mode", "lookup");
  else url.searchParams.delete("mode");
  bookingAppFrame.src = url.toString();
  bookingAppFrame.hidden = false;
  bookingAppFallback.hidden = true;
}

function enterDashboard() {
  enterDashboardButton.disabled = true;
  welcomeScreen.classList.add("is-exiting");
  const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420;

  window.setTimeout(() => {
    welcomeScreen.hidden = true;
    welcomeScreen.setAttribute("aria-hidden", "true");
    appShell.hidden = false;
    appShell.classList.add("is-entering");
    showView("home");
    document.querySelector("#welcome-title").focus({ preventScroll: true });
  }, delay);
}

navItems.forEach((item) => {
  item.addEventListener("click", () => showView(item.dataset.view));
});

document.querySelectorAll("[data-view-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showView(link.dataset.viewLink, link.dataset.bookingMode || "book");
  });
});

enterDashboardButton.addEventListener("click", enterDashboard);

mobileMenu.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("is-open");
  mobileMenu.setAttribute("aria-expanded", String(isOpen));
});
