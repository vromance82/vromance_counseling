import { test, expect } from '@playwright/test';
import { contrastFailures } from './helpers';
import { PAGE_PATHS, TITLE_CASE_MINOR_WORDS } from '../src/consts';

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

  test('the style guide shows the script font for page titles and major headings', async ({ page }) => {
    await page.goto('/style-guide');
    const fonts = await page
      .locator('.type-scale dd')
      .evaluateAll((els) => els.map((el) => [el.textContent!.trim(), getComputedStyle(el).fontFamily]));
    const font = (text: string) => fonts.find(([t]) => t === text)?.[1];
    expect(font('Getting Started')).toMatch(/^"?Great Vibes/);
    expect(font('Understanding the Wounds We Carry into Adulthood')).toMatch(/^"?Great Vibes/);
    expect(font('How These Wounds Can Show Up in Adulthood')).toMatch(/^"?Playfair Display Variable/);
    // Drawn at the size the Areas, privacy and trauma pages really use.
    const sample = await page.getByText('How These Wounds Can Show Up in Adulthood', { exact: true }).evaluate((el) => getComputedStyle(el).fontSize);
    await page.goto('/privacy');
    expect(await page.locator('main h2.heading-serif').first().evaluate((el) => getComputedStyle(el).fontSize)).toBe(sample);
  });

  test('the style guide lists the title case rule and its joining words', async ({ page }) => {
    await page.goto('/style-guide');
    const rules = page.locator('.rules');
    await expect(rules).toContainText('Title case for every title, heading, menu label and button');
    await expect(rules).toContainText(TITLE_CASE_MINOR_WORDS.join(', '));
  });

  test('the style guide shows each spacing step at its real size', async ({ page }) => {
    await page.goto('/style-guide');
    const rows = await page.locator('.space-scale:not(.space-scale--layout) .space-scale__row').evaluateAll((els) =>
      els.map((el) => [el.querySelector('code')!.textContent, el.querySelector<HTMLElement>('.space-scale__bar')!.offsetWidth]),
    );
    expect(rows).toEqual([
      ['--space-3xs', 4],
      ['--space-2xs', 8],
      ['--space-xs', 12],
      ['--space-s', 16],
      ['--space-m', 24],
      ['--space-l', 32],
      ['--space-xl', 48],
      ['--space-2xl', 80],
      ['--space-3xl', 128],
    ]);

    // The fluid layout tokens are shown at their size for this window.
    const layout = await page.locator('.space-scale--layout .space-scale__row').evaluateAll((els) =>
      els.map((el) => {
        const token = el.querySelector('code')!.textContent!;
        const probe = document.createElement('div');
        probe.style.width = `var(${token})`;
        document.body.append(probe);
        const expected = probe.offsetWidth;
        probe.remove();
        return [token, el.querySelector<HTMLElement>('.space-scale__bar')!.offsetWidth === expected && expected > 0];
      }),
    );
    expect(layout).toEqual([
      ['--section-space', true],
      ['--gutter', true],
    ]);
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
