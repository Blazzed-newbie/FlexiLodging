# Vercel + Supabase migration plan

## Safety boundary

- This work is isolated to the `vercel-migration-dec-2026` branch.
- Do not merge this branch into `main` during the presentation preparation period.
- The Render service continues to deploy from `main`; do not change its settings, environment variables, storage, or deploy hooks as part of this work.
- Do not delete or overwrite any existing SQLite database or uploaded image files.
- A Vercel deployment is a test environment only until the owner explicitly approves a production cutover.

## Current application architecture (verified from repository)

- Static frontend: `index.html`, `styles.css`, `app.js`, `owner.html`, `owner.css`, `owner.js`, and `admin.html` routing.
- Backend: traditional Node HTTP server in `server.js`, with route handlers in `routes/`.
- Database: synchronous Node `node:sqlite` API in `database.js`; route modules use `db.prepare(...).get/all/run` and synchronous transactions.
- Authentication: custom scrypt password hashes and database-backed HttpOnly sessions in `auth.js` and `api-utils.js`.
- Images: local filesystem uploads served from `/uploads/`.
- AI: optional OpenAI Responses API route in `routes/ai.js`.

## Why a thin Vercel wrapper is not sufficient

Vercel Functions can run Node.js request handlers, but this application currently relies on a long-running server bootstrap, a local SQLite file, local upload directories, and synchronous database calls. Serverless instances are not a durable shared database or filesystem. Simply adding an API entrypoint around the current server would risk split/ephemeral data and broken uploads, so it must not be treated as a complete migration.

## Target architecture

- Vercel: static frontend and a Node.js catch-all Function at `api/[...path].js` for API routes.
- PostgreSQL access from serverless Functions uses the Supabase shared transaction pooler (port 6543), with a one-connection per-instance pool. Use the connection URI copied from the Supabase Connect dialog; do not construct the pooler hostname or username manually.
- Supabase PostgreSQL: durable relational data for users, roles, sessions, owner profiles, properties, rooms, inventory, bookings, reviews, payment records, and audit events.
- Supabase Storage: durable property and room image objects in a private listing-image bucket; uploads, deletes, and signed-URL generation are performed only by the trusted server.
- Preserve the existing custom scrypt password-hash format and verify it against PostgreSQL records; do not require plaintext passwords or force password resets solely for the database migration.
- Preserve HttpOnly session-cookie behavior and persist only hashed session tokens.
- Keep OpenAI configuration server-side; Flexi AI remains optional when no provider key is configured.

## Migration phases and acceptance checks

1. **Inventory and design**
   - Map every SQLite query, transaction, migration, file-upload path, and API route.
   - Define PostgreSQL schema, indexes, constraints, and transactional inventory operations.
   - Define a safe export/import process for users, password hashes, sessions, and business data. Do not assume Render's ephemeral SQLite file is recoverable; investigate backups and available local copies first.
2. **Database layer**
   - Implement an asynchronous PostgreSQL data layer and migrate route handlers deliberately; do not emulate synchronous SQLite semantics over a network database.
   - Add schema migrations and tests for foreign keys, unique constraints, role membership, persistent rate limiting, and inventory concurrency.
3. **Storage**
   - Replace local uploads with private Supabase Storage objects. Writes/deletes and signed-URL generation use a server-only credential after public eligibility or owner/admin authorization checks.
   - The `flexilodging-images` bucket is created by migration `0004_create_listing_image_bucket.sql` and made private by `0006_make_listing_images_private.sql`, with a 4 MiB per-object limit and JPEG/PNG/WebP allowlist. The owner UI sends one photo per request and caps each photo at 3 MiB so base64 JSON stays below typical Vercel Function request-body limits.
   - API handlers generate one-hour signed URLs only after checking public listing eligibility or authenticated owner/admin access. The bucket itself is not publicly readable.
- Migration `0005_persistent_rate_limits.sql` creates a server-only rate-limit table with RLS enabled and no client policies. Sign-in attempts and Flexi AI calls use atomic PostgreSQL counters shared across serverless instances.
- The Vercel runtime reads `DATABASE_URL` (or `POSTGRES_URL`) and keeps a small warm-instance pool. Set this to the Supabase transaction-pooler URI, not the direct connection or session-pooler URI.
   - Configure `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (preferred; legacy `SUPABASE_SERVICE_ROLE_KEY` is supported as a fallback), and optional `SUPABASE_STORAGE_BUCKET=flexilodging-images` only in server-side deployment environments. Never use the service credential in browser code or commit it.
   - Verify upload, primary-image selection, deletion, and public visibility rules.
4. **Vercel runtime**
   - A catch-all Vercel Function entrypoint and dispatch layer are now authored in `api/[...path].js` and `database/vercel-runtime.js`; all migrated PostgreSQL handlers are connected to the dispatcher. Run preview smoke tests before considering this phase complete.
   - Serve the existing HTML/CSS/JS assets as static files; do not treat browser entry scripts as server functions.
   - Remove reliance on process-lifetime server startup and local writable filesystem state in the Vercel runtime.
5. **Verification**
   - Run automated tests and add coverage for registration, login, existing scrypt hashes, session persistence, owner/admin authorization, listings, booking inventory races, reviews, and image access.
   - Test on a Vercel preview deployment with a separate Supabase project/database.
   - Confirm Render still serves the presentation site before and after preview testing.
6. **Cutover (only after explicit approval)**
   - Back up/export source data, import and reconcile counts, verify login and workflows, and retain a rollback plan.
   - Do not merge to `main`, alter Render, or change public DNS until the owner explicitly approves.

## Known operational caveats

- Supabase Free and Vercel Hobby have quotas and service limitations; neither should be described as unlimited or guaranteed permanent free hosting.
- The current repository excludes `data/`, `uploads/`, and `.env` from Git. Secrets and runtime data must never be committed.
- The existing Render log showed SQLite being opened at `/tmp/flexilodging.sqlite`; that path is ephemeral. Account/data recovery must be treated as a separate investigation and never assumed.
