# ReadRadar

ReadRadar is a dark-mode reading discovery dashboard built with Vite, React, TypeScript, and Tailwind CSS for Nightshift build 025.

## Features

- Debounced Open Library book search with rich result cards.
- Local-first reading queue with status, progress, and notes stored in `localStorage`.
- Subject trend explorer for top Open Library works by topic.
- Queue stats for status counts, page estimate, and completion rate.
- JSON export/import for queue portability.
- GitHub Pages-ready build using the `/nightshift-025-readradar/` base path.

## Scripts

- `npm run dev`
- `npm run build`
- `npm run lint`
- `npm run check-types`
- `npm run deploy`

## Deploy

The app is configured for GitHub Pages at:

- Repo: `https://github.com/obrera/nightshift-025-readradar`
- Live site: `https://obrera.github.io/nightshift-025-readradar/`

`vite.config.ts` uses `base: '/nightshift-025-readradar/'`, and the workflow in `.github/workflows/pages.yml` publishes `dist/` to the `gh-pages` branch.
