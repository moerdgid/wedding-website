# RSVP setup (Cloudflare Pages + D1)

## Current state

RSVPs default to `coming_soon` on both the frontend and API. Nothing is submitted until you explicitly configure `RSVP_STATUS=open` on the server. The front-end preview uses the same default. This is intentionally **not** a login system: name-based search lets someone who knows a guest's name see and edit that invitation. Decide whether that privacy tradeoff is acceptable before launch.

## Before opening

1. Create a D1 database in Cloudflare, and bind it to the **Pages** project as `DB` for production and preview environments. Add the binding to Cloudflare Pages settings, or configure `wrangler.toml` with the correct database name and ID. Do not invent IDs.
2. Apply `migrations/0001_rsvp.sql` to the D1 database with the Cloudflare dashboard SQL console or Wrangler D1 execute.
3. Add invitations and guests. For example, in the D1 SQL console:

```sql
INSERT INTO invitations (label) VALUES ('The Smith Family');
INSERT INTO guests (invitation_id, name) VALUES
  ((SELECT id FROM invitations WHERE label = 'The Smith Family'), 'John Smith'),
  ((SELECT id FROM invitations WHERE label = 'The Smith Family'), 'Jane Smith');
```

4. Test on a protected **preview** deployment first. In Cloudflare Pages environment variables set `RSVP_STATUS=open` for preview. Leave production at `coming_soon`.
5. Replace `PIZZA_OPTIONS` in `src/rsvpConfig.ts` with your three final pizza labels **before opening**. Keep the IDs unchanged.
6. When ready to launch, set `RSVP_STATUS=open` in production **and** change the frontend `RSVP_STATUS` in `src/rsvpConfig.ts` to `open`, then redeploy. To close, set the server variable to `closed` (this immediately blocks requests), then optionally update the frontend.

## Important production safeguards still needed

This is an initial working implementation, **not yet production-ready** for personal guest data. Before opening, add rate limiting / bot protection to lookup and write endpoints, restrict or minimize name-search exposure, and add a private guest-management and reporting workflow. Name-only lookup does not authenticate guests, and the invitation endpoint is addressable by numeric ID. For now keep RSVP closed until those issues are addressed. Do not publish real guest data to a public preview.

## API routes

- `GET /api/rsvp/status`: public availability state
- `GET /api/rsvp/search?name=...`: exact-name search (open only)
- `GET /api/rsvp/invitation?id=...`: invitation with individual responses (open only)
- `POST /api/rsvp/respond`: save all guests' responses in one batch (open only)

D1 is required to serve guest data. `npm run dev` runs Vite only, so the live RSVP endpoints require a Cloudflare Pages Functions environment (such as `wrangler pages dev dist --d1 DB=<local-db-id>` with a suitable local binding).
