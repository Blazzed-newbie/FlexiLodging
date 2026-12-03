# PostgreSQL API migration inventory

This is the route-by-route completion checklist for the Vercel migration. The existing SQLite handlers on `main` remain untouched. PostgreSQL replacements on this branch have unit/contract tests, but Preview smoke tests and live PostgreSQL integration tests remain release gates.

## Implemented PostgreSQL route handlers and Vercel wiring (preview verification pending)

- [x] Password hashing extracted to `auth-password.js` without changing the existing scrypt format.
- [x] PostgreSQL auth repository: registration, login, session lookup, logout.
- [x] PostgreSQL auth repository: owner onboarding.
- [x] PostgreSQL admin bootstrap with protection against elevating an existing non-admin account.
- [x] PostgreSQL auth HTTP handlers authored in `routes/postgres-auth.js`.
- [x] Unit tests for repository transactions, password compatibility, owner onboarding, and admin bootstrap.
- [x] PostgreSQL session authorization helper for async route handlers.
- [x] PostgreSQL public destination listing, property search (text, amenity, price, guest capacity, map bounds, pagination, and date availability filters), and property detail handlers authored in `routes/postgres-public.js`.
- [x] PostgreSQL owner review listing and reply handlers authored in `routes/postgres-reviews.js`.
- [x] PostgreSQL public booking creation, guest cancellation, and completed-stay review handlers authored in `routes/postgres-public-bookings.js`.
- [x] Public booking transaction locks the selected room row with `FOR UPDATE` before checking nightly inventory.
- [x] Unit tests authored for public discovery, booking inventory locking, owner booking routes, owner review routes, and administrator routes.
- [x] PostgreSQL owner booking list/detail/status handlers, availability calendar, and availability block create/delete handlers authored in `routes/postgres-bookings.js`.
- [x] Owner booking confirmation and availability block creation lock the room inventory row before checking availability.
- [x] PostgreSQL administrator overview/profile/password, owner verification, user list/status, property list/detail/decision, booking list, reports, and audit logging authored in `routes/postgres-admin.js`.
- [x] PostgreSQL owner dashboard, estimated earnings, profile updates, and password changes authored in `routes/postgres-owner-core.js`.
- [x] PostgreSQL owner property list/detail/create/update/activation/submission/archive and room list/create/update/archive authored in `routes/postgres-owner-properties.js`.
- [x] Server-only Supabase Storage upload/delete/signed-URL helper and owner property/room image upload/delete/primary-image handlers authored; images use a private bucket and server-side service credentials.
- [x] Time-limited signed private Supabase Storage image URLs used by public listing/detail, owner property/room, and administrator listing/detail handlers.
- [x] Supabase Storage bucket `flexilodging-images` created and verified in the dedicated Supabase project (private bucket, 4 MiB object limit, JPEG/PNG/WebP allowlist; owner UI caps each upload at 3 MiB; one-hour signed URLs).
- [x] Foreign-key lookup indexes added via migration `0007_foreign_key_lookup_indexes.sql` after Supabase performance-advisor review.
- [x] PostgreSQL-backed Flexi AI search authored and wired to the existing Responses API tool loop in `routes/postgres-ai.js`.
- [x] Persistent PostgreSQL rate limiter authored and applied as migration `0005_persistent_rate_limits.sql`; RLS enabled and no client policies. Expired buckets are pruned periodically.
- [x] Vercel catch-all API Function and PostgreSQL dispatch layer authored in `api/[...path].js` and `database/vercel-runtime.js`.
- [x] Health endpoint performs a database connectivity check and returns no connection details.
- [x] PostgreSQL pool configured for small serverless instances and Supabase transaction pooler usage.

## PostgreSQL route coverage (Preview smoke tests pending)

### Public and traveller
- [x] `GET /api/public/destinations` (connected to Vercel dispatcher; preview smoke tests pending)
- [x] `GET /api/public/properties` including text filters, amenities, price, guest capacity, map bounds, pagination, and date availability (connected to Vercel dispatcher; preview smoke tests pending)
- [x] `GET /api/public/properties/:id` (connected to Vercel dispatcher; preview smoke tests pending)
- [x] `POST /api/public/bookings` (connected to Vercel dispatcher; preview smoke tests pending)
- [x] `POST /api/public/bookings/:reference/cancel` (connected to Vercel dispatcher; preview smoke tests pending)
- [x] `POST /api/public/bookings/:reference/review` (connected to Vercel dispatcher; preview smoke tests pending)

### Owner
- [x] Dashboard and earnings (connected to Vercel dispatcher; preview smoke tests pending)
- [x] Owner profile and password changes (connected to Vercel dispatcher; preview smoke tests pending)
- [x] Property list, create, update, activation, submission, archive (connected to Vercel dispatcher; preview smoke tests pending)
- [x] Property image upload, deletion, and primary-image selection via Supabase Storage (connected to Vercel dispatcher; preview smoke tests pending)
- [x] Room list, create, update, archive (connected to Vercel dispatcher; preview smoke tests pending)
- [x] Room image upload, deletion, and primary-image selection via Supabase Storage (connected to Vercel dispatcher; preview smoke tests pending)
- [x] Owner bookings, booking status transitions, availability calendar, and availability blocks (connected to Vercel dispatcher; preview smoke tests pending)
- [x] Review list and owner replies (connected to Vercel dispatcher; preview smoke tests pending)

### Admin
- [x] Overview and admin profile/password (connected to Vercel dispatcher; preview smoke tests pending)
- [x] Owner verification (connected to Vercel dispatcher; preview smoke tests pending)
- [x] User list and account suspension/reactivation (connected to Vercel dispatcher; preview smoke tests pending)
- [x] Property moderation and property detail (connected to Vercel dispatcher; preview smoke tests pending)
- [x] Booking list and reports (connected to Vercel dispatcher; preview smoke tests pending)
- [x] Activity/audit logging for owner verification, account status, and property decisions (connected to Vercel dispatcher; preview smoke tests pending)

### Platform services
- [x] Flexi AI route using PostgreSQL property search (authored; requires OPENAI_API_KEY and OPENAI_MODEL for live AI responses)
- [x] Persistent rate limiting suitable for serverless instances (authored and schema applied)
- [x] Supabase Storage private bucket and upload/read/delete flow with owner checks and time-limited signed image URLs (requires deployment secrets and end-to-end verification)
- [x] Vercel serverless API entrypoint and static frontend routing (authored; requires Preview smoke tests)
- [x] Health endpoint that checks database connectivity without exposing secrets
- [x] Production-safe database pool lifecycle and connection limits (serverless pool configured; requires live connection test)

## Current preview blocker

- GitHub Actions migration tests pass on the branch.
- GitHub Actions tests pass on the latest migration commit.
- An older Preview deployment exists at commit `b893779`, but it predates the latest private-storage and runtime hardening changes. Vercel has not produced a deployment for the latest commit; its GitHub status shows a build-rate-limit/upgrade prompt. No paid upgrade was attempted, and no production settings were changed.
- Supabase security and performance issue checks report no warning-level or critical issues. The informational “RLS enabled, no policy” findings are intentional: browser Data API policies are not being created; the app uses trusted server-side PostgreSQL access.

## Booking concurrency requirement

Booking creation, confirmation, and availability-block creation must run in PostgreSQL transactions that lock the relevant room inventory row before checking overlapping reservations and blocks. A normal read-then-write transaction without a row lock is not sufficient when two serverless requests arrive at the same time.

## Release gates

Do not change the Vercel production branch, merge to `main`, change Render, or cut traffic over until:

1. All routes above are implemented and contract-tested against the current SQLite behavior.
2. The complete PostgreSQL schema and seed migrations are applied to a dedicated Supabase project and verified.
3. A data import is planned, backed up, dry-run, and reconciled without losing password hashes or role assignments.
4. Image objects have been migrated and verified in Supabase Storage.
5. Integration tests cover concurrent bookings, owner permissions, admin permissions, sessions, and upload visibility.
6. A Vercel Preview deployment passes traveller, owner, and admin smoke tests.
7. The user explicitly approves production cutover.

The Render presentation deployment and `main` branch are intentionally outside this migration branch's scope.
