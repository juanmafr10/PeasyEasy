# PeasyEasy

A static, bilingual (Spanish and English) website that publishes a weekly selection of recent scientific studies explained in a few lines. Built with [Astro](https://astro.build) and deployed to GitHub Pages.

To add articles or editions, read [CONTENIDO.md](CONTENIDO.md).

## Requirements

- Node.js 22.23.4 or later (the repository pins 24 in `.node-version`).
- npm (ships with Node).

## Run locally

```sh
npm install        # install dependencies into ./node_modules
npm run dev        # dev server with live reload at http://localhost:4321/PeasyEasy/
```

Other scripts:

| Command | What it does |
|---|---|
| `npm test` | Unit tests: content rules, dates, formatting, translations, color contrast. Node's built-in runner, no extra dependencies. |
| `npm run check` | Type check and content schema check. |
| `npm run build` | Check, then build the static site into `dist/`. Fails if any content file is invalid. |
| `npm run test:build` | Tests on the built site: internal links, language switch, metadata, RSS, sitemap. Run after `build`. |
| `npm run preview` | Serve the built `dist/` locally to test the production output. |

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which runs both test suites, builds and publishes the site to GitHub Pages. The repository needs **Settings → Pages → Source: GitHub Actions** (already set up). A run can also be started by hand from the Actions tab.

### Custom domain

1. In `astro.config.ts`, set `SITE` to the domain (e.g. `https://example.com`) and `BASE` to `'/'`.
2. Add a `public/CNAME` file containing just the domain.
3. Configure the domain in **Settings → Pages** and at your DNS provider.

All internal links are built from `BASE`, so nothing else needs to change.

## Project structure

```
src/
  config/areas.ts        subject areas: ids, names in both languages, colors
  config/site.ts         site name and languages
  i18n/ui.ts             interface strings in both languages
  i18n/routes.ts         translated URL segments (/es/archivo ↔ /en/archive)
  content.config.ts      content schemas (validated at build time)
  content/               articles, edition intros and the About page
  lib/                   content loading, ISO weeks, formatting
  styles/tokens.css      design tokens: colors, type, spacing, motion
  styles/global.css      base styles
  components/            small reusable components with scoped styles
  layouts/Base.astro     page shell: <head>, metadata, header and footer
  views/                 one component per page type
  pages/[lang]/          all localized pages and RSS feeds
  pages/index.astro      root URL: redirects to the saved or browser language
tests/unit/              unit tests (no build needed)
tests/build/             tests on the built site in dist/
```

## Design changes

- Colors, fonts, spacing and animation timings: `src/styles/tokens.css`. Every color has a light and a dark value.
- Area colors: `src/config/areas.ts`.
- Each component keeps its own styles inside its `.astro` file and only uses tokens.
