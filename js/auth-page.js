import { loginUser, registerUser, getCurrentUser } from "./auth.js";

function getDestination() {
  const next = new URLSearchParams(location.search).get("next");
  const allowedPages = ["index.html", "events.html", "event-details.html", "my-bookings.html"];
  if (!next) return "my-bookings.html";
  const destination = new URL(next, location.href);
  if (destination.origin !== location.origin || !allowedPages.includes(destination.pathname.split("/").pop())) return "my-bookings.html";
  return destination.pathname.split("/").pop() + destination.search + destination.hash;
}

if (getCurrentUser() && ["login.html", "register.html"].includes(location.pathname.split("/").pop())) location.replace(getDestination());

document.querySelector("#login-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const errorNode = document.querySelector("#login-error");
  errorNode.textContent = "";
  if (!form.reportValidity()) return;
  const result = await loginUser(Object.fromEntries(new FormData(form)));
  if (result.error) {
    errorNode.textContent = result.error;
    return;
  }
  location.href = getDestination();
});

document.querySelector("#register-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const errorNode = document.querySelector("#register-error");
  errorNode.textContent = "";
  if (!form.reportValidity()) return;
  const values = Object.fromEntries(new FormData(form));
  if (values.password !== values.confirmPassword) {
    errorNode.textContent = "Those passwords do not match.";
    return;
  }
  const result = await registerUser(values);
  if (result.error) {
    errorNode.textContent = result.error;
    return;
  }
  location.href = getDestination();
});