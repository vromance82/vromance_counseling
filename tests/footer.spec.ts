import { test, expect, type Page } from '@playwright/test';
import { LEGAL_LINKS, NAV_LINKS, PAGE_PATHS, SITE, STUDIO_CREDIT } from '../src/consts';
import { contrastFailures, lineCount } from './helpers';

const footer = (page: Page) => page.locator('footer.site-footer');
const credit = (page: Page) => footer(page).getByRole('link', { name: STUDIO_CREDIT.label });

test.describe('on every page', () => {
  for (const path of PAGE_PATHS) {
    test(`${path} has the footer with the Made by Doable credit`, async ({ page }) => {
      await page.goto(path);
      await expect(footer(page)).toBeVisible();
      await expect(credit(page)).toBeVisible();
      await expect(credit(page)).toHaveAttribute('href', 'https://hidoable.com');
    });
  }
});

test.describe('content', () => {
  // Under the logo and the practice name (#53): her line, no telehealth line.
  test('shows the tagline, the practice name and copyright year', async ({ page }) => {
    await page.goto('/');
    await expect(footer(page).locator('.site-footer__tagline')).toHaveText('Virtual Therapy for Adults in NYS & DE');
    await expect(footer(page).locator('.site-footer__practice')).toHaveText(SITE.name);
    await expect(footer(page)).not.toContainText('Telehealth Only');
    await expect(footer(page)).toContainText(`© ${new Date().getFullYear()} ${SITE.name}`);
  });

  test('links every menu page, the legal pages and Crisis Resources', async ({ page }) => {
    await page.goto('/');
    const hrefs = await footer(page)
      .locator('a')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    const pages = new Set(NAV_LINKS.filter((l) => !l.href.includes('#')).map((l) => l.href));
    for (const href of [...pages, ...LEGAL_LINKS.map((l) => l.href), '/resources/crisis']) {
      expect(hrefs, href).toContain(href);
    }
    await expect(footer(page).getByRole('link', { name: 'Crisis Resources (988)' })).toHaveAttribute(
      'href',
      '/resources/crisis',
    );
  });

  test('the menu is a navigation landmark named Footer', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Footer' })).toBeVisible();
  });

  test('the logo loads and links home', async ({ page }) => {
    await page.goto('/meet-vanessa');
    const logo = footer(page).locator('a.site-footer__logo');
    await expect(logo).toHaveAttribute('href', '/');
    const img = logo.locator('img');
    await expect(img).toHaveAttribute('alt', /Vanessa Romance/);
    await img.scrollIntoViewIfNeeded();
    expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  });
});

test.describe('the Made by Doable credit', () => {
  test('shows the Doable mark next to its text', async ({ page }) => {
    await page.goto('/');
    await expect(credit(page).locator('svg')).toBeVisible();
    await expect(credit(page)).toHaveText(STUDIO_CREDIT.label);
    expect((await credit(page).boundingBox())!.height).toBeGreaterThanOrEqual(24);
  });

  test('is small but still accessible (#51)', async ({ page }) => {
    await page.goto('/');
    const { height, fontSize, mark } = await credit(page).evaluate((a) => ({
      height: a.getBoundingClientRect().height,
      fontSize: parseFloat(getComputedStyle(a).fontSize),
      mark: a.querySelector('svg')!.getBoundingClientRect().height,
    }));
    // Smaller than before (36px tall, 22px mark)...
    expect(height).toBeLessThan(36);
    expect(mark).toBeLessThan(22);
    // ...but never under the 24px tap target, and the text stays readable
    expect(height).toBeGreaterThanOrEqual(24);
    expect(fontSize).toBeGreaterThanOrEqual(12);
  });

  test('opens hidoable.com in the same tab, without nofollow', async ({ page }) => {
    await page.goto('/');
    await expect(credit(page)).not.toHaveAttribute('target', /.+/);
    await expect(credit(page)).not.toHaveAttribute('rel', /nofollow/);
  });

  test('on desktop, it sits at the right end of the bottom row', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const row = (await footer(page).locator('.site-footer__bottom').boundingBox())!;
    const box = (await credit(page).boundingBox())!;
    expect(Math.abs(row.x + row.width - (box.x + box.width))).toBeLessThanOrEqual(1);
  });
});

for (const [name, size] of [
  ['desktop', { width: 1280, height: 800 }],
  ['phone', { width: 320, height: 640 }],
] as const) {
  test.describe(`on ${name}`, () => {
    test.use({ viewport: size });

    test('fits the screen and passes contrast', async ({ page }) => {
      await page.goto('/meet-vanessa');
      await footer(page).scrollIntoViewIfNeeded();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(await contrastFailures(page)).toEqual([]);
    });

    test('links are at least 24px tall to tap', async ({ page }) => {
      await page.goto('/meet-vanessa');
      const heights = await footer(page)
        .locator('a')
        .evaluateAll((links) => links.map((a) => Math.round(a.getBoundingClientRect().height)));
      for (const h of heights) expect(h).toBeGreaterThanOrEqual(24);
    });

    test('nothing sits below the footer', async ({ page }) => {
      await page.goto('/meet-vanessa');
      const gap = await page.evaluate(
        () => document.documentElement.scrollHeight - (document.querySelector('footer')!.getBoundingClientRect().bottom + scrollY),
      );
      expect(Math.round(gap)).toBeLessThanOrEqual(0);
    });

    test('the floating Send a Message button never covers the credit', async ({ page }) => {
      await page.goto('/meet-vanessa');
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      const button = (await page.locator('a.message-button').boundingBox())!;
      const box = (await credit(page).boundingBox())!;
      const overlaps =
        box.x < button.x + button.width &&
        button.x < box.x + box.width &&
        box.y < button.y + button.height &&
        button.y < box.y + box.height;
      expect(overlaps).toBe(false);
    });
  });
}

test.describe('final walkthrough (#60)', () => {
  test('the logo is in scale with the rest of the footer', async ({ page }) => {
    await page.goto('/');
    const box = (await footer(page).locator('.site-footer__logo img').boundingBox())!;
    expect(box.height).toBe(64);
  });

  test('the practice name fits on one line', async ({ page }) => {
    for (const width of [375, 768, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const name = footer(page).locator('.site-footer__practice');
      expect(await lineCount(name), `at ${width}px`).toBe(1);
      const fits = await name.evaluate((el) => el.scrollWidth <= el.parentElement!.clientWidth + 1);
      expect(fits, `at ${width}px`).toBe(true);
    }
  });
});
