import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { LANGS } from './src/config/site';

// GitHub Pages project site. With a custom domain: site = 'https://domain', base = '/'.
const SITE = 'https://juanmafr10.github.io';
const BASE = '/PeasyEasy';

const localizedPage = new RegExp(`^${BASE}/(${LANGS.join('|')})/`);

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  integrations: [
    // Only localized pages: the root language redirect and the 404 page stay out.
    sitemap({ filter: (page) => localizedPage.test(new URL(page).pathname) }),
  ],
});
