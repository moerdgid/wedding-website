# RSVP setup

The RSVP backend uses Fulcrum (Neon PostgreSQL), not D1. The site stays on Cloudflare Pages. The SQL migrations in migrations/neon/ document the schema and restricted app role; the old D1 migration is retained for reference, not for execution against Neon.

## Environments

- Cloudflare preview and local testing: Fulcrum dev branch, fictional guests only.
- Cloudflare production: Fulcrum production branch, real guest data only after testing.
- Use branch-specific wedding_app credentials, never neondb_owner.
- Set DATABASE_URL and RSVP_TOKEN_SECRET as encrypted Cloudflare Pages secrets for each environment. For local testing, put them in .dev.vars (ignored by Git).
- Generate a different random RSVP_TOKEN_SECRET of at least 32 characters for each environment. Do not commit either secret.
- Run npm run build followed by npx wrangler pages dev dist for local full-stack testing. npm run dev alone only serves Vite.

Create the database schema and role only if they do not already exist. Set an initial temporary role password, then use Neon's password reset to generate the actual credential. Keep the database closed in production.

## RSVP availability

The value in wedding.settings (id = 1) controls availability. The initial value is coming_soon. The app also checks rsvp_deadline, inclusive in America/Detroit local time. The frontend defaults to coming soon if the backend is unavailable. The old RSVP_STATUS environment variable is no longer used.

Use SQL as an administrator on the intended branch:

```sql
UPDATE wedding.settings SET rsvp_status = 'open' WHERE id = 1;
```

Close with closed, or use coming_soon before invites go out. Do not open production before verifying credentials, data, application access and abuse protection.

Meal choices come from wedding.meal_options. Keep no_preference active. Deactivate old options instead of deleting choices already referenced by RSVP rows.

## Public access

Guests can search by exact name. The API returns short-lived signed invitation credentials automatically, not invitation codes guests must enter. Direct numeric invitation lookups are no longer supported. A search using a known guest name is still not identity verification; a person who knows or guesses a guest name can potentially view and change that invitation. Protect preview access and configure rate limiting/bot protection for the public API on every reachable production hostname before opening. The app role cannot read household addresses, contact details or administrative notes. Plus-one placeholders are managed by the organizers and cannot be used to search for an invitation.

The submission validates the whole party and writes all responses atomically. Dietary notes are for future admin functionality; leave that column NULL for now because the current public form cannot edit it.
