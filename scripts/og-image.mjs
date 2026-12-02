// Generates the social share image (public/og-image.png, 1200x630) from the
// logo and the heading font. Run after the logo changes: npm run og-image
//
// Shown when a page is shared on social media or in messaging apps
// (Open Graph / Twitter card tags in src/layouts/Base.astro).
//
// Rendering uses Playwright's Chromium (already a dev dependency), like
// scripts/favicons.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from '@playwright/test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

const WIDTH = 1200;
const HEIGHT = 630;
const CREAM = '#f2eeeb';
const BROWN = '#42311d';
const SAGE = '#6d6d5f';

const logo = readFileSync(join(root, 'src/assets/logo.svg'), 'utf8')
  .replace(/ width="[^"]+"/, '')
  .replace(/ height="[^"]+"/, '');
const font = readFileSync(
  require.resolve('@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2'),
).toString('base64');
const body = readFileSync(
  require.resolve('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'),
).toString('base64');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
await page.setContent(
  `<!doctype html><style>
    @font-face { font-family: Playfair; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 400 900; }
    @font-face { font-family: Inter; src: url(data:font/woff2;base64,${body}) format('woff2'); font-weight: 100 900; }
    html, body { margin: 0; width: ${WIDTH}px; height: ${HEIGHT}px; background: ${CREAM}; color: ${BROWN}; }
    .card { box-sizing: border-box; width: 100%; height: 100%; padding: 72px 88px; display: flex; align-items: center; gap: 64px; }
    .logo { flex: none; width: 400px; height: 400px; }
    .logo svg { display: block; width: 100%; height: 100%; }
    h1 { margin: 0 0 24px; font: 600 60px/1.1 Playfair, serif; }
    p { margin: 0; font: 400 30px/1.4 Inter, sans-serif; color: ${SAGE}; }
  </style>
  <div class="card">
    <div class="logo">${logo}</div>
    <div>
      <h1>Vanessa Romance Counseling</h1>
      <p>Telehealth therapy for adults in New York and Delaware</p>
    </div>
  </div>`,
  { waitUntil: 'load' },
);
await page.evaluate(() => document.fonts.ready);
const png = await page.screenshot({ type: 'png' });
writeFileSync(join(root, 'public/og-image.png'), png);
console.log(`wrote public/og-image.png (${png.length} bytes)`);
await browser.close();
