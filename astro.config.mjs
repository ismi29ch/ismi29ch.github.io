import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://ismi29ch.github.io',
  trailingSlash: 'always',
  integrations: [sitemap()],
  server: { port: 4329 },
  devToolbar: { enabled: false },
});
