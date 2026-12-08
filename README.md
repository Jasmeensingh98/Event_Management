# Momentum Events

A responsive, frontend-only event management demonstration built with HTML, CSS, vanilla JavaScript, and browser Local Storage. There is no backend or database.

## Run locally

1. Open PowerShell in this project folder.
2. Start the static file server:

   ```powershell
   py -m http.server 8000
   ```

3. Visit [http://localhost:8000](http://localhost:8000).

The server only serves static files; all application data remains in the browser. Internet access is needed for the hosted event photography and Google Fonts. The site uses modern JavaScript modules and Web Crypto, so use the local server rather than opening the HTML files directly.

## Deploy to GitHub Pages

This repository includes a GitHub Actions workflow at `.github/workflows/deploy-pages.yml`.

1. Create a GitHub repository and push this project to its `main` branch.
2. In the repository, open **Settings → Pages** and set the build/deployment source to **GitHub Actions**.
3. Open the **Actions** tab and wait for **Deploy static site to GitHub Pages** to finish.
4. Open the Pages URL shown in the workflow run's deployment environment.

The workflow publishes the project root as a static site; no build command or backend is needed. The first deployment may take a few minutes. GitHub Pages hosts static files only, so registered users, bookings, and admin sessions remain in each visitor's browser and are not shared between visitors.

## Demo admin

- Email: `admin@momentum.events`
- Password: `Moments2026!`
- Open the dashboard at `/admin.html`.

## Local Storage model

The application initializes demo events on first visit, then reads and writes JSON under these keys:

- `momentum.events`: event details, seat capacity, and current available seats.
- `momentum.users`: registered member profiles and SHA-256 password hashes.
- `momentum.session`: the current member's user ID.
- `momentum.bookings`: booking IDs, attendee details, ticket counts, totals, and status.
- `momentum.adminSession`: the demo admin session.

Creating a confirmed booking checks the current event date and availability, then decrements available seats and stores a unique booking. Cancelling a booking marks it cancelled and restores its tickets, capped at the event's seat capacity. Event deletion retains booking history while cancelling active bookings for that event. Admin totals are calculated from the stored records when the dashboard renders.

## Important security note

This project is a frontend demonstration, not production authentication or payment processing. The customer password is hashed in-browser, but hashes, session records, events, and bookings can all be read or changed by anyone with access to browser developer tools. The demo admin credential and its login check are also present in client-side code. Do not use real personal information, passwords, or payment details here.