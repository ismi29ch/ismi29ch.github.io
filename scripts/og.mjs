// Photographs the share images from the running dev server. Needs Chrome: npm run dev, then npm run og.
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const slugs = [...readFileSync('src/data/projects.js', 'utf8').matchAll(/^\s+slug: '([^']+)'/gm)].map((m) => m[1]);
const names = ['home', 'work', 'about', 'contact', 'resume', ...slugs];
const b = await chromium.launch({ channel: 'chrome' });
await Promise.all([0, 1, 2, 3].map(async (n) => {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const name of names.filter((_, i) => i % 4 === n)) {
    await p.goto(`http://localhost:4329/og/${name}/`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `public/og/${name}.jpg`, quality: 86, type: 'jpeg' });
  }
}));
await b.close();
