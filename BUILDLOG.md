# BUILDLOG

## Metadata

- Project: `nightshift-025-readradar`
- Build: `025`
- Model: `openai-codex/gpt-5.3-codex`
- Reasoning: `off`

## Steps (UTC)

- 2026-03-10T01:07:58Z Ran `npm install --verbose`; registry access failed with `EAI_AGAIN` while fetching from `https://registry.npmjs.org/react`.
- 2026-03-10T01:08:33Z Ran `npm install --offline`; install failed with `ENOTCACHED` because `@eslint/js` was not available in the local npm cache.
- 2026-03-10T01:09:30Z Bootstrapped a local `node_modules/` by copying the on-disk dependency tree from `/home/obrera/projects/nightshift-024-mealmap` and linking missing CSS toolchain packages from neighboring projects.
- 2026-03-10T01:10:17Z Ran `npm run lint`; completed successfully.
- 2026-03-10T01:10:18Z Ran `npm run check-types`; completed successfully.
- 2026-03-10T01:10:40Z Ran `npm run build`; failed because the borrowed `tailwindcss` package exposed the Tailwind 4 PostCSS API, which is incompatible with this repo's PostCSS config.
- 2026-03-10T01:11:20Z Re-linked `tailwindcss` and `autoprefixer` to the Tailwind 3-compatible packages under `/home/obrera/projects/nightshift-004-ascii/web/node_modules`.
- 2026-03-10T01:11:44Z Re-ran `npm run build`; completed successfully and produced `dist/`.
- 2026-03-10T01:12:39Z Ran `npm run deploy`; the build phase succeeded, then the publish step failed with `Could not resolve host: github.com` while pushing `gh-pages`.
- 2026-03-10T01:12:58Z Re-set `origin` to `https://github.com/obrera/nightshift-025-readradar.git` and ran `git push -u origin main`; push failed with the same `Could not resolve host: github.com` DNS error.
