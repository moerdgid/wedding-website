# Maggie & Gideon

Our wedding website for August 7, 2027. Built it to feel a little like a 70s record sleeve mixed with an old scrapbook. Lots of custom CSS, a few interactive bits, and probably more disco balls than a normal website needs.

Built with React, TypeScript, and Vite. Hosted on Cloudflare Pages.

The site has our story, engagement photos, wedding details, a Spotify playlist, and a save-the-date postcard you can flip over. There's also an RSVP flow using Cloudflare Pages Functions and Fulcrum (Neon PostgreSQL), but it's staying closed until the guest side is ready.

## Running it

Node 22+ is recommended.

```bash
npm ci
npm run dev
```

`npm run build` checks the TypeScript and builds the site. Pushing to `main` deploys through Cloudflare Pages.

## A few notes

- `src/App.tsx` has the main page and wedding details.
- `src/styles.css` and `src/storybook.css` handle the styling and animations.
- `src/PhotoGallery.tsx` and `src/Storybook.tsx` handle the photo album and scrapbook.
- `functions/api/rsvp/` contains the RSVP endpoints. `RSVP-SETUP.md` has the setup notes and known limitations.
- Photos, fonts, and other assets are in `public/`.

This is a personal project, not a template or a product. The photos are ours, and the site is designed around our wedding.

**RSVP note:** The API is intentionally disabled by default. Before opening it, guest lookups and submissions need proper access controls and abuse protection. Don't put a real guest list into a public preview.
