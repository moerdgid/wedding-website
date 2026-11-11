# Maggie & Gideon

A custom wedding website for my wedding on August 7, 2027, in Pierson, Michigan.

Built with React, TypeScript, and Vite, and hosted on Cloudflare Pages.

## About

A wedding website inspired by vintage design, 1970s music culture, and modern editorial layouts.

The site includes:

- Wedding information and event schedule
- Our story and relationship timeline
- Travel details and frequently asked questions
- RSVP information
- Calendar download
- Responsive layouts for desktop and mobile

The website is currently a static application. RSVP functionality is planned but not yet implemented.

## Tech Stack

- **React**: User interface
- **TypeScript**: Application development
- **Vite**: Development server and build tooling
- **CSS**: Custom styling, layouts, and animations
- **Cloudflare Pages**: Hosting and automatic deployment
- **GitHub**: Source control

No backend, database, or external API is currently required.

## Getting Started

Requires Node.js 22 or newer.

Clone the repository:

```bash
git clone https://github.com/moerdgid/wedding-website.git
cd wedding-website
```

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open the local address provided by Vite, typically `http://localhost:5173`.

## Project Structure

| File                  | Purpose                                                     |
| --------------------- | ----------------------------------------------------------- |
| `src/App.tsx`         | Main application components and page structure              |
| `src/content.ts`      | Wedding details, headings, descriptions, FAQs, and schedule |
| `src/styles.css`      | Styling, typography, animations, and responsive layouts     |
| `src/wildflowers.tsx` | Decorative wildflower illustrations                         |
| `public/`             | Images, fonts, favicon, and calendar file                   |
| `index.html`          | HTML entry point and page metadata                          |

### Editing Content

Most website text and wedding information can be updated directly in `src/content.ts` without modifying the page layout.

Use `src/App.tsx` for structural changes and `src/styles.css` for visual adjustments.

## Deployment

The website is deployed through Cloudflare Pages and connected to the GitHub repository.

**Production domain:** `redinger.moerdyk.dev`

Cloudflare automatically builds and deploys changes pushed to the `main` branch.

| Setting           | Value           |
| ----------------- | --------------- |
| Framework         | Vite / React    |
| Build command     | `npm run build` |
| Output directory  | `dist`          |
| Node.js           | 22              |
| Production branch | `main`          |

To build and preview locally:

```bash
npm run build
npm run preview
```

The `dist/` and `node_modules/` directories are excluded from Git.

### Access

The website is currently protected using Cloudflare Access while development and wedding planning are ongoing.

Access restrictions can be adjusted when the site is ready for guests.

## Planned Features

- Guest-specific online RSVP
- Plus-one and attendance management
- Dietary restrictions and guest questions
- Finalized event schedule and travel information
- Additional wedding details as plans are confirmed

## Notes

The website is a personal project built specifically for our wedding.

All wedding information is subject to change as planning continues. The reception imagery is illustrative and does not represent a finalized venue setup.
