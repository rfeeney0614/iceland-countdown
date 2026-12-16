# Northbound

A shared countdown to Reykjavík, Iceland. Each traveler adds a name and a starting city; their plane moves along a great-circle route as the shared trip progresses. The map is a visualization, not live flight tracking.

The trip begins **October 15, 2026 at 00:00 UTC** and arrives **September 20, 2027 at 00:00 UTC**. The destination is fixed. Before the start planes stay at their origins; after arrival they stay in Reykjavík. No travelers are preloaded.

Drag the map to pan, and scroll or pinch to zoom. The map controls also provide zoom and reset buttons; focus the map and use the arrow keys to pan with a keyboard.

## Local setup

Install Ruby 3.3 or newer (on Windows, use RubyInstaller with Devkit), Node.js 20.19+ or 22.12+, and SQLite development tools if your Ruby installation requires them.

In one terminal:

```sh
cd server
bundle install
ruby bin/rails db:prepare
ruby bin/rails server -p 3000
```

In another terminal, from the repository root:

```sh
npm install
npm run dev
```

Open the address printed by Vite (normally http://127.0.0.1:5173). Vite proxies `/api` requests to Rails on port 3000. Traveler records are persisted in the Rails SQLite database, and the page refreshes the list every 30 seconds.
On Windows PowerShell, use `npm.cmd` instead of `npm` if script execution is disabled.

## Tests and build

```sh
npm test
npm run build
cd server
ruby bin/rails test
```

## Sharing and deployment

This repository is not automatically deployed. To share it, deploy the built frontend and Rails API behind the same origin, forwarding `/api` to Rails. Set `SQLITE_DATABASE` to a path on persistent storage, run migrations, and configure the normal Rails production secrets. The development Vite proxy does not run in production.

Names and cities are public to anyone with access to the page. Registrations are anonymous and currently have no accounts, editing, moderation, or rate limiting; add appropriate abuse protection before exposing the app publicly. City searches send the search text (but not the traveler's name) to [Open-Meteo's geocoding API](https://open-meteo.com/en/docs/geocoding-api), which requires an internet connection and is subject to its terms.

Trip dates and the destination coordinates are defined in `src/trip.js`. The destination is intentionally not editable through registration.
