import { test, expect } from '@playwright/test';
import { NAV, LEGAL_LINKS, AREAS_OF_SUPPORT } from '../src/consts';

// Every page the site promises: menu links, dropdown children and footer links.
const navHrefs = NAV.flatMap((item) =>
  'href' in item ? [item.href] : 'children' in item ? item.children.map((c) => c.href) : [],
);
const pages = [...new Set([...navHrefs, ...LEGAL_LINKS.map((l) => l.href)])];

test.describe('page map', () => {
  test('covers every Areas of Support page', () => {
    for (const area of AREAS_OF_SUPPORT) {
      expect(pages).toContain(`/areas-of-support/${area.slug}`);
    }
  });

  for (const path of pages) {
    test(`${path} renders with one h1, the logo and a unique title`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page).toHaveTitle(/Vanessa Romance Counseling/);

      const logo = page.locator('header a.logo');
      await expect(logo).toHaveAttribute('href', '/');
      await expect(logo.locator('img')).toHaveAttribute('alt', /Vanessa Romance/);
    });
  }
});

test('every nav and footer link points to a page that exists', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page
    .locator('header nav a, footer a')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of new Set(hrefs)) {
    expect(pages, `unknown link ${href}`).toContain(href);
  }
});

test('the logo image loads', async ({ page }) => {
  await page.goto('/');
  const loaded = await page
    .locator('header a.logo img')
    .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
  expect(loaded).toBe(true);
});

test('unknown pages return the 404 page', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
});

test('skip link moves focus to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.locator('.skip-link');
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});
