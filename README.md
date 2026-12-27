# Darshana | Explore India

Darshana is a Smart India Hackathon travel project for discovering lesser-known destinations across India, planning trips and trying sample bookings.

[Explore India](https://darshana-traveler-app.vercel.app/#/explore) · [Try a demo booking](https://darshana-traveler-app.vercel.app/#/book) · [Example search response](https://darshana-traveler-app.vercel.app/api/discover?q=kerala&month=1&sort=price)

## Architecture

| Component | Responsibility | Entry point |
| --- | --- | --- |
| React and TypeScript | Search controls, place cards, itineraries, checkout and saved trips | [src/discover](src/discover) |
| Go | Read-only destination search, seasonal matching, ranking and recommendations | [discovery](discovery), [Vercel function](api/discover.go), [local server](cmd/discovery/main.go) |
| Node.js and SQLite | Local demo prices, inventory, reservations and cancellation transactions | [server/reservations.mjs](server/reservations.mjs), [schema](server/schema.sql) |
| Python and SQL | Read-only summaries of local reservations by category and travel dates | [report](scripts/booking_report.py), [query](server/booking_summary.sql) |

React and Go share [one catalogue](discovery/catalog.json). Go indexes it at startup and returns matching IDs, indicative daily prices in INR and optional recommendation reasons. The UI joins those results to the catalogue. Rebuild the site and restart Go together after changing the catalogue. Search never needs booking data.

## Run locally

Use Node.js 24 and Go 1.23 or newer. Python 3.10+ with SQLite JSON functions is needed only for reporting and the full test suite. The Go and Python code uses the standard libraries.

From a source checkout, install frontend dependencies with `npm ci`. Then use two terminals in the project root.

```sh
# Terminal 1
npm run discovery
```

```sh
# Terminal 2
npm run dev
```

Visit [the development site](http://localhost:5173/#/explore). For a production build, use `npm run build` followed by `npm start` in the second terminal and visit [the built site](http://localhost:3000/). A release ZIP containing `dist` can skip installation and building. GitHub source archives require both steps.

Vite and the local Node server forward only the discovery query to Go. On Vercel the browser reaches the Go function directly at the same path. If Go is unavailable, the UI shows a notice and uses basic local filters. Related places and relevance ranking require Go.

| Environment variable | Default | Purpose |
| --- | --- | --- |
| `DISCOVERY_ADDR` | `127.0.0.1:7070` | Go listening address |
| `DISCOVERY_URL` | `http://127.0.0.1:7070` | Go origin for Node and Vite |
| `PORT` | `3000` | Local built site |
| `DARSHANA_DATA` | `../.darshana` | Private writable directory for local SQLite data, outside the project |

## Search API

```sh
curl 'http://127.0.0.1:7070/api/discover?interest=Heritage&month=1&budget=2000&sort=price'
curl 'http://127.0.0.1:7070/api/discover?similar=orchha'
```

`GET /api/discover` accepts these optional parameters once each.

- `q` searches up to 120 characters. Each word must match the title, state, category, activities, ID or description.
- `interest` matches a catalogue label such as `Nature` or `Heritage`.
- `month` uses 1 to 12. Seasonal windows include both endpoints and may span New Year.
- `budget` sets a daily ceiling in whole rupees from 1 to 1,000,000.
- `sort` accepts `relevance` (default) or `price` (ascending).
- `similar` takes a destination ID and returns up to four alternatives, scoring shared interests, state, overlapping seasons and comparable cost.

A successful response contains an `items` array and its `total`. Malformed filters return HTTP 400. Other methods return HTTP 405.

## Checks and local reporting

```sh
npm run test:stack
npm run typecheck
npm run build
```

Start the Node server once to initialise the SQLite database. Run the report from the project root. Both date bounds are inclusive and refer to trip start dates.

```sh
npm run --silent report > bookings.csv
npm run --silent report -- --start 2027-01-01 --end 2027-12-31 --format json
```

Use `--db /path/to/reservations.sqlite` to select a different local database. Output contains category totals, cancellations, active travellers and the estimated INR value of active reservations. It excludes traveller names, browser identifiers and payment data. The report has no access to hosted browser bookings.

## Hosted booking demo

Vercel builds with `VITE_BOOKING_MODE=browser`. The hosted demo uses IndexedDB in the current browser for both availability and bookings. Closing and reopening the tab preserves reservations. Clearing site data removes them. Supply a sample name only. This version shares pricing and validation rules with the Node demo and has no cross-device or cross-user inventory. It never falls back to browser storage after a server error.

## Development phases

1. **Discovery and navigation**. The home page, responsive menu, destination cards and search at /#/explore use the existing destination catalogue plus eleven curated guides. The Spiti panorama is an AI illustration. See public/credits.txt for featured photos. Older entries use supplied media or illustrated placeholders where the original links were unusable.
2. **Personal travel planning**. Open a place, save it, choose one to three days, save the itinerary and continue to a stay or experience. Places, plans and festival reminders are stored per browser. The eleven featured guides have specific activities. The rest use the catalogue's activity tags. Costs are indicative. The original cultural planner, map, guide directory, assistant, sustainability, safety and other tools are accessible from the navigation. Festival alerts export calendar files for dates the traveller chooses. Import them into a calendar to receive reminders.
3. **Reservations**. Visit /#/book. Compare one-way transport across a sample city list, stays, local cabs and experiences. Tour packages open in Travel Hub and share the same database. Try a sample name only. In the Node demo, the server calculates prices, checks capacity in a transaction and releases it on cancellation. Hotels reserve rooms across each night, with two guests per room. Each demo departure or nightly option starts with twelve units. Package availability is per departure. /#/reservations shows the current browser's history and supports printing and cancellation. In the Node demo, a one-year HTTP-only cookie identifies the browser. People sharing a browser share this history, including after account logout. Clearing the cookie removes access. There is no charge, supplier confirmation, email or ticket.
4. **Verification and safety**. The automated Node test uses a temporary database and checks all categories, price tampering, overbooking, validation, browser isolation and cancellation. Safety controls now cancel the countdown, report missing GPS, and share a position snapshot through device controls. SOS can open a real 112 dialler. Never test with an actual emergency call. The app does not dispatch responders.

## Demo walkthrough

Search for Orchha, tap the heart, choose two days in Plan a trip, then save. Reopen the plan, find stays, choose check-in and check-out dates and set three travellers. Confirm a demo stay, refresh My reservations and cancel it. Try a tour with add-ons in Travel Hub. From More, open Festival alerts and download a calendar reminder.

## Before a public launch

- Rotate the embedded provider credentials from the old repository and review their use. Removing fallback values does not revoke exposed keys. Keep privileged credentials on the server. VITE_ variables are public in a browser bundle. Configure your own Firebase project, allowed domains, authentication methods, Firestore rules and server-enforced roles before accepting account or guide data. Review any retained example identities, reviews and certification claims.
- The local Node service handles `/reservations` and forwards `/api/discover` to Go. The original profile, guide, administrative, AI, translation, scanner, map, payment and notification integrations depend on their respective services, permissions or a separate backend. They were not verified with live providers. Keep VITE_BACKEND_URL unset for the bundled demo. Configuring a compatible legacy backend restores its account booking, trip and festival routes. Language coverage varies by screen.
- For live sales, contract authorized flight, rail, bus, lodging and local operators. Implement supplier quotes, expiring holds, order reconciliation, idempotent payments, verified webhooks and refunds. Use authenticated ownership, TLS, abuse controls, data retention limits and a managed transactional database. Test supplier failure after payment before accepting money. Setting a Razorpay key alone cannot enable live ticketing.
- For the next SIH pilot, pick one region and partner with local hosts. Record permit rules, seasonal closures, accessible routes, community consent, capacity limits and last verified dates. Measure the share of spend reaching local operators. Verify media rights, cultural descriptions, festival dates and emergency information before publishing.
