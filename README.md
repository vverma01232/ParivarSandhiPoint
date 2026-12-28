# Parivar Sandhi

A monochrome welcome screen featuring the supplied transparent Parivar Sandhi Point logo and motto, followed by a responsive dashboard with Dashboard, Plans, and Book an Appointment screens.

## Run locally

Open `index.html` in a browser, or start a local static server from this directory:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Appointment booking setup

The appointment interface is served by a Google Apps Script web app bound to the private `ParivarSandhiPoint` spreadsheet.

1. In the spreadsheet, open **Extensions → Apps Script**.
2. Replace the starter `Code.gs` with [`apps-script/Code.gs`](./apps-script/Code.gs) and add an HTML file named `Booking` using [`apps-script/Booking.html`](./apps-script/Booking.html).
3. Run `setupBookingSystem()` once from the Apps Script editor. This creates the private availability, booking, and session-log tabs and a private Drive folder for optional payment screenshots. The existing form responses tab is left unchanged.
4. Deploy as a web app that executes as the Parivar Sandhi account and is accessible to anyone with the booking page link. The web app exposes open slots and booking operations only; it does not share the spreadsheet.
5. Add future appointment start/end date-times to **Available Slots** and set their status to `OPEN`.
6. The appointment iframe in `index.html` is connected to the [deployed booking app](https://script.google.com/macros/s/AKfycbwWzKBxk3sNIB0WxU-xu7HtZDokHiv0rANpfcv5-3yOkqm-jLrP_Yydr0B45-74iiKGSQ/exec).
7. Review payment references and private receipt links in **Bookings**. Set a booking status to `CONFIRMED` after manually verifying payment, or `CANCELLED` to release a future slot. Add `COMPLETED` entries to **Session Log** to update the remaining-session count.

The booking form collects a UPI transaction reference and an optional JPG, PNG, or WebP screenshot (up to 3 MB). Screenshots remain private in Drive; payment is not automatically verified. The UPI QR does not include an amount, so customers enter the selected plan total shown in the form. Package totals are ₹2,799, ₹4,199, and ₹5,899, with no extra registration fee.

The Google Form remains available for additional relationship intake. Its name field is labeled “Your name.” Coaching is not therapy, legal advice, or a guarantee of relationship outcomes.


