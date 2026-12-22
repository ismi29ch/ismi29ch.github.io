import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Runs the real contact endpoint inside `npm run dev`, with values from .env.
const contactApi = {
  name: 'contact-api',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.use('/api/contact', async (req, res) => {
        // Read on every request, so a key pasted into .env works without a restart.
        try { Object.assign(process.env, parseEnv(readFileSync('.env', 'utf8'))); } catch { /* no .env yet: the form reports that it is not connected */ }
        process.env.CONTACT_ORIGINS = `http://${req.headers.host}`;
        const { POST } = await import('./api/contact.js');
        const chunks = []; for await (const c of req) chunks.push(c);
        const out = await POST(new Request('http://localhost/api/contact', { method: 'POST', headers: { origin: req.headers.origin ?? '' }, body: Buffer.concat(chunks) }));
        res.writeHead(out.status, Object.fromEntries(out.headers)); res.end(await out.text());
      });
    },
  },
};

export default defineConfig({
  site: 'https://ismi29ch.github.io',
  trailingSlash: 'always',
  integrations: [sitemap(), contactApi],
  server: { port: 4329 },
  devToolbar: { enabled: false },
});
