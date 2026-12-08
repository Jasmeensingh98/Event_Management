import { getUsers, saveUsers, getSession, saveSession, clearSession, getAdminSession, saveAdminSession, clearAdminSession } from "./storage.js";

export const DEMO_ADMIN = { email: "admin@momentum.events", password: "Moments2026!" };

async function hashPassword(password) {
  if (!globalThis.crypto?.subtle) throw new Error("Secure password hashing is unavailable. Open this site through the included local server.");
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = getUsers();
  if (users.some((user) => user.email === normalizedEmail)) return { error: "An account with this email already exists." };
  if (name.trim().length < 2) return { error: "Enter your full name." };
  if (password.length < 8) return { error: "Use a password with at least 8 characters." };
  let passwordHash;
  try {
    passwordHash = await hashPassword(password);
  } catch (error) {
    return { error: error.message };
  }
  const user = { id: `usr-${Date.now().toString(36)}`, name: name.trim(), email: normalizedEmail, passwordHash, createdAt: new Date().toISOString() };
  if (!saveUsers([...users, user])) return { error: "Your account could not be saved in browser storage." };
  saveSession({ userId: user.id });
  return { user: { id: user.id, name: user.name, email: user.email } };
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = getUsers().find((item) => item.email === normalizedEmail);
  if (!user) return { error: "Email or password is incorrect." };
  let passwordHash;
  try {
    passwordHash = await hashPassword(password);
  } catch (error) {
    return { error: error.message };
  }
  if (user.passwordHash !== passwordHash) return { error: "Email or password is incorrect." };
  saveSession({ userId: user.id });
  return { user: { id: user.id, name: user.name, email: user.email } };
}

export function getCurrentUser() {
  const session = getSession();
  if (!session) return null;
  const user = getUsers().find((item) => item.id === session.userId);
  return user ? { id: user.id, name: user.name, email: user.email } : null;
}

export function logoutUser() {
  clearSession();
}

export function loginAdmin({ email, password }) {
  if (email.trim().toLowerCase() !== DEMO_ADMIN.email || password !== DEMO_ADMIN.password) return false;
  saveAdminSession({ email: DEMO_ADMIN.email, authenticatedAt: new Date().toISOString() });
  return true;
}

export function isAdminLoggedIn() {
  return getAdminSession()?.email === DEMO_ADMIN.email;
}

export function logoutAdmin() {
  clearAdminSession();
}