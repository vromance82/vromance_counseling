import { test, expect, type Page } from '@playwright/test';
import { PAGE_PATHS } from '../src/consts';
import { contrastFailures } from './helpers';

const strip = (page: Page) => page.getByRole('complementary', { name: 'Crisis support' });

test.describe('on every page', () => {
  for (const path of [...PAGE_PATHS, '/404']) {
    test(`${path} shows the crisis strip with call, text and resources links`, async ({ page }) => {
      await page.goto(path);
      await expect(strip(page)).toBeVisible();
      await expect(strip(page)).toHaveText(/In Crisis\?\s*Call or Text 988/, { useInnerText: true });
      await expect(strip(page).getByRole('link', { name: 'Call 988' })).toHaveAttribute('href', 'tel:988');
      await expect(strip(page).getByRole('link', { name: 'Text 988' })).toHaveAttribute('href', 'sms:988');
      await expect(strip(page).getByRole('link', { name: 'Crisis Resources' })).toHaveAttribute(
        'href',
        '/resources/crisis',
      );
    });
  }
});

test('sits above the header, after the skip link', async ({ page }) => {
  await page.goto('/');
  const order = await page.evaluate(() =>
    [...document.body.children].map((el) => el.className.split(' ')[0] || el.tagName.toLowerCase()),
  );
  expect(order.slice(0, 3)).toEqual(['skip-link', 'crisis-strip', 'site-header']);
});

test('scrolls away while the header stays at the top', async ({ page }) => {
  await page.goto('/meet-vanessa');
  await page.evaluate(() => window.scrollTo(0, 400));
  const header = (await page.locator('header.site-header').boundingBox())!;
  expect(Math.round(header.y)).toBe(0);
  await expect(strip(page)).not.toBeInViewport();
});

for (const [name, size] of [
  ['desktop', { width: 1280, height: 800 }],
  ['phone', { width: 320, height: 640 }],
] as const) {
  test.describe(`on ${name}`, () => {
    test.use({ viewport: size });

    test('stays slim, fits the screen and passes contrast', async ({ page }) => {
      await page.goto('/');
      const box = (await strip(page).boundingBox())!;
      // One line on desktop; at most two on the narrowest phones
      expect(box.height).toBeLessThanOrEqual(name === 'desktop' ? 36 : 64);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      const failures = (await contrastFailures(page)).filter((f) => /In Crisis|Call|Text 988|Crisis Resources/.test(f));
      expect(failures).toEqual([]);
    });

    test('keyboard focus rings sit fully inside the strip', async ({ page }) => {
      await page.goto('/');
      const outer = (await strip(page).boundingBox())!;
      const links = strip(page).getByRole('link');
      for (let i = 0; i < (await links.count()); i++) {
        await page.keyboard.press('Tab');
        if (i === 0) await page.keyboard.press('Tab'); // past the skip link
        await expect(links.nth(i)).toBeFocused();
        const ring = await links.nth(i).evaluate((a) => {
          const s = getComputedStyle(a);
          const r = a.getBoundingClientRect();
          // How far the ring reaches past the link's box (negative = inside)
          const reach = parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset);
          return { style: s.outlineStyle, top: r.top - reach, bottom: r.bottom + reach };
        });
        expect(ring.style).not.toBe('none');
        expect(ring.top).toBeGreaterThanOrEqual(outer.y);
        expect(ring.bottom).toBeLessThanOrEqual(outer.y + outer.height);
      }
    });

    test('links are at least 24px tall to tap', async ({ page }) => {
      await page.goto('/');
      const heights = await strip(page)
        .locator('a')
        .evaluateAll((links) => links.map((a) => Math.round(a.getBoundingClientRect().height)));
      for (const h of heights) expect(h).toBeGreaterThanOrEqual(24);
    });
  });
}
