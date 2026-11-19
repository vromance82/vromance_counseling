// Generates the favicons in public/ from the logo (src/assets/logo.svg).
// Run after the logo changes: npm run favicons
//
// The full circular logo is unreadable at tab size, so the icons crop the
// same artwork to the "VR" monogram on the cream background.
//
// - favicon.ico (16, 32, 48 px): rounded square, for browser tabs
// - apple-touch-icon.png (180 px): full square; iOS rounds the corners
// - icon-192.png, icon-512.png: full square, for the web manifest (Android)
//
// Rendering uses Playwright's Chromium (already a dev dependency), so the
// icons look exactly like the logo does in the browser.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { chromium } from '@playwright/test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');
mkdirSync(publicDir, { recursive: true });

const CREAM = '#f2eeeb';
// The "VR" monogram inside the logo's 1500x1500 artwork, with some padding
const MONOGRAM = { x: 544, y: 503, size: 434 };

const logo = readFileSync(join(root, 'src/assets/logo.svg'), 'utf8');

// The flower spray reaches into the monogram's corner, so leave it out.
const FLOWERS = /<g clip-path="url\(#eb95f69cb2\)">(?:<g[^>]*>)+<path fill="#2b2b2b"[^>]*\/>(?:<\/g>)+/;
if (!FLOWERS.test(logo)) {
  throw new Error('Logo structure changed: update the flower pattern in scripts/favicons.mjs');
}

const monogram = logo
  .replace(FLOWERS, '')
  // The "VR" is drawn through a mask whose default area depends on the
  // viewBox. Give it a fixed area so cropping the viewBox doesn't hide it.
  .replace(
    '<mask maskUnits="userSpaceOnUse" id="37cc253d23">',
    '<mask maskUnits="userSpaceOnUse" x="0" y="0" width="1500" height="1500" id="37cc253d23">',
  )
  .replace(/ width="[^"]+"/, '')
  .replace(/ height="[^"]+"/, '')
  .replace(/viewBox="[^"]+"/, `viewBox="${MONOGRAM.x} ${MONOGRAM.y} ${MONOGRAM.size} ${MONOGRAM.size}"`);

if (!monogram.includes('x="0" y="0" width="1500" height="1500" id="37cc253d23"')) {
  throw new Error('Logo structure changed: update the mask fix in scripts/favicons.mjs');
}

const browser = await chromium.launch();
const page = await browser.newPage();

/** Renders the monogram at `size` px as a PNG buffer. */
async function render(size, { rounded }) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<!doctype html><style>
      html, body { margin: 0; width: ${size}px; height: ${size}px; background: transparent; }
      .tile { width: ${size}px; height: ${size}px; background: ${CREAM}; border-radius: ${rounded ? '22%' : '0'}; overflow: hidden; }
      svg { display: block; width: 100%; height: 100%; }
    </style><div class="tile">${monogram}</div>`,
    { waitUntil: 'load' },
  );
  return page.locator('.tile').screenshot({ omitBackground: true });
}

const write = (file, data) => {
  writeFileSync(join(publicDir, file), data);
  console.log(`wrote public/${file} (${data.length} bytes)`);
};

// ICO files can hold PNG images directly: a 6-byte header, a 16-byte entry
// per image, then the PNG data.
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // no palette
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
}

const tabSizes = [16, 32, 48];
const tabImages = [];
for (const size of tabSizes) tabImages.push({ size, png: await render(size, { rounded: true }) });
write('favicon.ico', ico(tabImages));

write('apple-touch-icon.png', await render(180, { rounded: false }));
write('icon-192.png', await render(192, { rounded: false }));
write('icon-512.png', await render(512, { rounded: false }));

await browser.close();
