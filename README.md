# PK0007 starter

A responsive bilingual (English/Urdu) free-arcade PWA starter.

## Run locally
Open `index.html` in a browser. For PWA installation/service worker, serve this folder over HTTPS or localhost.

Example:
`python -m http.server 8000`
Then open `http://localhost:8000`.

## Included
- Responsive home screen
- English/Urdu toggle
- Demo virtual coin counter
- Daily demo coin claim (stored locally in browser)
- Tap Target and Memory Match mini-games
- PWA manifest and service worker

## Important limitations
This is a front-end prototype only. Coins are demo-only, have no cash value, and cannot be bought, sold, transferred, wagered, or redeemed. No real-money payments, betting, cash-out, user accounts, server, or admin panel are included. The local coin counter is not secure and must not be treated as a real wallet.

Before any public launch, obtain legal advice for each target jurisdiction, complete security/privacy review, and use a proper backend for non-monetary account features. Android packaging can be done later using a trusted PWA/TWA workflow or a native wrapper.


## Admin panel demo
Open `admin.html` in a browser to view the sample admin dashboard. It includes mock user rows, demo-coin editing, user status toggles, game enable/disable toggles, and CSV export. It is a front-end mockup only: no real authentication, database, server-side authorization, or audit trail. Never expose this demo admin page publicly as a production admin tool.
