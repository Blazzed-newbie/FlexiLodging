# PostgreSQL application migration notes

This document records compatibility work required before the application can use the schema in `supabase/migrations/0001_initial_schema.sql`.

## Current SQLite coupling

The current route and service modules use the synchronous `node:sqlite` interface:
- `db.prepare(sql).get(...params)`
- `db.prepare(sql).all(...params)`
- `db.prepare(sql).run(...params)`
- `db.exec(...)`
- `transaction(db, callback)` with a synchronous callback

A network PostgreSQL client is asynchronous. Do not create a fake synchronous adapter or leave un-awaited database calls in request handlers. Convert the data-access layer and its callers to async functions in controlled modules, then test each workflow.

## SQL dialect differences to audit

| Existing SQLite behavior | PostgreSQL migration requirement |
|---|---|
| Positional `?` parameters | Use the selected driver's parameter syntax (for example, `$1`, `$2`) |
| `INSERT OR IGNORE` | Use `INSERT ... ON CONFLICT (...) DO NOTHING` |
| `COLLATE NOCASE` | Use lower-case unique indexes and explicit `lower(...)` or `ILIKE` comparisons |
| `LIKE` for case-insensitive search (SQLite default behavior) | Decide and apply `ILIKE` where case-insensitive matching is intended |
| `GROUP_CONCAT(...)` | Use `string_agg(...)` |
| `date('now', '-11 months')` | Use PostgreSQL date/time expressions such as `CURRENT_DATE - INTERVAL '11 months'` |
| `substr(...)` | PostgreSQL supports `substr`; still verify date/time casts and result types |
| `INTEGER PRIMARY KEY` | Use identity columns where generated numeric IDs are needed |
| SQLite booleans represented as 0/1 | Schema currently retains SMALLINT 0/1 flags; convert intentionally if adopting BOOLEAN |
| `BEGIN IMMEDIATE` | Use explicit PostgreSQL transactions and row/advisory locks for inventory-critical operations |
| SQLite `DatabaseSync` | Replace with a supported asynchronous PostgreSQL client |

## High-risk workflows requiring explicit tests

1. Registration: case-insensitive email uniqueness and user-role creation.
2. Login: existing scrypt hash verification, session creation, cookie attributes, and expiry.
3. Logout and password changes: hashed session-token revocation.
4. Owner onboarding: user/profile/role writes must be atomic.
5. Property and room edits: amenities/images updates must remain atomic.
6. Booking requests and owner decisions: inventory checks and writes must be protected against concurrent requests. A read-then-write sequence without locking is not sufficient.
7. Admin moderation and account suspension: audit records and session revocation must be atomic.
8. Search/reporting: SQLite-specific aggregation and date expressions must be rewritten and tested.
9. Image authorization: metadata in PostgreSQL and bytes in Supabase Storage must stay consistent.

## Password and session compatibility

- Keep the current stored password string format: `scrypt$<base64url-salt>$<base64url-derived-key>`.
- Retain the same scrypt parameters and timing-safe comparison during migration.
- Never export plaintext passwords.
- Keep only SHA-256 hashes of session tokens in the `sessions` table.
- Session expiry is currently a Unix epoch value in milliseconds; the PostgreSQL schema uses BIGINT for this field.

## Schema status

The PostgreSQL schema and reference seed have been applied to the dedicated Supabase project `fqovebwlcfumachevjcr` in Mumbai. Migrations 0001–0007 are applied, including RLS on all 19 public tables, the private listing-image bucket, persistent rate-limit storage, and foreign-key lookup indexes. The project currently contains 16 destinations and 20 amenities; application data tables remain empty because the user explicitly deferred data import. Do not treat this as a completed production data migration.
