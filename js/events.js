import { getEvents } from "./storage.js";
import { escapeHTML, formatDate, formatTime, formatMoney, renderEventCard } from "./main.js";

const searchInput = document.querySelector("#event-search");
const categoryInput = document.querySelector("#event-category");
const dateInput = document.querySelector("#event-date");
const statusInput = document.querySelector("#event-status");
const sortInput = document.querySelector("#event-sort");
const grid = document.querySelector("#all-events");
const count = document.querySelector("#event-count");
const empty = document.querySelector("#events-empty");

function render() {
  if (!grid) return;
  const term = searchInput.value.trim().toLowerCase();
  const category = categoryInput.value;
  const dateFrom = dateInput.value ? new Date(`${dateInput.value}T00:00:00`) : null;
  const now = new Date();
  let events = getEvents().filter((event) => {
    const date = new Date(event.date);
    const matchesText = `${event.name} ${event.venue} ${event.category} ${event.description}`.toLowerCase().includes(term);
    const matchesCategory = !category || event.category === category;
    const matchesDate = !dateFrom || date >= dateFrom;
    const matchesStatus = statusInput.value === "all" || (statusInput.value === "past" ? date < now : date >= now);
    return matchesText && matchesCategory && matchesDate && matchesStatus;
  });
  if (sortInput.value === "price-low") events.sort((a, b) => a.price - b.price);
  else if (sortInput.value === "price-high") events.sort((a, b) => b.price - a.price);
  else events.sort((a, b) => new Date(a.date) - new Date(b.date));
  grid.innerHTML = events.map((event) => renderEventCard(event)).join("");
  count.textContent = `${events.length} ${events.length === 1 ? "gathering" : "gatherings"}`;
  empty.hidden = events.length > 0;
}

function clearFilters() {
  searchInput.value = "";
  categoryInput.value = "";
  dateInput.value = "";
  statusInput.value = "upcoming";
  sortInput.value = "date";
  render();
}

const requestedCategory = new URLSearchParams(location.search).get("category");
if (requestedCategory && Array.from(categoryInput.options).some((option) => option.value === requestedCategory || option.text === requestedCategory)) categoryInput.value = requestedCategory;
document.querySelector("#event-filters")?.addEventListener("input", render);
document.querySelector("#event-filters")?.addEventListener("change", render);
document.querySelector("#clear-filters")?.addEventListener("click", clearFilters);
document.querySelector("#empty-clear-filters")?.addEventListener("click", clearFilters);
render();