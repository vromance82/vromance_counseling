import { test, expect } from '@playwright/test';
import { contrastFailures } from './helpers';
import { PAGE_PATHS } from '../src/consts';

const pages = [...PAGE_PATHS, '/style-guide'];

test.describe('fonts', () => {
  test('only the script and heading fonts are preloaded', async ({ page }) => {
    await page.goto('/');
    const preloads = page.locator('link[rel="preload"][as="font"]');
    await expect(preloads).toHaveCount(2);
    await expect(preloads.nth(0)).toHaveAttribute('href', /great-vibes-latin-400-normal.*\.woff2$/);
    await expect(preloads.nth(1)).toHaveAttribute('href', /playfair-display-latin-wght-normal.*\.woff2$/);
    for (const link of await preloads.all()) await expect(link).toHaveAttribute('crossorigin', '');
  });

  test('titles use Great Vibes, smaller headings Playfair Display, body text Inter', async ({ page }) => {
    await page.goto('/style-guide');
    await page.evaluate(() => document.fonts.ready);
    const fonts = await page.evaluate(() => ({
      title: getComputedStyle(document.querySelector('h1')!).fontFamily,
      heading: getComputedStyle(document.querySelector('h3')!).fontFamily,
      body: getComputedStyle(document.body).fontFamily,
      scriptLoaded: document.fonts.check('400 40px "Great Vibes"'),
      playfairLoaded: document.fonts.check('500 40px "Playfair Display Variable"'),
      interLoaded: document.fonts.check('400 16px "Inter Variable"'),
    }));
    expect(fonts.title).toMatch(/^"?Great Vibes/);
    expect(fonts.heading).toMatch(/^"?Playfair Display Variable/);
    expect(fonts.body).toMatch(/^"?Inter Variable/);
    expect(fonts.scriptLoaded).toBe(true);
    expect(fonts.playfairLoaded).toBe(true);
    expect(fonts.interLoaded).toBe(true);
  });

  test('fonts are self-hosted and use font-display: swap', async ({ page }) => {
    const fontHosts = new Set<string>();
    page.on('request', (req) => {
      if (req.resourceType() === 'font') fontHosts.add(new URL(req.url()).host);
    });
    await page.goto('/style-guide', { waitUntil: 'networkidle' });
    expect([...fontHosts]).toEqual([new URL(page.url()).host]);

    const displays = await page.evaluate(() =>
      [...document.fonts].filter((f) => /Variable|^Great Vibes$/.test(f.family)).map((f) => f.display),
    );
    expect(displays.length).toBeGreaterThan(0);
    expect(new Set(displays)).toEqual(new Set(['swap']));
  });
});

test.describe('contrast (WCAG AA)', () => {
  for (const path of pages) {
    test(`${path} has no text below AA contrast`, async ({ page }) => {
      await page.goto(path);
      expect(await contrastFailures(page)).toEqual([]);
    });
  }
});

test.describe('components', () => {
  test('buttons are at least 44px tall', async ({ page }) => {
    await page.goto('/style-guide');
    const heights = await page.locator('main .button').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    expect(heights.length).toBeGreaterThan(0);
    for (const h of heights) expect(h).toBeGreaterThanOrEqual(44);
  });

  test('wave dividers are hidden from screen readers', async ({ page }) => {
    await page.goto('/style-guide');
    const waves = page.locator('.wave');
    expect(await waves.count()).toBeGreaterThan(0);
    for (const wave of await waves.all()) await expect(wave).toHaveAttribute('aria-hidden', 'true');
  });

  test('the style guide is kept out of search results', async ({ page }) => {
    await page.goto('/style-guide');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('regular pages are not noindex', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
});

test.describe('phone width', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const path of ['/', '/style-guide']) {
    test(`${path} doesn't scroll sideways`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
