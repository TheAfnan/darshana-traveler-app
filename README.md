# Darshana | Explore India

A rebuilt Smart India Hackathon travel project based on TheAfnan/darshana-traveler-app at a5c5ec7. The original ZIP and GitHub checkout matched. This edition includes a self-contained reservation demo.

## Run the downloaded ZIP

Extract the entire archive. Use Node.js 24 and open a terminal in the Darshana directory. Run `npm start` and visit [Darshana](http://localhost:3000/). The release ZIP includes the built site. The demo server runs with Node's built-in HTTP and SQLite modules. Opening the HTML file directly skips the reservation service.

## Development

From a source checkout, run these commands with Node 24.

```sh
npm ci
npm run dev
```

Use http://localhost:5173/. To check and serve a new build, run

```sh
npm test
npm run typecheck
npm run build
npm start
```

Set PORT to change the default 3000. Set DARSHANA_DATA to a persistent, private, writable directory outside the project to change the default ../.darshana. The SQLite file must stay outside dist and public. The dev server and Vite preview also mount the same reservation API. The default build requires this Node API. The original Vercel functions are separate from this local server.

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
- The Node service implements /reservations only. The original profile, guide, administrative, AI, translation, scanner, map, payment and notification integrations depend on their respective services, permissions or a separate backend. They were not verified with live providers. Keep VITE_BACKEND_URL unset for the bundled demo. Configuring a compatible legacy backend restores its account booking, trip and festival routes. Language coverage varies by screen.
- For live sales, contract authorized flight, rail, bus, lodging and local operators. Implement supplier quotes, expiring holds, order reconciliation, idempotent payments, verified webhooks and refunds. Use authenticated ownership, TLS, abuse controls, data retention limits and a managed transactional database. Test supplier failure after payment before accepting money. Setting a Razorpay key alone cannot enable live ticketing.
- For the next SIH pilot, pick one region and partner with local hosts. Record permit rules, seasonal closures, accessible routes, community consent, capacity limits and last verified dates. Measure the share of spend reaching local operators. Verify media rights, cultural descriptions, festival dates and emergency information before publishing.
