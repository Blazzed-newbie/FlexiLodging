# FlexiLodging

FlexiLodging is a college project: a website for finding and booking places to stay in Nepal. It lists real hotels and stays from local hosts on a map, has a guide page for each destination, and gives owners and administrators their own workspace. It uses plain HTML, CSS and JavaScript with a Node.js server and a SQLite database.

## Existing architecture

- `destination.html`, `destination.css`, and `destination.js` are the destination page that each homepage destination card opens in a new tab: popular places, known experiences, what to do, then stays. Its guide content and photo credits are in `destination-guides.js`.
- `site-data.js` holds the destinations, currencies and translations shared by the homepage and the destination page.
- `index.html`, `styles.css`, and `app.js` implement the traveller-facing UI, the map/list of stays, and Flexi AI chat.
- `hotels.js` holds the real hotels. They are added to the database once, the first time the server starts, under an in-house account that nobody can sign in to. `hotel-photos/` holds their photos, and `SOURCES.md` says where everything came from.
- `server.js` serves both views and routes API calls to small route modules. SQLite and password/session primitives use Node 24 built-ins; the optional server-side Flexi AI endpoint uses Google Gemini (`gemini.js`) or the official OpenAI JavaScript SDK.
- Traveller and owner access share one account and one HttpOnly session. A traveller can add owner access through the host onboarding flow without registering or signing in again.

## Run locally

Install Node.js 24 or newer. From this directory:

```powershell
npm.cmd start
```

Open `http://127.0.0.1:3000/`. Do not open `index.html` directly with `file://` when using database-backed features; browsers do not allow the page to call the local API in that mode.

To enable Flexi AI, get a free key at [Google AI Studio](https://aistudio.google.com/apikey), put it in the project-root `.env` (copy `.env.example` if there is none), and restart the server:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

The model is `gemini-3.5-flash-lite` unless `GEMINI_MODEL` names another. On Google's free tier, usage is limited and Google may use the chats to improve its products. To use OpenAI instead, which is paid, leave `GEMINI_API_KEY` empty and set `OPENAI_API_KEY` and `OPENAI_MODEL`.

Node 24's built-in `process.loadEnvFile()` loads the project-root `.env` at server startup, before application routes are imported. No dotenv dependency is required. Values already present in the server process environment take precedence over `.env`, as defined by Node.js. Empty or template-placeholder keys count as not set. The actual `.env` is ignored by Git while `.env.example` remains a placeholder-only template. The key is read only by the Node.js server and is never sent to the browser. If configuration is missing, the rest of FlexiLodging works normally and Flexi AI shows a specific setup message.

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
| `FLEXILODGING_CLIENT_IP_HEADER` | unset | Hosting only: header in which the proxy puts the visitor's IP, used for sign-in and AI rate limits. Set it only if the proxy always overwrites that header. |
| `FLEXILODGING_HOTELS` | `on` locally, `off` when `NODE_ENV=production` | Adds the real hotels in `hotels.js`. `render.yaml` turns it on. |
| `FLEXILODGING_ADMIN_EMAIL` | unset | One-time administrator bootstrap email. |
| `FLEXILODGING_ADMIN_PASSWORD` | unset | One-time bootstrap password (12+ characters). |
| `FLEXILODGING_ADMIN_NAME` | `FlexiLodging Administrator` | Display name for the bootstrapped admin. |

`data/` and `uploads/` are runtime data and are excluded from source control. Back them up separately if retaining owner submissions.

## Deploy

The app needs one always-on server and a disk that survives restarts, because accounts, bookings and photos are files (SQLite plus an upload folder). Vercel and other serverless or static hosts do not keep those files, so do not deploy it there.

### Railway (free)

`hosting.js` sets everything except the secrets when the site runs on [Railway](https://docs.railway.com/pricing/free-plan).

1. Push this folder to a **private** GitHub repository. Check first that `git status` does not list `.env`, `data/`, `uploads/`, `hotel-photos/` or `payment-qr.svg`.
2. In Railway, create a project from that repository. Add a volume to the service with the mount path `/data`; the site refuses to start without one, because accounts and bookings would be lost.
3. Add `FLEXILODGING_ADMIN_EMAIL`, `FLEXILODGING_ADMIN_PASSWORD` (12 or more characters) and `GEMINI_API_KEY` under **Variables**, deploy, and generate a domain under **Settings > Networking**.
4. Sign in through **Are you an admin?**, then delete the two administrator variables.

### Render (paid)

`render.yaml` sets this up on [Render](https://render.com/docs/blueprint-spec) with a paid instance and a 1 GB disk:

1. Push this folder to a **private** GitHub repository. Check first that `git status` does not list `.env`, `data/`, `uploads/`, `hotel-photos/` or `payment-qr.svg`.
2. In Render choose **New > Blueprint**, pick the repository, and enter the administrator email, a password of 12 or more characters, and a Gemini key.
3. Open the site, use **Are you an admin?** to sign in, then delete `FLEXILODGING_ADMIN_EMAIL` and `FLEXILODGING_ADMIN_PASSWORD` from the service's environment. If you later change the administrator's email while they are still set, the next restart creates a second administrator.

With `NODE_ENV=production` the site never takes QR payments and never shows the hotels' own photos. Payment emails go out only for QR payments, so no email settings are needed there.

The site starts with an empty database; your local users and listings are not copied. Render snapshots the disk daily and keeps snapshots for seven days; keep your own copies as well. Run only one instance.

## Database and migration

SQLite is enabled with foreign keys, WAL mode, and a busy timeout. On startup, `database.js` checks `PRAGMA user_version` and transactionally applies numbered migrations. Version 1 creates the original schema; version 2 adds `user_roles (user_id, role)` and backfills one role from every existing `users.role` value; version 3 adds `users.account_status`, property approval audit fields (`approved_by`, `approved_at`, `rejected_by`, `rejected_at`, `rejection_reason`), and the `admin_activity` audit table; version 4 adds the coordinate search index used by the map bounds query; version 5 adds the pay-at-property method and idempotency key to bookings and permits the pending payment status; version 6 adds staged listing changes (`pending_changes`, `changes_status`, `changes_note`) and a `review_status` for rooms and photos; version 7 adds `qr_payments` and `notifications`. Existing published/rejected records receive migration-safe timestamps/reasons without being newly published. The legacy `users.role` column remains as a backward-compatible primary-role field, while authorization uses the normalized role table. The version is advanced only after each migration commits, so old databases are migrated without deleting users, profiles, listings, bookings, reviews, sessions, or ownership relationships.

## Main workflows

1. Visit `/`. The Login / Sign Up gate is the default experience; unauthenticated visitors cannot enter Traveller View.
2. After traveller/owner login or registration, the same session opens `/index.html` in Traveller View. Administrators use **Are you an admin?**, then valid provisioned credentials open `/admin.html` directly.
3. A signed-in traveller sees **Become a Host**. An existing owner sees **Switch to Owner View**. The confirmation popup remains required before entering Owner View.
4. **Yes, Continue** checks permissions on the backend. Existing owners open `/owner.html` without another login. Travellers complete onboarding, which adds owner access to the same account and opens `/owner.html` with verification pending.
5. Add a property, upload photos, and add at least one enabled room. **Switch to Traveller View** in the owner workspace returns to `/index.html` using the same session.
6. Submit the listing. It remains pending and hidden from Traveller discovery until an administrator approves it. Rejected listings retain their reason and can be edited/resubmitted by the owner. After approval, changes to listing details, room details, prices and photos are staged: travellers keep seeing (and paying) the approved version until an administrator accepts the change. Check-in/out times, unit counts and enabling/disabling a room apply immediately. A suspended listing is locked for its owner until an administrator lifts the suspension.
7. Only an active, published listing with an active, verified owner appears under **Stays across Nepal**, together with the real hotels from `hotels.js`. That section provides synchronized **Split**, **Map**, and **List** views. The map uses Leaflet/OpenStreetMap, with switchable OpenStreetMap, Esri World Imagery, and OpenTopoMap base styles. It shows price markers for valid stored coordinates, follows the shared destination/type/search/price/amenity state, and keeps listings without coordinates in the list without inventing a marker. The Biking layer uses CyclOSM/OpenStreetMap data when its fair-use tile service is reachable; Traffic and Transit remain disabled until a real provider/API configuration is supplied. Customers choose room, dates, and guests, then continue to `/payment.html`; the server quotes current availability and rechecks it in a write transaction when **Confirm Booking** is clicked. The booking is stored against the traveller account as `confirmed`, with `payment_status = 'pending'` and `payment_method = 'pay_at_property'`, and appears under **My Trips**. With [QR payments](#qr-payments) on, it is stored as `pending` until the payment is marked as received.
8. **Flexi AI** is available from the floating assistant button in Traveller View. It uses Google Gemini or OpenAI with one backend function, `search_public_properties`, to search only public-eligible SQLite listings. Results include actual nightly prices, amenities, images, and optional current date-specific room availability. AI does not make bookings, take payments, or receive owner contact details. Use **Apply filters** to transfer supported filters into the existing homepage search; guest/date inventory is checked again when a booking is requested.
9. Owners manage confirmed customer bookings, legacy requests, availability, profiles and room data, review/reply to reviews, and view database-derived booking and estimated-value reports.

Room counts represent physical units. All rates/totals are stored in NPR and calculated server-side. A booking uses exclusive checkout dates (the checkout night is not occupied). Pending and confirmed bookings both reserve inventory; a transaction with an immediate SQLite write lock checks all overlapping nights before inserts, confirmations, and availability blocks. Property/room archive actions are soft deletes, preserving historical bookings. A room with pending or confirmed bookings cannot be archived. Stay dates use the current date in Nepal, last at most 90 nights, and start at most two years ahead. The homepage search and Flexi AI share one availability rule: a stay matches when a single room type has enough free units for all guests on every night.

Without QR payments, new customer reservations use payment status `pending` and method `pay_at_property`. The legacy public guest-request endpoint retains its existing status values. Earnings are estimated booking value only; QR payments go to the project owner and are listed under Booking management.

## QR payments

Set `FLEXILODGING_UPI_ID` and `FLEXILODGING_UPI_NAME` in `.env` and keep `payment-qr.svg` in the project folder (both stay out of Git). Every traveller checkout then uses the QR instead of pay at property:

1. **Save booking and pay** stores the booking as `pending`, holds the room, and shows the QR with the amount in Indian rupees (`FLEXILODGING_NPR_PER_INR`, default 1.6).
2. The customer pays in their UPI app and enters the transaction reference. The booking shows **Checking payment** in My Trips.
3. A personal QR sends nothing back to a website, so an administrator looks for that reference in the payment app, then opens **Booking management** and chooses **Received** (with the amount that arrived) or **Not found**.
4. **Received** confirms the booking, adds a notification on the site and emails the customer. **Not found** notifies the customer on the site, who can send a new reference.

Emails need `SMTP_USER` and `SMTP_PASSWORD` in `.env`. For Gmail, `SMTP_PASSWORD` is an [app password](https://myaccount.google.com/apppasswords), not the normal password. Without them everything else works, and **Send email again** in Booking management sends the email later. Restart the site after changing `.env`. To change the QR, replace both the file and the UPI ID, and scan it once to check.

Payments go to the project owner, not to the hotels, and the checkout says so. Refunds are made by hand in the payment app.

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
| Flexi AI | `POST /api/ai/chat` | Server-side Gemini or OpenAI conversation with the `search_public_properties` function. Request body: `{ "message": "...", "history": [{ "role": "user|assistant", "content": "..." }] }`. Returns `{ message, filters, properties, searches }`; property results are derived from current eligible SQLite records. Rate limited per signed-in user or guest IP. |
| Public/traveller | `POST /api/public/bookings` | Create a pending booking request; inventory and total are checked server-side. |
| Traveller | `POST /api/traveller/booking-quote` | Recheck current room capacity and return a server-calculated NPR quote before checkout. |
| Traveller | `POST /api/traveller/bookings` | Create an authenticated, confirmed pay-at-property booking with a unique reference and idempotency protection. Availability and price are checked again inside the booking transaction. |
| Traveller | `GET /api/traveller/bookings`, `GET /api/traveller/bookings/:reference` | List the signed-in customer's actual bookings or retrieve one booking with an ownership check. |
| Traveller | `POST /api/traveller/bookings/:reference/payment-reference` | Send the UPI transaction reference (`reference`) for a QR payment. |
| Traveller | `GET /api/traveller/notifications`, `POST /api/traveller/notifications/read` | Payment notifications, and marking them as read. |
| Traveller | `GET /api/traveller/bookings/:reference/confirmation` | Retrieve the signed-in customer's booking confirmation. |
| Public | `POST /api/public/bookings/:reference/cancel` | Cancel a booking before the stay starts, as the signed-in traveller who made it or with the matching `guestEmail`. |
| Public | `POST /api/public/bookings/:reference/review` | Submit one review after a completed stay, with the same access rule as cancellation. |
| Owner | `GET /api/owner/dashboard`, `GET /api/owner/earnings` | Actual database statistics and reports. |
| Owner | `GET/POST /api/owner/properties`, `GET/PUT/DELETE /api/owner/properties/:id` | Owner-scoped property listing and CRUD (delete archives). |
| Owner | `POST /api/owner/properties/:id/submit`, `/activation`, `/images`, `/images/:imageId/primary` | Submit, pause/reactivate, upload/select cover photos. `DELETE .../images/:imageId` removes an image. |
| Owner | `GET/POST /api/owner/rooms`, `PUT/DELETE /api/owner/rooms/:id` | Room inventory/price CRUD (delete disables and archives; refused while the room has active bookings). |
| Owner | `POST /api/owner/rooms/:id/images`, `POST .../images/:imageId/primary`, `DELETE .../images/:imageId` | Room photo management. |
| Owner | `GET /api/owner/bookings`, `GET /api/owner/bookings/:id`, `POST /api/owner/bookings/:id/status` | Paginated bookings and allowed status transitions. |
| Owner | `GET /api/owner/availability`, `POST /api/owner/availability-blocks`, `DELETE /api/owner/availability-blocks/:id` | Monthly room calendar and manual inventory blocks. |
| Owner | `GET /api/owner/reviews`, `POST /api/owner/reviews/:id/reply` | Reviews belonging to owned properties and owner responses. |
| Owner | `GET/POST /api/owner/profile`, `POST /api/owner/password` | Owner profile and password settings. |
| Admin | `GET /api/admin/overview`, `GET /api/admin/profile`, `POST /api/admin/profile`, `POST /api/admin/password` | Dashboard statistics, activity, administrator profile, and password security. |
| Admin | `GET /api/admin/properties`, `GET /api/admin/properties/:id` | Property queues (`status=review_queue` lists new submissions and staged changes) and full property inspection details. |
| Admin | `POST /api/admin/properties/:id/decision` | `approve`, `reject`, `suspend`, `reinstate` (lift a suspension), `approve_changes` or `reject_changes`. All except the approvals need a `note`. Optional `expectedUpdatedAt` refuses a decision on a listing that changed since it was opened. Every decision is kept in `admin_activity`. |
| Admin | `GET /api/admin/owners`, `POST /api/admin/owners/:id/verification` | Separate owner verification review. |
| Admin | `GET /api/admin/users`, `POST /api/admin/users/:id/status` | Search/filter users and suspend/reactivate accounts without deleting history. |
| Admin | `GET /api/admin/payments-to-check` | Number of references waiting to be checked. |
| Admin | `POST /api/admin/bookings/:reference/payment`, `/payment/email` | Mark a QR payment `received` (`receivedInr`) or `not_received` (`note`), and send the receipt email again. |
| Admin | `GET /api/admin/bookings`, `GET /api/admin/reports` | Platform-wide booking records and database-backed analytics. |

## Validation

Run all workflow tests (they use isolated temporary databases and mocked AI responses; no live model calls or API charges):

```powershell
npm.cmd test
```

The suite covers owner/traveller/admin roles, same-account traveller-to-owner onboarding, secure admin login, admin authorization, pending/approved/rejected listing flows, rejection resubmission, approval audit fields, image upload, server pricing, overlapping inventory, manual blocks, owner isolation, reviews/replies, earnings, reports, historical records, geographical/price/amenity public search, authenticated checkout, confirmed bookings, payment-pending status, idempotency, My Trips ownership, booking details/confirmation, and Flexi AI function calling, filtering, date availability, conversation context, API failures, and rate limits. The UI can then be exercised at desktop/mobile widths through `/` → `/index.html` → live host listings → `/payment.html` → **My Trips**, plus the owner map's Split/Map/List controls → `/owner.html` or `/admin.html`.

## Known limitations

- Images are stored on local disk; a deployed multi-instance site should use durable object storage and a CDN.
- The Traveller map loads pinned Leaflet browser assets from unpkg and OpenStreetMap tiles at runtime; production deployments should self-host these assets/tiles or provide an approved tile service with appropriate usage limits.
- Real hotels use one project price for each type of stay, and a booking is not sent to the hotel. Listings with null or invalid coordinates remain discoverable in List view but cannot be placed on a map.
- Satellite, terrain, and cycling layers depend on their third-party tile services and attribution/usage policies. Traffic and Transit are intentionally not simulated; they require a configured provider and API integration.
- Flexi AI requires a valid `GEMINI_API_KEY`, or `OPENAI_API_KEY` with `OPENAI_MODEL`; AI provider calls are not made by the automated test suite. Conversation text is held in the current browser page only, and the backend keeps no permanent AI chat transcript.
- QR payments are checked by hand; there is no payment gateway, automatic payment detection, SMS, payout flow, or external identity verification.
- Traveller bookings are supported as account-backed travellers or guest contact requests; the profile menu exposes logout and Owner View for authenticated users, while a full traveller account-management dashboard has not been added.
- Owner verification is an administrator-entered status, not an external KYC check.
- The first administrator must be provisioned through `FLEXILODGING_ADMIN_EMAIL` and `FLEXILODGING_ADMIN_PASSWORD`; there is no public administrator registration.
