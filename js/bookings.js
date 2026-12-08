import { getEvent, getEvents, getBookings, createBooking, cancelBooking } from "./storage.js";
import { getCurrentUser } from "./auth.js";
import { escapeHTML, formatDate, formatTime, formatMoney, showToast } from "./main.js";

function renderDetail() {
  const root = document.querySelector("#event-detail");
  if (!root) return;
  const event = getEvent(new URLSearchParams(location.search).get("id"));
  if (!event) {
    root.innerHTML = `<section class="empty-state"><span class="empty-state__mark">✳</span><h1>This gathering has moved</h1><p>It may have ended or been removed by its host.</p><a class="button button--dark" href="events.html">Explore events</a></section>`;
    return;
  }
  const user = getCurrentUser();
  const past = new Date(event.date) <= new Date();
  root.innerHTML = `<a class="back-link" href="events.html">← All events</a><section class="detail-hero" style="--event-image:url('${escapeHTML(event.image)}')"><span>${escapeHTML(event.category)}</span></section><div class="detail-layout"><article class="detail-copy"><p class="eyebrow">A MOMENT TO LOOK FORWARD TO</p><h1>${escapeHTML(event.name)}</h1><p class="detail-lead">${escapeHTML(event.description)}</p><div class="detail-meta"><div><span>WHEN</span><strong>${formatDate(event.date)}<br>${formatTime(event.date)}</strong></div><div><span>WHERE</span><strong>${escapeHTML(event.venue)}</strong></div></div><section class="organizer"><span class="organizer__monogram">${escapeHTML(event.organizer.charAt(0))}</span><div><span>HOSTED BY</span><strong>${escapeHTML(event.organizer)}</strong><a href="mailto:${escapeHTML(event.organizerEmail)}">Contact organizer</a></div></section><p class="detail-copy__body">Come as you are and settle into the experience. Your confirmation email and booking ID will be available on your My Bookings page after checkout.</p></article><aside class="booking-panel"><div class="booking-panel__price">${formatMoney(event.price)} <span>/ ticket</span></div><p class="booking-panel__seats">${event.availableSeats > 0 ? `${event.availableSeats} seats left` : "Currently sold out"}</p><form id="booking-form" class="form-stack" novalidate><input type="hidden" name="eventId" value="${escapeHTML(event.id)}"><label>Full name<input name="attendeeName" type="text" autocomplete="name" value="${escapeHTML(user?.name || "")}" required minlength="2"></label><label>Email address<input name="attendeeEmail" type="email" autocomplete="email" value="${escapeHTML(user?.email || "")}" required></label><label>Tickets<select name="quantity" id="ticket-quantity" required ${event.availableSeats < 1 || past ? "disabled" : ""}>${Array.from({ length: Math.min(8, event.availableSeats) }, (_, index) => `<option value="${index + 1}">${index + 1} ${index === 0 ? "ticket" : "tickets"}</option>`).join("")}</select></label><div class="booking-total"><span>Total</span><strong id="booking-total">${formatMoney(event.price)}</strong></div><p class="form-error" id="booking-error" role="alert"></p>${past ? `<p class="booking-unavailable">This event has already taken place.</p>` : `<button class="button button--dark button--full" type="submit" ${event.availableSeats < 1 ? "disabled" : ""}>${event.availableSeats > 0 ? "Confirm booking" : "Sold out"} <span aria-hidden="true">↗</span></button>`}<p class="booking-panel__fine">${user ? "Your seat is not reserved until your booking is confirmed." : `You'll be asked to sign in before booking. <a href="login.html?next=${encodeURIComponent(location.pathname + location.search)}">Sign in</a>`}</p></form></aside></div>`;
  const quantity = root.querySelector("#ticket-quantity");
  quantity?.addEventListener("change", () => {
    root.querySelector("#booking-total").textContent = formatMoney(event.price * Number(quantity.value));
  });
  root.querySelector("#booking-form")?.addEventListener("submit", (submitEvent) => {
    submitEvent.preventDefault();
    const currentUser = getCurrentUser();
    if (!currentUser) {
      location.href = `login.html?next=${encodeURIComponent(location.pathname + location.search)}`;
      return;
    }
    const form = submitEvent.currentTarget;
    if (!form.reportValidity()) return;
    const result = createBooking({ ...Object.fromEntries(new FormData(form)), userId: currentUser.id });
    const error = root.querySelector("#booking-error");
    if (result.error) {
      error.textContent = result.error;
      return;
    }
    showToast(`You're booked. Booking ID: ${result.booking.id}`);
    location.href = "my-bookings.html?confirmed=" + encodeURIComponent(result.booking.id);
  });
}

function renderMyBookings() {
  const root = document.querySelector("#my-bookings-list");
  if (!root) return;
  const user = getCurrentUser();
  if (!user) {
    root.innerHTML = `<div class="empty-state"><span class="empty-state__mark">✳</span><h2>Your plans are waiting</h2><p>Sign in to see bookings you've made.</p><a class="button button--dark" href="login.html?next=my-bookings.html">Sign in</a></div>`;
    return;
  }
  const bookings = getBookings().filter((booking) => booking.userId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (!bookings.length) {
    root.innerHTML = `<div class="empty-state"><span class="empty-state__mark">✳</span><h2>No plans on the calendar yet</h2><p>Find a gathering that feels like you.</p><a class="button button--dark" href="events.html">Explore events</a></div>`;
    return;
  }
  root.innerHTML = `<div class="booking-list">${bookings.map((booking) => {
    const event = getEvent(booking.eventId);
    const eventName = event?.name || "Event removed";
    return `<article class="booking-row"><div class="booking-row__date"><strong>${event ? formatDate(event.date, { month: "short", day: "numeric" }) : "—"}</strong><span>${event ? formatDate(event.date, { weekday: "long" }) : "Unavailable"}</span></div><div class="booking-row__details"><h2>${escapeHTML(eventName)}</h2><p>${event ? escapeHTML(event.venue) : "This event is no longer available"}</p><span>Booking ID: ${escapeHTML(booking.id)}</span></div><div class="booking-row__amount"><strong>${formatMoney(booking.total)}</strong><span>${booking.quantity} ${booking.quantity === 1 ? "ticket" : "tickets"}</span></div><div class="booking-row__status"><span class="status-pill status-pill--${booking.status.toLowerCase()}">${escapeHTML(booking.status)}</span><span>Booked ${formatDate(booking.createdAt, { month: "short", day: "numeric", year: "numeric" })}</span></div>${booking.status === "Confirmed" && event ? `<button class="button button--outline button--cancel" type="button" data-cancel="${escapeHTML(booking.id)}">Cancel booking</button>` : ""}</article>`;
  }).join("")}</div>`;
  root.querySelectorAll("[data-cancel]").forEach((button) => button.addEventListener("click", () => {
    if (!window.confirm("Cancel this booking? The tickets will be returned to the event.") ) return;
    const result = cancelBooking(button.dataset.cancel, user.id);
    if (result.error) showToast(result.error, "error");
    else {
      showToast("Booking cancelled. The seats are available again.");
      renderMyBookings();
    }
  }));
}

renderDetail();
renderMyBookings();

const confirmedId = new URLSearchParams(location.search).get("confirmed");
if (confirmedId) showToast(`Booking confirmed: ${confirmedId}`);