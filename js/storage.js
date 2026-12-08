export const STORAGE_KEYS = {
  users: "momentum.users",
  session: "momentum.session",
  events: "momentum.events",
  bookings: "momentum.bookings",
  adminSession: "momentum.adminSession"
};

const seedEvents = [
  {
    id: "evt-aurora-2027",
    name: "Aurora: A Night of Sound",
    category: "Music",
    date: "2027-03-18T19:30:00",
    venue: "The Glasshouse, New York",
    price: 85,
    totalSeats: 420,
    availableSeats: 420,
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1400&q=85",
    description: "An intimate, immersive live music experience where a full chamber ensemble meets luminous electronic sound. Settle in for a one-night-only performance beneath a canopy of light.",
    organizer: "Momentum Live",
    organizerEmail: "hello@momentumevents.example"
  },
  {
    id: "evt-design-2027",
    name: "Form & Future Summit",
    category: "Business",
    date: "2027-04-08T09:00:00",
    venue: "Pier 27, San Francisco",
    price: 120,
    totalSeats: 300,
    availableSeats: 300,
    image: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1400&q=85",
    description: "A gathering for people shaping what comes next. Hear from independent thinkers, meet the teams behind emerging ideas, and leave with a fresh perspective on meaningful work.",
    organizer: "Form & Future",
    organizerEmail: "team@formfuture.example"
  },
  {
    id: "evt-table-2027",
    name: "The Long Table",
    category: "Food & Drink",
    date: "2027-05-22T18:00:00",
    venue: "Juniper Estate, Hudson Valley",
    price: 145,
    totalSeats: 64,
    availableSeats: 64,
    image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=85",
    description: "A seasonal, open-air dinner built around good ingredients and even better company. Five courses, local wine pairings, and a table worth lingering around.",
    organizer: "Juniper House",
    organizerEmail: "gather@juniperhouse.example"
  },
  {
    id: "evt-movement-2027",
    name: "Open Air Sessions",
    category: "Wellness",
    date: "2027-06-12T08:30:00",
    venue: "Crissy Field, San Francisco",
    price: 38,
    totalSeats: 180,
    availableSeats: 180,
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1400&q=85",
    description: "Start the day outside with an unhurried movement class, guided breathwork, and coffee by the water. All experience levels are welcome; mats are provided.",
    organizer: "Good Ground Studio",
    organizerEmail: "hello@goodground.example"
  },
  {
    id: "evt-cinema-2027",
    name: "Cinema Under the Stars",
    category: "Arts & Culture",
    date: "2027-07-17T20:00:00",
    venue: "Rooftop at The Foundry, Brooklyn",
    price: 42,
    totalSeats: 150,
    availableSeats: 150,
    image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1400&q=85",
    description: "A rooftop screening of a modern classic, with a short introduction from a local film curator. Bring a friend, find your seat, and let the city be the backdrop.",
    organizer: "Foundry Films",
    organizerEmail: "events@foundryfilms.example"
  },
  {
    id: "evt-makers-2027",
    name: "Makers After Hours",
    category: "Arts & Culture",
    date: "2027-08-06T18:30:00",
    venue: "The Workshop, Chicago",
    price: 55,
    totalSeats: 90,
    availableSeats: 90,
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=85",
    description: "Meet the makers turning thoughtful ideas into lasting objects. Wander the studio, watch live demonstrations, and take home a small piece made during the evening.",
    organizer: "Workshop Chicago",
    organizerEmail: "studio@workshopchi.example"
  }
];

function read(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? fallback : JSON.parse(stored);
  } catch (error) {
    console.error(`Could not read ${key} from Local Storage.`, error);
    return fallback;
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Could not save ${key} to Local Storage.`, error);
    return false;
  }
}

export function initializeStorage() {
  try {
    let success = true;
    if (localStorage.getItem(STORAGE_KEYS.events) === null) success = write(STORAGE_KEYS.events, seedEvents) && success;
    if (localStorage.getItem(STORAGE_KEYS.users) === null) success = write(STORAGE_KEYS.users, []) && success;
    if (localStorage.getItem(STORAGE_KEYS.bookings) === null) success = write(STORAGE_KEYS.bookings, []) && success;
    return success;
  } catch (error) {
    console.error("Browser Local Storage is unavailable.", error);
    return false;
  }
}

export function getUsers() {
  return read(STORAGE_KEYS.users, []);
}

export function saveUsers(users) {
  return write(STORAGE_KEYS.users, users);
}

export function getSession() {
  return read(STORAGE_KEYS.session, null);
}

export function saveSession(session) {
  return write(STORAGE_KEYS.session, session);
}

export function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEYS.session);
  } catch (error) {
    console.error("Could not clear the member session.", error);
  }
}

export function getAdminSession() {
  return read(STORAGE_KEYS.adminSession, null);
}

export function saveAdminSession(session) {
  return write(STORAGE_KEYS.adminSession, session);
}

export function clearAdminSession() {
  try {
    localStorage.removeItem(STORAGE_KEYS.adminSession);
  } catch (error) {
    console.error("Could not clear the admin session.", error);
  }
}

export function getEvents() {
  return read(STORAGE_KEYS.events, seedEvents);
}

export function saveEvents(events) {
  return write(STORAGE_KEYS.events, events);
}

export function getEvent(eventId) {
  return getEvents().find((event) => event.id === eventId) ?? null;
}

export function getBookings() {
  return read(STORAGE_KEYS.bookings, []);
}

export function saveBookings(bookings) {
  return write(STORAGE_KEYS.bookings, bookings);
}

export function createBooking({ eventId, userId, attendeeName, attendeeEmail, quantity }) {
  const events = getEvents();
  const event = events.find((item) => item.id === eventId);
  const count = Number(quantity);
  if (!userId || !attendeeName?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(attendeeEmail?.trim() || "")) return { error: "Enter your name and a valid email address." };
  if (!event || !Number.isInteger(count) || count < 1) return { error: "Choose a valid ticket quantity." };
  if (new Date(event.date) <= new Date()) return { error: "This event has already taken place." };
  if (event.availableSeats < count) return { error: "There are not enough seats available." };

  const bookings = getBookings();
  const booking = {
    id: `BK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    eventId,
    userId,
    attendeeName: attendeeName.trim(),
    attendeeEmail: attendeeEmail.trim().toLowerCase(),
    quantity: count,
    total: event.price * count,
    status: "Confirmed",
    createdAt: new Date().toISOString()
  };
  event.availableSeats -= count;
  if (!saveEvents(events)) {
    return { error: "Your booking could not be saved. Check browser storage and try again." };
  }
  if (!saveBookings([booking, ...bookings])) {
    event.availableSeats += count;
    saveEvents(events);
    return { error: "Your booking could not be saved. Check browser storage and try again." };
  }
  return { booking };
}

export function cancelBooking(bookingId, userId = null) {
  const bookings = getBookings();
  const bookingIndex = bookings.findIndex((item) => item.id === bookingId && item.status === "Confirmed" && (!userId || item.userId === userId));
  const booking = bookings[bookingIndex];
  if (!booking) return { error: "This booking could not be found or is already cancelled." };
  const event = getEvent(booking.eventId);
  if (!event) return { error: "The associated event no longer exists." };

  const events = getEvents();
  const eventIndex = events.findIndex((item) => item.id === booking.eventId);
  const updatedBookings = bookings.map((item, index) => index === bookingIndex ? { ...item, status: "Cancelled", cancelledAt: new Date().toISOString() } : item);
  events[eventIndex].availableSeats = Math.min(events[eventIndex].totalSeats, events[eventIndex].availableSeats + booking.quantity);
  if (!saveBookings(updatedBookings)) return { error: "The cancellation could not be saved." };
  if (!saveEvents(events)) {
    saveBookings(bookings);
    return { error: "The cancellation could not be saved." };
  }
  return { booking: updatedBookings[bookingIndex] };
}

export function createEvent(eventData) {
  const events = getEvents();
  const event = { ...eventData, id: `evt-${Date.now().toString(36)}`, totalSeats: Number(eventData.totalSeats), availableSeats: Number(eventData.totalSeats), price: Number(eventData.price) };
  if (!saveEvents([event, ...events])) return null;
  return event;
}

export function updateEvent(eventId, updates) {
  const events = getEvents();
  const index = events.findIndex((event) => event.id === eventId);
  if (index < 0) return false;
  const confirmedTickets = getBookings().filter((booking) => booking.eventId === eventId && booking.status === "Confirmed").reduce((sum, booking) => sum + booking.quantity, 0);
  const totalSeats = Math.max(Number(updates.totalSeats), confirmedTickets);
  const availableSeats = Math.min(Number(updates.availableSeats), totalSeats - confirmedTickets);
  events[index] = { ...events[index], ...updates, price: Number(updates.price), totalSeats, availableSeats };
  return saveEvents(events);
}

export function deleteEvent(eventId) {
  const events = getEvents().filter((event) => event.id !== eventId);
  const bookings = getBookings();
  const updatedBookings = bookings.map((booking) => booking.eventId === eventId && booking.status === "Confirmed" ? { ...booking, status: "Cancelled", cancelledAt: new Date().toISOString() } : booking);
  if (!saveBookings(updatedBookings)) return false;
  if (!saveEvents(events)) {
    saveBookings(bookings);
    return false;
  }
  return true;
}