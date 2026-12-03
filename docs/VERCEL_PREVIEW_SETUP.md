# Vercel Preview environment setup

This guide is for the isolated `vercel-migration-dec-2026` Preview deployment only. Do not add these values to Production, change the production branch, or alter Render.

## Required Preview variables

| Variable | Value source |
|---|---|
| `DATABASE_URL` | Supabase Dashboard → Connect → connection string → **Transaction pooler**. Use the URI shown for this project; the transaction pooler uses port 6543. |
| `SUPABASE_URL` | Supabase Project URL for `fqovebwlcfumachevjcr`. |
| `SUPABASE_SECRET_KEY` | Supabase modern server-only secret key (preferred). Never use a publishable key here or expose this value to browser code. The code retains `SUPABASE_SERVICE_ROLE_KEY` as a legacy fallback. Supabase is deprecating the legacy key pair in early 2027; see [Supabase API key migration](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys). |
| `SUPABASE_STORAGE_BUCKET` | `flexilodging-images`. |
| `RATE_LIMIT_HASH_SECRET` | A unique random secret used to HMAC rate-limit identities. |
| `FLEXILODGING_ADMIN_EMAIL` | Email address for the first administrator account to bootstrap in the empty project. |
| `FLEXILODGING_ADMIN_PASSWORD` | Strong initial administrator password (at least 12 characters). Keep it private. |

## Optional Preview variables

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | Enables Flexi AI. Leave unset to keep the AI feature unavailable without breaking other routes. |
| `OPENAI_MODEL` | OpenAI model name; the code has a default if this is omitted. |

## Add them safely

1. Open the Vercel project **flexi-lodging**.
2. Open **Settings → Environment Variables**.
3. Add the required values for the **Preview** environment only. Do not select Production.
4. Save the variables. Do not paste secrets into ChatGPT, GitHub, source files, screenshots, or issue comments.
5. Once Vercel allows another build, redeploy the latest `vercel-migration-dec-2026` commit as a Preview deployment.
6. Verify `/api/health` returns `{ "ok": true, "database": "postgres" }`, then run the public, traveller, owner, admin, and image-upload smoke tests.

## Current blockers and boundaries

- Vercel's latest commit status currently reports a build-rate-limit prompt. An older Preview deployment exists but predates the latest private-Storage changes.
- No Preview secrets have been configured by this migration work.
- No SQLite data, users, bookings, payments, or image files have been imported into Supabase.
- Do not merge to `main`, change Production variables, change the production branch, alter Render, or cut traffic over without explicit approval.
