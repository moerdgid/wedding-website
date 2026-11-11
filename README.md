# Maggie & Gideon Wedding

A standalone React + TypeScript website, built with Vite for static hosting on Cloudflare Pages. No application server, database, API keys, or account login is required by the website.

## Included

- Complete editable source in `src/`.
- Original reception image, local fonts and font licenses, favicon, and calendar download in `public/`.
- Pinned direct dependencies in `package.json` and the complete resolved dependency tree in `package-lock.json`.
- Vite, TypeScript, Node version, and optional Wrangler Pages configuration.
- A ready-built `dist/` in the download, including bundled browser dependencies. Git ignores this folder because Cloudflare rebuilds it from source.

`node_modules` is intentionally not included: it contains installed, platform-specific development packages and should not be uploaded to GitHub. `npm ci` installs the exact locked dependencies on Windows, macOS, Linux, or Cloudflare. No browser assets depend on a third-party CDN.

## Updating an existing GitHub deployment

This export adds wildflower illustrations to the postcard, story, and RSVP sections. If your repository still matches the earlier export, only these application files need updating:

- Replace `src/App.tsx`.
- Replace `src/styles.css`.
- Add `src/wildflowers.tsx`.

If you made other copy or layout edits in GitHub, merge these changes instead of overwriting those edits. Dependencies and Cloudflare build settings are unchanged. Pushing to the connected production branch triggers a live Cloudflare deployment.

## Local setup

Install Node.js 22.13 or newer (Node 22 LTS recommended). In a terminal opened in this folder:

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. To validate and create the production files:

```sh
npm run build
npm run preview
```

The build checks TypeScript and writes `dist/`. Preview serves that output locally.

## GitHub and Cloudflare Pages

1. Extract this ZIP. Copy the **contents** of the `wedding-website` folder into your wedding repository. `package.json` and `index.html` should be at the repository root.
2. Commit and push the files, including `package-lock.json`, `public/`, and the dotfiles. Do not commit `node_modules/` or `dist/`.
3. In Cloudflare, open Workers & Pages, create a Pages application, and connect that repository.
4. Use these settings:

| Setting | Value |
| --- | --- |
| Framework preset | None (the explicit settings below are sufficient) |
| Production branch | Your repository's primary branch, usually `main` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | Leave blank if the files are at the repository root |
| Environment variable | `NODE_VERSION` = `22` |

Cloudflare installs the dependencies before running the build. `wrangler.toml` also declares the output directory. It contains no account ID, credentials, or remote service bindings.

**Save and Deploy publishes the site at a `pages.dev` address.** A private GitHub repository does not make that deployed website private. If you are not ready to publish, stop before that step. Existing connected Pages projects may automatically deploy when you push changes.

## Connect redinger.moerdyk.dev when ready

After deploying, open the Pages project's Custom domains tab and add `redinger.moerdyk.dev`. Follow the DNS instructions returned for that project. Add the subdomain in Pages before manually creating its CNAME. If Cloudflare already manages `moerdyk.dev`, it can usually create the DNS record in the same flow. Wait for domain validation and HTTPS to become active.

The site has no hardcoded hosting address; it works at the root of a Pages address or your custom subdomain. A subdirectory deployment would require adjusting the absolute asset URLs.

## What to edit

| File | Purpose |
| --- | --- |
| `src/App.tsx` | All wedding copy, sections, menu, countdown, and links |
| `src/wildflowers.tsx` | Decorative wildflower illustrations |
| `src/styles.css` | Colors, typography, layout, checkerboards, mirrorball, and mobile styles |
| `index.html` | Browser title and description |
| `public/images/garden-party.png` | Illustrative reception photo |
| `public/maggie-and-gideon.ics` | Downloadable August 7, 2027 calendar event |
| `public/_headers` | Static response headers on Pages |

Current behavior preserved: mobile menu, section navigation, expandable FAQs, Michigan-date countdown, map link, calendar download, and the latest design revisions. RSVP is still an "opening soon" notice; no guest responses are collected. Schedule and lodging details remain placeholders. The reception photo is illustrative.

## Dependencies and licenses

React and React DOM provide the UI; Vite, its React plugin, TypeScript, types, and Prettier are development dependencies. Runtime dependency license texts are in `licenses/`; font licenses are in `public/fonts/licenses/`. Keep those notices when redistributing their assets. Third-party development-package licenses accompany their npm installations.

## Reference documentation

- https://developers.cloudflare.com/pages/get-started/git-integration/
- https://developers.cloudflare.com/pages/configuration/build-configuration/
- https://developers.cloudflare.com/pages/configuration/custom-domains/
- https://vite.dev/guide/
