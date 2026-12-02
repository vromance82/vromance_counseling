import { test, expect } from '@playwright/test';
import { AREAS_OF_SUPPORT, SITE } from '../src/consts';
import { AREAS, AREAS_HEADING } from '../src/data/areas';
import { contrastFailures } from './helpers';

const path = (slug: string) => `/areas-of-support/${slug}`;

for (const area of AREAS_OF_SUPPORT) {
  const content = AREAS[area.slug];

  test.describe(area.title, () => {
    test('shows its heading, intro and five areas to explore', async ({ page }) => {
      await page.goto(path(area.slug));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(area.title);
      await expect(page.locator('#main')).toContainText(content.intro);
      await expect(page.getByRole('heading', { level: 2, name: AREAS_HEADING })).toBeVisible();

      const items = page.locator('.area-item');
      await expect(items).toHaveCount(5);
      for (const [i, item] of content.items.entries()) {
        await expect(items.nth(i).getByRole('heading', { level: 3 })).toHaveText(item.title);
        await expect(items.nth(i)).toContainText(item.text);
      }
    });

    test('has its own description for search results', async ({ page }) => {
      await page.goto(path(area.slug));
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description).toBe(content.description);
      expect(description!.length).toBeLessThanOrEqual(160);
    });

    test('links to Getting Started, Schedule and the other three areas', async ({ page }) => {
      await page.goto(path(area.slug));
      const main = page.locator('#main');
      await expect(main.getByRole('link', { name: 'Getting Started' })).toHaveAttribute('href', '/getting-started');
      await expect(main.getByRole('link', { name: 'Schedule an Appointment' })).toHaveAttribute(
        'href',
        SITE.scheduleUrl,
      );

      const others = page.getByRole('navigation', { name: 'Other areas of support' }).getByRole('link');
      const hrefs = await others.evaluateAll((links) => links.map((a) => a.getAttribute('href')));
      expect(hrefs).toEqual(AREAS_OF_SUPPORT.filter((a) => a.slug !== area.slug).map((a) => path(a.slug)));
    });
  });
}

test('the copy has no leftover quote marks or labels from the brief', () => {
  for (const content of Object.values(AREAS)) {
    for (const text of [content.intro, ...content.items.flatMap((i) => [i.title, i.text])]) {
      expect(text).not.toMatch(/^[“”"]|[“”"]$|Content\s*:/);
    }
  }
});

for (const [name, size] of [
  ['desktop', { width: 1280, height: 800 }],
  ['phone', { width: 320, height: 640 }],
] as const) {
  test.describe(`on ${name}`, () => {
    test.use({ viewport: size });

    test('fits the screen and passes contrast', async ({ page }) => {
      await page.goto(path('self-worth-identity'));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await page.locator('.area-cta').scrollIntoViewIfNeeded();
      expect(await contrastFailures(page)).toEqual([]);
    });
  });
}

test('on desktop, the five cards sit three to a row', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(path('relationships-boundaries'));
  const tops = await page
    .locator('.area-item')
    .evaluateAll((items) => items.map((el) => Math.round(el.getBoundingClientRect().top)));
  expect(new Set(tops.slice(0, 3)).size).toBe(1);
  expect(tops[3]).toBeGreaterThan(tops[0]);
});
