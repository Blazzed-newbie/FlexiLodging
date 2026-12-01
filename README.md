# FlexiLodging

FlexiLodging remains a vanilla HTML/CSS/JavaScript traveller prototype. The original 24 properties, local wishlist and estimated trip plans are still explicitly labelled demo content. This update adds an owner/admin API and workspace, a SQLite database, moderated local-owner listings, and real room booking requests without replacing the existing discovery page.

## Existing architecture

- `index.html`, `styles.css`, and `app.js` implement the traveller-facing UI, demo discovery data, database-backed owner map/list explorer, and Flexi AI chat.
- `server.js` serves both views and routes API calls to small route modules. SQLite and password/session primitives use Node 24 built-ins; the official OpenAI JavaScript SDK is used by the optional server-side Flexi AI endpoint.
- Traveller and owner access share one account and one HttpOnly session. A traveller can add owner access through the host onboarding flow without registering or signing in again.

## Run locally

Install Node.js 24 or newer. From this directory:

```powershell
npm.cmd start
```

Open `http://127.0.0.1:3000/`. Do not open `index.html` directly with `file://` when using database-backed features; browsers do not allow the page to call the local API in that mode. The original demo features still work when opened directly.

To enable Flexi AI, create a root `.env` from `.env.example` (for example, run `Copy-Item .env.example .env` in PowerShell), replace the key placeholder with your own OpenAI API key, and set a Responses API-compatible model:

```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4.1-mini
```

Node 24's built-in `process.loadEnvFile()` loads the project-root `.env` at server startup, before application routes are imported. No dotenv dependency is required. Values already present in the server process environment take precedence over `.env`, as defined by Node.js. Both `OPENAI_API_KEY` and `OPENAI_MODEL` are required; the API rejects empty or template-placeholder values before creating an OpenAI request. The actual `.env` is ignored by Git while `.env.example` remains a placeholder-only template. The key is read only by the Node.js server and is never sent to the browser. If configuration is missing, the rest of FlexiLodging works normally and Flexi AI shows a specific setup message.

To provision the first administrator, set both values before starting the server for the first time:

```powershell
$env:FLEXILODGING_ADMIN_EMAIL = "admin@example.com"
$env:FLEXILODGING_ADMIN_PASSWORD = "use-a-long-unique-password"
$env:FLEXILODGING_ADMIN_NAME = "Site Administrator"
npm.cmd start
```

The administrator account is created only if that email does not already exist. A user cannot register or promote themselves to administrator. Visit `/` and choose **Are you an admin?** to open the dedicated administrator login. Successful administrator authentication opens `/admin.html`; normal login remains the Traveller entry point. Remove the bootstrap password from the shell environment after use. In production, run behind HTTPS and set `NODE_ENV=production` so the session cookie is marked `Secure`.

Optional environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Bind address; keep loopback for local development. |
| `PORT` | `3000` | HTTP port. |
| `FLEXILODGING_DB_PATH` | `./data/flexilodging.sqlite` | SQLite file path. |
| `FLEXILODGING_UPLOAD_DIR` | `./uploads` | Owner-uploaded image storage. |
| `FLEXILODGING_ADMIN_EMAIL` | unset | One-time administrator bootstrap email. |
| `FLEXILODGING_ADMIN_PASSWORD` | unset | One-time bootstrap password (12+ characters). |
| `FLEXILODGING_ADMIN_NAME` | `FlexiLodging Administrator` | Display name for the bootstrapped admin. |

`data/` and `uploads/` are runtime data and are excluded from source control. Back them up separately if retaining owner submissions.

## Database and migration

SQLite is enabled with foreign keys, WAL mode, and a busy timeout. On startup, `database.js` checks `PRAGMA user_version` and transactionally applies numbered migrations. Version 1 creates the original schema; version 2 adds `user_roles (user_id, role)` and backfills one role from every existing `users.role` value; version 3 adds `users.account_status`, property approval audit fields (`approved_by`, `approved_at`, `rejected_by`, `rejected_at`, `rejection_reason`), and the `admin_activity` audit table; version 4 adds the coordinate search index used by the map bounds query. Existing published/rejected records receive migration-safe timestamps/reasons without being newly published. The legacy `users.role` column remains as a backward-compatible primary-role field, while authorization uses the normalized role table. The version is advanced only after each migration commits, so old databases are migrated without deleting users, profiles, listings, bookings, reviews, sessions, or ownership relationships.

No existing data migration was required: the 24 current stays are fictional demo records, not real accommodations or bookings. The owner database is separate so submitted listings cannot be confused with demo data.

## Main workflows

1. Visit `/`. The Login / Sign Up gate is the default experience; unauthenticated visitors cannot enter Traveller View.
2. After traveller/owner login or registration, the same session opens `/index.html` in Traveller View. Administrators use **Are you an admin?**, then valid provisioned credentials open `/admin.html` directly.
3. A signed-in traveller sees **Become a Host**. An existing owner sees **Switch to Owner View**. The confirmation popup remains required before entering Owner View.
4. **Yes, Continue** checks permissions on the backend. Existing owners open `/owner.html` without another login. Travellers complete onboarding, which adds owner access to the same account and opens `/owner.html` with verification pending.
5. Add a property, upload photos, and add at least one enabled room. **Switch to Traveller View** in the owner workspace returns to `/index.html` using the same session.
6. Submit the listing. It remains pending and hidden from Traveller discovery until an administrator approves it. Rejected listings retain their reason and can be edited/resubmitted by the owner.
7. Only an active, published listing with an active, verified owner appears under **Stays by verified local owners**. That section provides synchronized **Split**, **Map**, and **List** views. The map uses Leaflet/OpenStreetMap, with switchable OpenStreetMap, Esri World Imagery, and OpenTopoMap base styles. It shows price markers for valid stored coordinates, follows the shared destination/type/search/price/amenity state, and keeps listings without coordinates in the list without inventing a marker. The Biking layer uses CyclOSM/OpenStreetMap data when its fair-use tile service is reachable; Traffic and Transit remain disabled until a real provider/API configuration is supplied. Booking requests are persisted as `pending` and reserve inventory.
8. **Flexi AI** is available from the floating assistant button in Traveller View. It uses the OpenAI Responses API with one backend function, `search_public_properties`, to search only public-eligible SQLite listings. Results include actual nightly prices, amenities, images, and optional current date-specific room availability. AI does not make bookings, take payments, or receive owner contact details. Use **Apply filters** to transfer supported filters into the existing homepage search; guest/date inventory is checked again when a booking is requested.
9. The owner confirms/rejects/cancels requests, blocks inventory, manages profile and room data, replies to reviews, and views database-derived booking and estimated-value reports.

Room counts represent physical units. All rates/totals are stored in NPR and calculated server-side. A booking uses exclusive checkout dates (the checkout night is not occupied). Pending and confirmed bookings both reserve inventory; a transaction with an immediate SQLite write lock checks all overlapping nights before inserts, confirmations, and availability blocks. Property/room archive actions are soft deletes, preserving historical bookings.

Payment records are labelled simulated and unpaid. Earnings are estimated booking value only; actual collected money is always zero because no payment service is connected.

## API overview

All JSON errors have `{ "error": "…" }`. Owner/admin endpoints require an HttpOnly, SameSite=Strict session cookie plus a backend role-membership check. List endpoints accept `page` and `limit` (maximum 100). Passwords and session tokens are never stored in browser local storage.

| Role | Method and path | Purpose |
| --- | --- | --- |
| Public | `POST /api/auth/register-owner` | Create owner account and pending owner profile; role cannot be selected. |
| Public | `POST /api/auth/register-traveller` | Create a traveller account. |
| Public | `POST /api/auth/login`, `POST /api/auth/admin-login`, `POST /api/auth/logout`, `GET /api/auth/me` | Session authentication; admin login verifies the server-side administrator role before issuing a session. |
| Authenticated traveller | `POST /api/auth/become-owner` | Add owner access and create/activate the same user's pending owner profile; never creates a second account. Existing owners receive their current owner session. |
| Public | `GET /api/public/destinations` | Existing Nepal destination list for owner forms. |
| Public | `GET /api/public/properties`, `GET /api/public/properties/:id` | Approved, active live-owner listings only. The list endpoint accepts `destinationId`, `type`, `q`, `minPriceNpr`, `maxPriceNpr`, repeated `amenity`/comma-separated `amenities`, `guestCount`, paired `checkIn`/`checkOut` dates, and validated `minLat`, `maxLat`, `minLng`, `maxLng` bounds. Amenity matching includes property and enabled-room amenities. |
| Flexi AI | `POST /api/ai/chat` | Server-side OpenAI Responses conversation with the `search_public_properties` function. Request body: `{ "message": "...", "history": [{ "role": "user|assistant", "content": "..." }] }`. Returns `{ message, filters, properties, searches }`; property results are derived from current eligible SQLite records. Rate limited per signed-in user or guest IP. |
| Public/traveller | `POST /api/public/bookings` | Create a pending booking request; inventory and total are checked server-side. |
| Public | `POST /api/public/bookings/:reference/cancel` | Cancel a matching guest request before the stay starts. |
| Public | `POST /api/public/bookings/:reference/review` | Submit one review after a completed stay. |
| Owner | `GET /api/owner/dashboard`, `GET /api/owner/earnings` | Actual database statistics and reports. |
| Owner | `GET/POST /api/owner/properties`, `GET/PUT/DELETE /api/owner/properties/:id` | Owner-scoped property listing and CRUD (delete archives). |
| Owner | `POST /api/owner/properties/:id/submit`, `/activation`, `/images`, `/images/:imageId/primary` | Submit, pause/reactivate, upload/select cover photos. `DELETE .../images/:imageId` removes an image. |
| Owner | `GET/POST /api/owner/rooms`, `PUT/DELETE /api/owner/rooms/:id` | Room inventory/price CRUD (delete disables and archives). |
| Owner | `POST /api/owner/rooms/:id/images`, `POST .../images/:imageId/primary`, `DELETE .../images/:imageId` | Room photo management. |
| Owner | `GET /api/owner/bookings`, `GET /api/owner/bookings/:id`, `POST /api/owner/bookings/:id/status` | Paginated bookings and allowed status transitions. |
| Owner | `GET /api/owner/availability`, `POST /api/owner/availability-blocks`, `DELETE /api/owner/availability-blocks/:id` | Monthly room calendar and manual inventory blocks. |
| Owner | `GET /api/owner/reviews`, `POST /api/owner/reviews/:id/reply` | Reviews belonging to owned properties and owner responses. |
| Owner | `GET/POST /api/owner/profile`, `POST /api/owner/password` | Owner profile and password settings. |
| Admin | `GET /api/admin/overview`, `GET /api/admin/profile`, `POST /api/admin/profile`, `POST /api/admin/password` | Dashboard statistics, activity, administrator profile, and password security. |
| Admin | `GET /api/admin/properties`, `GET /api/admin/properties/:id` | Pending/approved/rejected property queues and full property inspection details. |
| Admin | `POST /api/admin/properties/:id/decision` | Approve, reject with a reason, or suspend a listing; records actor and timestamps. |
| Admin | `GET /api/admin/owners`, `POST /api/admin/owners/:id/verification` | Separate owner verification review. |
| Admin | `GET /api/admin/users`, `POST /api/admin/users/:id/status` | Search/filter users and suspend/reactivate accounts without deleting history. |
| Admin | `GET /api/admin/bookings`, `GET /api/admin/reports` | Platform-wide booking records and database-backed analytics. |

## Validation

Run all workflow tests (they use isolated temporary databases and mocked OpenAI Responses; no live model calls or API charges):

```powershell
npm.cmd test
```

The suite covers owner/traveller/admin roles, same-account traveller-to-owner onboarding, secure admin login, admin authorization, pending/approved/rejected listing flows, rejection resubmission, approval audit fields, image upload, server pricing, overlapping inventory, manual blocks, owner isolation, reviews/replies, earnings, reports, historical records, geographical/price/amenity public search, and Flexi AI function calling, filtering, date availability, conversation context, API failures, and rate limits. The UI can then be exercised at desktop/mobile widths through `/` → `/index.html` → Flexi AI and the map's Split/Map/List controls → `/owner.html` or `/admin.html`.

## Known limitations

- Images are stored on local disk; a deployed multi-instance site should use durable object storage and a CDN.
- The Traveller map loads pinned Leaflet browser assets from unpkg and OpenStreetMap tiles at runtime; production deployments should self-host these assets/tiles or provide an approved tile service with appropriate usage limits.
- The map covers published database-backed owner listings. The original 24 Traveller cards remain illustrative demo data. Listings with null or invalid coordinates remain discoverable in List view but cannot be placed on a map.
- Satellite, terrain, and cycling layers depend on their third-party tile services and attribution/usage policies. Traffic and Transit are intentionally not simulated; they require a configured provider and API integration.
- Flexi AI requires a valid `OPENAI_API_KEY` and an available model name in `OPENAI_MODEL`; AI provider calls are not made by the automated test suite. Conversation text is held in the current browser page only, and the backend keeps no permanent AI chat transcript.
- There are no email/SMS notifications, payment gateway, payout flow, or external identity verification.
- Traveller bookings are supported as account-backed travellers or guest contact requests; the profile menu exposes logout and Owner View for authenticated users, while a full traveller account-management dashboard has not been added.
- Owner verification is an administrator-entered status, not an external KYC check.
- The first administrator must be provisioned through `FLEXILODGING_ADMIN_EMAIL` and `FLEXILODGING_ADMIN_PASSWORD`; there is no public administrator registration.
- Destination/property demo content and photos remain as previously documented in `SOURCES.md`; only owner-submitted listings are database records.
