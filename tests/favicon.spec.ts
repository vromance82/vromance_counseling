import { test, expect, type APIRequestContext } from '@playwright/test';
import { PAGE_PATHS } from '../src/consts';

/** Width and height from a PNG's header. */
const pngSize = (buf: Buffer) => ({ width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) });
const isPng = (buf: Buffer) => buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));

async function fetchFile(request: APIRequestContext, path: string) {
  const res = await request.get(path);
  expect(res.status(), path).toBe(200);
  return Buffer.from(await res.body());
}

test.describe('favicon and app icons', () => {
  for (const path of PAGE_PATHS) {
    test(`${path} links the favicon, the iPhone icon and the manifest`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.ico');
      await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png');
      await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.webmanifest');
    });
  }

  test('favicon.ico holds 16, 32 and 48px images', async ({ request }) => {
    const ico = await fetchFile(request, '/favicon.ico');
    expect(ico.readUInt16LE(2)).toBe(1); // an icon file
    const count = ico.readUInt16LE(4);
    const sizes: number[] = [];
    for (let i = 0; i < count; i++) {
      const entry = 6 + 16 * i;
      const size = ico.readUInt8(entry);
      const length = ico.readUInt32LE(entry + 8);
      const offset = ico.readUInt32LE(entry + 12);
      const png = ico.subarray(offset, offset + length);
      expect(isPng(png)).toBe(true);
      expect(pngSize(png)).toEqual({ width: size, height: size });
      sizes.push(size);
    }
    expect(sizes).toEqual([16, 32, 48]);
    expect(ico.length).toBeLessThan(10 * 1024);
  });

  test('the iPhone icon is a 180px PNG', async ({ request }) => {
    const png = await fetchFile(request, '/apple-touch-icon.png');
    expect(isPng(png)).toBe(true);
    expect(pngSize(png)).toEqual({ width: 180, height: 180 });
  });

  test('the manifest is valid and its icons exist at the stated sizes', async ({ request }) => {
    const manifest = JSON.parse((await fetchFile(request, '/manifest.webmanifest')).toString());
    expect(manifest.name).toMatch(/Vanessa Romance/);
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
    for (const icon of manifest.icons) {
      const png = await fetchFile(request, icon.src);
      const [w, h] = icon.sizes.split('x').map(Number);
      expect(isPng(png), icon.src).toBe(true);
      expect(pngSize(png), icon.src).toEqual({ width: w, height: h });
    }
  });
});
