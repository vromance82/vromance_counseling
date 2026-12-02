import { test, expect, type Page } from '@playwright/test';
import { PAGE_PATHS, SITE } from '../src/consts';
import { contrastFailures } from './helpers';

// Psychology Today verified seal (#9): a static copy of the badge, linked to
// her verified profile, in the footer and on the Contact page. No
// third-party script (legal.spec.ts checks that the site loads nothing from
// other servers).
const footerSeal = (page: Page) => page.locator('footer .pt-seal a');
const contactSeal = (page: Page) => page.locator('#main .pt-seal a');

async function expectSeal(seal: ReturnType<Page['locator']>) {
  await expect(seal).toHaveAttribute('href', SITE.psychologyTodayUrl);
  await expect(seal).toHaveAttribute('target', '_blank');
  await expect(seal).toHaveAccessibleName(/Verified by Psychology Today/);
  await expect(seal.locator('img')).toBeVisible();
}

test.describe('Psychology Today seal', () => {
  for (const path of PAGE_PATHS) {
    test(`${path} shows the seal in the footer, linked to her verified profile`, async ({ page }) => {
      await page.goto(path);
      await expectSeal(footerSeal(page));
    });
  }

  test('the Contact page shows it on the Psychology Today card', async ({ page }) => {
    await page.goto('/contact');
    await expectSeal(contactSeal(page));
    const card = page.locator('.contact-option', { has: page.getByRole('heading', { name: 'Psychology Today' }) });
    await expect(card.locator('.pt-seal')).toHaveCount(1);
  });

  test('the seal is part of the page, not floating over it', async ({ page }) => {
    await page.goto('/');
    const position = await footerSeal(page).evaluate((a) => getComputedStyle(a.parentElement!).position);
    expect(position).toBe('static');
  });

  test('the badge loads as a small, sharp modern image', async ({ page }) => {
    const requests: { url: string; bytes: number }[] = [];
    page.on('response', async (res) => {
      if (/psychology-today-seal/.test(res.url())) requests.push({ url: res.url(), bytes: (await res.body()).length });
    });
    await page.goto('/');
    const img = footerSeal(page).locator('img');
    // Lazy-loaded (it's in the footer), so it loads once scrolled to
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    await expect(img).toHaveAttribute('loading', 'lazy');
    const size = await img.evaluate((el: HTMLImageElement) => ({
      loaded: el.complete && el.naturalWidth > 0,
      width: Math.round(el.getBoundingClientRect().width),
      height: Math.round(el.getBoundingClientRect().height),
    }));
    expect(size).toEqual({ loaded: true, width: 146, height: 43 });
    // A 2x copy exists for high-resolution screens
    await expect(footerSeal(page).locator('source').first()).toHaveAttribute('srcset', /2x/);
    // Not the 31 KB original PNG
    expect(requests.length).toBeGreaterThan(0);
    for (const req of requests) {
      expect(req.url).toMatch(/\.(avif|webp)$/);
      expect(req.bytes).toBeLessThan(10 * 1024);
    }
  });

  for (const [name, size] of [
    ['desktop', { width: 1280, height: 800 }],
    ['phone', { width: 375, height: 812 }],
    ['small phone', { width: 320, height: 640 }],
  ] as const) {
    test(`on ${name}, the footer and Contact page fit the screen and pass contrast`, async ({ page }) => {
      await page.setViewportSize(size);
      for (const path of ['/', '/contact']) {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, path).toBeLessThanOrEqual(0);
        expect(await contrastFailures(page), path).toEqual([]);
      }
    });
  }
});
