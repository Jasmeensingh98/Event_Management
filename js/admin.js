import { getEvents, getBookings, getUsers, createEvent, updateEvent, deleteEvent, cancelBooking } from "./storage.js";
import { DEMO_ADMIN, loginAdmin, isAdminLoggedIn, logoutAdmin } from "./auth.js";
import { escapeHTML, formatDate, formatTime, formatMoney, showToast } from "./main.js";

const root = document.querySelector("#admin-root");
const loginForm = document.querySelector("#admin-login-form");
let activeView = "overview";

function renderLogin() {
  if (!root || root.querySelector(".admin-login-shell")) return;
  root.innerHTML = `<main class="admin-login-shell"><a class="brand brand--admin" href="index.html"><span class="brand__symbol">M</span><span>MOMENTUM <small>STUDIO</small></span></a><section class="admin-login-panel"><p class="eyebrow">MOMENTUM STUDIO</p><h1>Welcome back.</h1><p>Sign in to manage your events.</p><form id="admin-login-form" class="form-stack" novalidate><label>Admin email<input name="email" type="email" required autocomplete="username"></label><label>Password<input name="password" type="password" required autocomplete="current-password"></label><p class="form-error" id="admin-login-error" role="alert"></p><button class="button button--lime button--full" type="submit">Enter dashboard <span aria-hidden="true">↗</span></button></form><div class="demo-credentials"><strong>Demo credentials</strong><span>${escapeHTML(DEMO_ADMIN.email)}</span><span>${escapeHTML(DEMO_ADMIN.password)}</span></div><p class="security-note">Client-side demo only. Admin access can be modified in browser storage and is not secure.</p></section><a class="admin-back-link" href="index.html">← Back to Momentum Events</a></main>`;
  root.querySelector("#admin-login-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    if (!loginAdmin(Object.fromEntries(new FormData(form)))) {
      root.querySelector("#admin-login-error").textContent = "Those admin details don't match.";
      return;
    }
    renderApp();
  });
}

function adminShell() {
  return `<div class="admin-app"><aside class="admin-sidebar" id="admin-sidebar"><a class="brand" href="index.html"><span class="brand__symbol">M</span><span>MOMENTUM <small>STUDIO</small></span></a><p class="admin-sidebar__label">WORKSPACE</p><nav class="admin-nav" aria-label="Admin navigation"><button data-view="overview"><span>⌂</span>Overview</button><button data-view="events"><span>◷</span>Events</button><button data-view="bookings"><span>▤</span>Bookings</button><button data-view="users"><span>◎</span>People</button></nav><div class="admin-sidebar__bottom"><strong>Studio administrator</strong><span>${escapeHTML(DEMO_ADMIN.email)}</span><br><button type="button" data-action="logout">Sign out ↗</button></div></aside><main class="admin-main"><div class="admin-topbar"><button class="admin-mobile-menu" type="button" aria-label="Open admin menu" aria-expanded="false">☰</button><p class="admin-topbar__page">MOMENTUM / <span id="admin-breadcrumb">OVERVIEW</span></p><div class="admin-topbar__right"><span>Admin workspace</span><span class="admin-avatar">M</span></div></div><div id="admin-view"></div></main></div>`;
}

function renderApp() {
  if (!root) return;
  root.innerHTML = adminShell();
  root.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => {
    activeView = button.dataset.view;
    renderView();
    root.querySelector("#admin-sidebar").classList.remove("is-open");
    root.querySelector(".admin-mobile-menu").setAttribute("aria-expanded", "false");
  }));
  root.querySelector(".admin-mobile-menu").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(open));
    root.querySelector("#admin-sidebar").classList.toggle("is-open", open);
  });
  root.querySelector("[data-action='logout']").addEventListener("click", () => {
    logoutAdmin();
    renderLogin();
  });
  renderView();
}

function renderStats() {
  const events = getEvents();
  const bookings = getBookings();
  const confirmed = bookings.filter((booking) => booking.status === "Confirmed");
  const revenue = confirmed.reduce((sum, booking) => sum + Number(booking.total), 0);
  return `<div class="stat-grid"><article class="stat-card"><div class="stat-card__top"><span>Total events</span><span class="stat-card__icon">◷</span></div><strong>${events.length}</strong><span class="stat-card__note">${events.filter((event) => new Date(event.date) >= new Date()).length} upcoming</span></article><article class="stat-card"><div class="stat-card__top"><span>Confirmed bookings</span><span class="stat-card__icon">▤</span></div><strong>${confirmed.length}</strong><span class="stat-card__note">${bookings.length} total including cancelled</span></article><article class="stat-card"><div class="stat-card__top"><span>Registered people</span><span class="stat-card__icon">◎</span></div><strong>${getUsers().length}</strong><span class="stat-card__note">Across all events</span></article><article class="stat-card"><div class="stat-card__top"><span>Confirmed revenue</span><span class="stat-card__icon">$</span></div><strong>${formatMoney(revenue)}</strong><span class="stat-card__note">From confirmed bookings</span></article></div>`;
}

function bookingRows(bookings) {
  if (!bookings.length) return `<tr><td colspan="7"><div class="admin-empty">No bookings to show.</div></td></tr>`;
  return bookings.map((booking) => {
    const event = getEvents().find((item) => item.id === booking.eventId);
    const user = getUsers().find((item) => item.id === booking.userId);
    const statusClass = booking.status === "Confirmed" ? "" : "admin-status--cancelled";
    return `<tr><td>${escapeHTML(booking.id)}</td><td>${escapeHTML(event?.name || "Event removed")}</td><td>${escapeHTML(user?.name || booking.attendeeName)}</td><td>${booking.quantity}</td><td>${formatMoney(booking.total)}</td><td>${formatDate(booking.createdAt, { month: "short", day: "numeric", year: "numeric" })}</td><td><span class="admin-status ${statusClass}">${escapeHTML(booking.status)}</span></td></tr>`;
  }).join("");
}

function renderOverview() {
  const recent = getBookings().slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const upcoming = getEvents().filter((event) => new Date(event.date) >= new Date()).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 5);
  return `<div class="admin-heading"><div><h1>Good ${new Date().getHours() < 12 ? "morning" : "afternoon"}, Studio.</h1><p>Here’s what’s happening across Momentum.</p></div><button class="button button--dark" data-action="add-event">＋ Add an event</button></div>${renderStats()}<section class="admin-panel"><div class="admin-panel__heading"><h2>Upcoming events</h2><button data-view-link="events">Manage events ↗</button></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>EVENT</th><th>DATE</th><th>VENUE</th><th>AVAILABLE</th><th>PRICE</th></tr></thead><tbody>${upcoming.length ? upcoming.map((event) => `<tr><td>${escapeHTML(event.name)}</td><td>${formatDate(event.date, { month: "short", day: "numeric", year: "numeric" })}</td><td>${escapeHTML(event.venue)}</td><td>${event.availableSeats} / ${event.totalSeats}</td><td>${formatMoney(event.price)}</td></tr>`).join("") : `<tr><td colspan="5"><div class="admin-empty">No upcoming events.</div></td></tr>`}</tbody></table></div></section><section class="admin-panel"><div class="admin-panel__heading"><h2>Recent bookings</h2><button data-view-link="bookings">All bookings ↗</button></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>BOOKING ID</th><th>EVENT</th><th>GUEST</th><th>TICKETS</th><th>TOTAL</th><th>BOOKED</th><th>STATUS</th></tr></thead><tbody>${bookingRows(recent)}</tbody></table></div></section>`;
}

function renderEventRows() {
  const events = getEvents().slice().sort((a, b) => new Date(a.date) - new Date(b.date));
  if (!events.length) return `<tr><td colspan="7"><div class="admin-empty">No events yet. Add one to get started.</div></td></tr>`;
  return events.map((event) => `<tr><td>${escapeHTML(event.name)}</td><td>${escapeHTML(event.category)}</td><td>${formatDate(event.date, { month: "short", day: "numeric", year: "numeric" })}<br>${formatTime(event.date)}</td><td>${event.availableSeats} / ${event.totalSeats}</td><td>${formatMoney(event.price)}</td><td><span class="admin-status ${new Date(event.date) < new Date() ? "admin-status--past" : ""}">${new Date(event.date) < new Date() ? "Past" : "Upcoming"}</span></td><td><div class="table-actions"><button data-edit="${escapeHTML(event.id)}">Edit</button><button data-delete="${escapeHTML(event.id)}">Delete</button></div></td></tr>`).join("");
}

function renderEventsView() {
  return `<div class="admin-heading"><div><h1>Events</h1><p>Create, update, and manage availability.</p></div><button class="button button--dark" data-action="add-event">＋ Add an event</button></div>${renderStats()}<section class="admin-panel"><div class="admin-panel__heading"><h2>All events <span>(${getEvents().length})</span></h2></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>EVENT</th><th>CATEGORY</th><th>DATE</th><th>SEATS OPEN / TOTAL</th><th>PRICE</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>${renderEventRows()}</tbody></table></div></section>`;
}

function renderBookingsView() {
  const bookings = getBookings().slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return `<div class="admin-heading"><div><h1>Bookings</h1><p>View reservations across every event.</p></div></div>${renderStats()}<section class="admin-panel"><div class="admin-panel__heading"><h2>All bookings <span>(${bookings.length})</span></h2></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>BOOKING ID</th><th>EVENT</th><th>GUEST</th><th>TICKETS</th><th>TOTAL</th><th>BOOKED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>${bookings.length ? bookings.map((booking) => {
    const event = getEvents().find((item) => item.id === booking.eventId);
    const user = getUsers().find((item) => item.id === booking.userId);
    return `<tr><td>${escapeHTML(booking.id)}</td><td>${escapeHTML(event?.name || "Event removed")}</td><td>${escapeHTML(user?.name || booking.attendeeName)}</td><td>${booking.quantity}</td><td>${formatMoney(booking.total)}</td><td>${formatDate(booking.createdAt, { month: "short", day: "numeric", year: "numeric" })}</td><td><span class="admin-status ${booking.status === "Confirmed" ? "" : "admin-status--cancelled"}">${escapeHTML(booking.status)}</span></td><td>${booking.status === "Confirmed" ? `<div class="table-actions"><button data-cancel="${escapeHTML(booking.id)}">Cancel</button></div>` : "—"}</td></tr>`;
  }).join("") : `<tr><td colspan="8"><div class="admin-empty">No bookings yet.</div></td></tr>`}</tbody></table></div></section>`;
}

function renderUsersView() {
  const users = getUsers().slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return `<div class="admin-heading"><div><h1>People</h1><p>Registered Momentum members.</p></div></div>${renderStats()}<section class="admin-panel"><div class="admin-panel__heading"><h2>Registered members <span>(${users.length})</span></h2></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>NAME</th><th>EMAIL</th><th>JOINED</th><th>CONFIRMED BOOKINGS</th></tr></thead><tbody>${users.length ? users.map((user) => `<tr><td>${escapeHTML(user.name)}</td><td>${escapeHTML(user.email)}</td><td>${formatDate(user.createdAt, { month: "short", day: "numeric", year: "numeric" })}</td><td>${getBookings().filter((booking) => booking.userId === user.id && booking.status === "Confirmed").length}</td></tr>`).join("") : `<tr><td colspan="4"><div class="admin-empty">No registered members yet.</div></td></tr>`}</tbody></table></div></section>`;
}

function renderView() {
  const view = root.querySelector("#admin-view");
  const names = { overview: "OVERVIEW", events: "EVENTS", bookings: "BOOKINGS", users: "PEOPLE" };
  root.querySelector("#admin-breadcrumb").textContent = names[activeView];
  root.querySelectorAll(".admin-nav [data-view]").forEach((button) => button.classList.toggle("is-active", button.dataset.view === activeView));
  view.innerHTML = activeView === "overview" ? renderOverview() : activeView === "events" ? renderEventsView() : activeView === "bookings" ? renderBookingsView() : renderUsersView();
  view.querySelectorAll("[data-view-link]").forEach((button) => button.addEventListener("click", () => {
    activeView = button.dataset.viewLink;
    renderView();
  }));
  view.querySelectorAll("[data-action='add-event']").forEach((button) => button.addEventListener("click", () => renderEventForm()));
  view.querySelectorAll("[data-edit]").forEach((button) => button.addEventListener("click", () => renderEventForm(button.dataset.edit)));
  view.querySelectorAll("[data-delete]").forEach((button) => button.addEventListener("click", () => {
    if (!window.confirm("Delete this event? Confirmed bookings will be cancelled and retained in the booking history.")) return;
    if (deleteEvent(button.dataset.delete)) {
      showToast("Event deleted. Related bookings were cancelled.");
      renderView();
    } else showToast("The event could not be deleted from browser storage.", "error");
  }));
  view.querySelectorAll("[data-cancel]").forEach((button) => button.addEventListener("click", () => {
    if (!window.confirm("Cancel this booking and return its seats to the event?")) return;
    const result = cancelBooking(button.dataset.cancel);
    if (result.error) showToast(result.error, "error");
    else {
      showToast("Booking cancelled and seats restored.");
      renderView();
    }
  }));
}

function renderEventForm(eventId = null) {
  const existing = eventId ? getEvents().find((event) => event.id === eventId) : null;
  if (eventId && !existing) return showToast("That event is no longer available.", "error");
  const initialDate = existing ? new Date(existing.date) : new Date(Date.now() + 86400000 * 30);
  const dateValue = new Date(initialDate.getTime() - initialDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const view = root.querySelector("#admin-view");
  view.innerHTML = `<div class="admin-heading"><div><h1>${existing ? "Edit event" : "Create an event"}</h1><p>${existing ? "Update event details and available seats." : "Add a new gathering to Momentum."}</p></div></div><section class="admin-panel"><form id="event-form" class="admin-form-grid" novalidate><label>Event name<input name="name" required minlength="3" value="${escapeHTML(existing?.name || "")}"></label><label>Category<select name="category" required>${["Music", "Business", "Food & Drink", "Wellness", "Arts & Culture"].map((category) => `<option ${existing?.category === category ? "selected" : ""}>${category}</option>`).join("")}</select></label><label>Date and time<input name="date" type="datetime-local" required value="${dateValue}"></label><label>Venue<input name="venue" required value="${escapeHTML(existing?.venue || "")}"></label><label>Ticket price (USD)<input name="price" type="number" min="0" step="1" required value="${existing?.price ?? ""}"></label><label>Total seats<input name="totalSeats" type="number" min="1" step="1" required value="${existing?.totalSeats ?? ""}"></label>${existing ? `<label>Available seats<input name="availableSeats" type="number" min="0" max="${Math.max(existing.totalSeats, existing.availableSeats)}" step="1" required value="${existing.availableSeats}"></label>` : ""}<label>${existing ? "Organizer name" : "Organizer name"}<input name="organizer" required value="${escapeHTML(existing?.organizer || "Momentum Events")}"></label><label>Organizer email<input name="organizerEmail" type="email" required value="${escapeHTML(existing?.organizerEmail || "hello@momentumevents.example")}"></label><label class="full-width">Image URL<input name="image" type="url" required value="${escapeHTML(existing?.image || "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1400&q=85")}"></label><label class="full-width">Description<textarea name="description" required minlength="20">${escapeHTML(existing?.description || "")}</textarea></label><p class="form-error" id="admin-event-error" role="alert"></p>${existing ? `<p class="admin-notice full-width">Seat counts cannot be reduced below confirmed tickets. Current confirmed reservations are preserved.</p>` : ""}<div class="admin-form-actions"><button class="button button--outline" type="button" data-action="cancel-form">Back</button><button class="button button--dark" type="submit">${existing ? "Save changes" : "Create event"}</button></div></form></section>`;
  view.querySelector("[data-action='cancel-form']").addEventListener("click", renderView);
  view.querySelector("#event-form").addEventListener("submit", (submitEvent) => {
    submitEvent.preventDefault();
    const form = submitEvent.currentTarget;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    values.date = new Date(values.date).toISOString();
    values.price = Number(values.price);
    values.totalSeats = Number(values.totalSeats);
    values.availableSeats = existing ? Number(values.availableSeats) : values.totalSeats;
    const success = existing ? updateEvent(eventId, values) : createEvent(values);
    if (!success) {
      view.querySelector("#admin-event-error").textContent = "The event could not be saved in browser storage.";
      return;
    }
    showToast(existing ? "Event details updated." : "New event created.");
    activeView = "events";
    renderView();
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    if (!loginAdmin(Object.fromEntries(new FormData(form)))) {
      document.querySelector("#admin-login-error").textContent = "Those admin details don't match.";
      return;
    }
    renderApp();
  });
}

if (isAdminLoggedIn()) renderApp();