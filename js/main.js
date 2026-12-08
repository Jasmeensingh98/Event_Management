import { initializeStorage } from "./storage.js";
import { getCurrentUser, logoutUser } from "./auth.js";

const storageReady = initializeStorage();

export function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

export function formatDate(date, options = { weekday: "short", month: "short", day: "numeric", year: "numeric" }) {
  return new Intl.DateTimeFormat("en-US", options).format(new Date(date));
}

export function formatTime(date) {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(date));
}

export function formatMoney(amount) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

export function showToast(message, type = "success") {
  const region = document.querySelector("#toast-region");
  if (!region) return;
  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.setAttribute("role", "status");
  toast.textContent = message;
  region.append(toast);
  requestAnimationFrame(() => toast.classList.add("toast--visible"));
  window.setTimeout(() => {
    toast.classList.remove("toast--visible");
    window.setTimeout(() => toast.remove(), 220);
  }, 3600);
}

function renderHeader() {
  const target = document.querySelector("#site-header");
  if (!target) return;
  const user = getCurrentUser();
  const activePage = location.pathname.split("/").pop() || "index.html";
  const link = (href, label) => `<a class="nav-link ${activePage === href ? "is-active" : ""}" href="${href}">${label}</a>`;
  target.innerHTML = `<header class="site-header"><div class="page-width nav-inner"><a class="brand" href="index.html" aria-label="Momentum Events home"><span class="brand__symbol">M</span><span>MOMENTUM <small>EVENTS</small></span></a><button class="nav-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="main-navigation"><span></span><span></span></button><nav class="main-navigation" id="main-navigation" aria-label="Main navigation">${link("events.html", "Explore events")}${user ? `${link("my-bookings.html", "My bookings")}<span class="nav-user">Hi, ${escapeHTML(user.name.split(" ")[0])}</span><button class="nav-link nav-logout" type="button" data-action="logout">Sign out</button>` : `${link("login.html", "Sign in")}<a class="button button--small button--dark" href="register.html">Join Momentum <span aria-hidden="true">↗</span></a>`}</nav></div></header>`;
  target.querySelector(".nav-toggle")?.addEventListener("click", (event) => {
    const button = event.currentTarget;
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    button.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
    target.querySelector(".main-navigation")?.classList.toggle("is-open", !expanded);
  });
  target.querySelector("[data-action='logout']")?.addEventListener("click", () => {
    logoutUser();
    location.href = "index.html";
  });
}

function renderFooter() {
  const target = document.querySelector("#site-footer");
  if (!target) return;
  target.innerHTML = `<footer class="site-footer"><div class="page-width"><div class="footer-main"><a class="brand brand--footer" href="index.html"><span class="brand__symbol">M</span><span>MOMENTUM <small>EVENTS</small></span></a><p>Good things happen when<br>we make room for each other.</p><div class="footer-contact"><span>COME SAY HELLO</span><a href="mailto:hello@momentumevents.example">hello@momentumevents.example</a><div class="footer-social"><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">IG</a><a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn">IN</a></div></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} MOMENTUM EVENTS</span><span>Made for moments that matter.</span><a href="admin.html">Studio login ↗</a></div><p class="demo-disclaimer">Frontend demonstration only. Accounts and bookings are stored in this browser and are not secure production services.</p></div></footer>`;
}

function renderEventCard(event, featured = false) {
  return `<article class="event-card ${featured ? "event-card--featured" : ""}"><a class="event-card__image" href="event-details.html?id=${encodeURIComponent(event.id)}" style="--event-image:url('${escapeHTML(event.image)}')" aria-label="View ${escapeHTML(event.name)}"><span class="event-card__category">${escapeHTML(event.category)}</span><span class="event-card__image-arrow" aria-hidden="true">↗</span></a><div class="event-card__body"><p class="event-card__date">${formatDate(event.date)} <span>·</span> ${formatTime(event.date)}</p><h3><a href="event-details.html?id=${encodeURIComponent(event.id)}">${escapeHTML(event.name)}</a></h3><p class="event-card__venue">${escapeHTML(event.venue)}</p><div class="event-card__bottom"><span>${formatMoney(event.price)} <small>/ person</small></span><a href="event-details.html?id=${encodeURIComponent(event.id)}" aria-label="View details for ${escapeHTML(event.name)}">Details <span aria-hidden="true">↗</span></a></div></div></article>`;
}

export { renderEventCard };

function renderFeaturedEvents() {
  const target = document.querySelector("#featured-events");
  if (!target) return;
  const events = JSON.parse(localStorage.getItem("momentum.events") || "[]")
    .filter((event) => new Date(event.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3);
  target.innerHTML = events.length ? events.map((event) => renderEventCard(event, true)).join("") : `<div class="empty-state"><h2>More moments are on the way</h2><p>Check back soon for new gatherings.</p></div>`;
}

renderHeader();
renderFooter();
renderFeaturedEvents();
if (!storageReady) showToast("Browser storage is unavailable. Changes may not be saved.", "error");

document.querySelectorAll(".reveal").forEach((item, index) => {
  item.style.setProperty("--reveal-delay", `${index * 70}ms`);
  item.classList.add("is-visible");
});