# DAYBOOK

A private, editorial-style digital journal and memory album. Built with React + Vite, Tailwind CSS, React Router, Lucide icons and browser storage. No server, no accounts, no paid services.

## Features

- **Dashboard** — time-based greeting, daily quote, stats, recent entries and photographs, this month's memory and a calendar preview.
- **Journal** — create/edit/delete entries, title, date, mood, weather, location, tags, photo attachments, autosaved drafts, manual save, word count, reading time, search and filters, distraction-free mode.
- **Calendar** — month navigation, today highlight, entry markers, day previews and one-click entry creation for any date.
- **Memory Album** — multiple photo uploads, albums, captions, dates, album filters, masonry grid, full-screen lightbox, cover photos and deletion.
- **Timeline** — entries grouped by year/month with search and year/month/mood/tag filters, full entry reader and per-entry text/Markdown export.
- **Reflections** — entries, words, photos, streaks, 12-month activity, mood distribution and top tags.
- **Settings** — display name, profile photo, light/dark theme, full JSON export/import, demo removal and clear-all with confirmation.

Entries, photographs and albums are stored in **IndexedDB** (with a localStorage fallback). Lightweight preferences are stored in **localStorage**. Images are scaled down in the browser before being saved. Three clearly labelled demo entries are added on first run and can be removed from the dashboard or Settings.

## Local development

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build locally
```

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial DAYBOOK commit"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Deploy to Cloudflare Pages

1. In the Cloudflare dashboard go to **Workers & Pages → Create → Pages → Connect to Git** and select the repository.
2. Build settings:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: `/` (leave blank unless the project is in a subfolder)
   - Node version: 18 or newer
3. Deploy. `public/_redirects` contains `/* /index.html 200` so client-side routes work on refresh. `base: './'` keeps static asset paths portable.

## Known limitations

- Data lives in one browser only; clearing site data deletes it. Export JSON backups from Settings regularly.
- Browser storage is limited (typically a few hundred MB). Large uploads are resized to 1600px JPEG at 82% quality to reduce usage.
- JSON import replaces all current data rather than merging it.
- There is no authentication or cloud sync by design.
