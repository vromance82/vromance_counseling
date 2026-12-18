import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { AREAS_OF_SUPPORT, SITE } from '../src/consts';
import { AREAS, AREAS_HEADING } from '../src/data/areas';
import { contrastFailures, lineCount } from './helpers';

const path = (slug: string) => `/areas-of-support/${slug}`;

for (const area of AREAS_OF_SUPPORT) {
  const content = AREAS[area.slug];

  test.describe(area.title, () => {
    test('shows its heading, intro and the areas to explore', async ({ page }) => {
      await page.goto(path(area.slug));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(content.heading ?? area.title);
      for (const text of content.intro) await expect(page.locator('#main')).toContainText(text);
      await expect(page.getByRole('heading', { level: 2, name: AREAS_HEADING })).toBeVisible();

      const items = page.locator('.area-item');
      await expect(items).toHaveCount(content.items.length);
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
    for (const text of [...content.intro, ...content.items.flatMap((i) => [i.title, i.text])]) {
      expect(text).not.toMatch(/^[“”"]|[“”"]$|Content\s*:/);
    }
  }
});

// Client edits round 2 (#53)
test('"Areas we may explore" cards end without a period', () => {
  for (const content of Object.values(AREAS)) {
    for (const item of content.items) expect(item.text).not.toMatch(/\.$/);
  }
});

test('Parental & Caregiver Wounds asks its question, with examples, two sections and a quote', async ({ page }) => {
  await page.goto(path('parental-caregiver-wounds'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What Are Parental & Caregiver Wounds?');
  await expect(page.getByRole('heading', { level: 2 })).toContainText([
    'Examples of Parental & Caregiver Wounds',
    'How These Wounds Can Show Up in Adulthood',
    'What Does Healing Look Like?',
    AREAS_HEADING,
  ]);
  const examples = page.locator('.area-section__list li');
  await expect(examples).toHaveCount(8);
  await expect(examples.first().locator('strong')).toHaveText('Childhood emotional neglect:');
  await expect(page.locator('.area-quote')).toHaveText(
    '“Healing is possible regardless of whether the relationship with your parent or caregiver continues, changes, or no longer exists.”',
  );
  await expect(page.locator('.area-item h3')).toHaveText([
    'Mother and Father Wounds',
    'Childhood Unmet Emotional Needs',
    'Difficult Family Dynamics',
    'Childhood Trauma & Unresolved Experiences',
  ]);
});

test('the other areas have no extra sections or quote', async ({ page }) => {
  await page.goto(path('self-worth-identity'));
  await expect(page.locator('.area-section')).toHaveCount(0);
  await expect(page.locator('.area-quote')).toHaveCount(0);
});

test('the old Parental & Childhood Wounds address redirects to the new one', () => {
  const toml = readFileSync('netlify.toml', 'utf8');
  expect(toml).toMatch(
    /\[\[redirects\]\]\s+from = "\/areas-of-support\/parental-childhood-wounds"\s+to = "\/areas-of-support\/parental-caregiver-wounds"\s+status = 301/,
  );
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
      await page.locator('.cta-card').scrollIntoViewIfNeeded();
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

// The text keeps a readable line length (at most 640px, about 70
// characters), however wide the title is. On left-aligned pages it shares
// the title's left edge; two pages center their intro instead (#60).
const CENTERED = ['self-worth-identity', 'relationships-boundaries'];
for (const width of [1280, 375]) {
  test(`at ${width}px the text starts under the title and stays a readable width`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const area of AREAS_OF_SUPPORT) {
      await page.goto(path(area.slug));
      const boxes = await page
        .locator('main h1, .area-intro header p, .area-section')
        .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect));
      const [title, ...text] = boxes;
      for (const box of text) {
        if (!CENTERED.includes(area.slug)) {
          expect(Math.abs(box.left - title.left), area.slug).toBeLessThanOrEqual(1);
        }
        expect(box.width, area.slug).toBeLessThanOrEqual(641);
      }
    }
  });
}

// Section headings stay on one line on desktop, even when wider than the
// text column (#53), and never run off the page.
test('section headings are one line on desktop', async ({ page }) => {
  for (const width of [1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path('parental-caregiver-wounds'));
    await page.evaluate(() => document.fonts.ready);
    const headings = await page.locator('.area-section h2').evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          text: el.textContent,
          lines: Math.round(r.height / parseFloat(getComputedStyle(el).lineHeight)),
          right: r.right,
        };
      }),
    );
    expect(headings.map((h) => h.text)).toContain('How These Wounds Can Show Up in Adulthood');
    for (const h of headings) {
      expect(h.lines, `${width}px: ${h.text}`).toBe(1);
      expect(h.right, `${width}px: ${h.text}`).toBeLessThanOrEqual(width);
    }
  }
});

test.describe('final walkthrough (#60)', () => {
  test('Self-Worth & Identity and Relationships & Boundaries center their title and intro', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const area of AREAS_OF_SUPPORT) {
      await page.goto(path(area.slug));
      const centered = CENTERED.includes(area.slug);
      const header = page.locator('.area-intro header');
      await expect(header, area.slug).toHaveCSS('text-align', centered ? 'center' : 'start');
      if (centered) {
        const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);
        for (const el of [header, page.locator('main h1')]) {
          const box = (await el.boundingBox())!;
          expect(Math.abs(box.x + box.width / 2 - pageWidth / 2), area.slug).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  test('the Parental & Caregiver Wounds quote is two centered lines on desktop', async ({ page }) => {
    for (const width of [1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path('parental-caregiver-wounds'));
      const quote = page.locator('.area-quote p');
      expect(await lineCount(quote), `at ${width}px`).toBe(2);
      await expect(quote).toHaveCSS('text-align', 'center');
      // Balanced: the two lines are about the same length
      const widths = await quote.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const lines = new Map<number, number>();
        for (const r of range.getClientRects()) {
          const top = Math.round(r.top / 10);
          lines.set(top, (lines.get(top) ?? 0) + r.width);
        }
        return [...lines.values()];
      });
      expect(Math.min(...widths) / Math.max(...widths), `at ${width}px`).toBeGreaterThan(0.8);
    }
  });

  test('the "Let\u2019s Do This!" card is centered', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(path('self-worth-identity'));
    const box = (await page.locator('.cta-card').boundingBox())!;
    const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(Math.abs(box.x + box.width / 2 - pageWidth / 2)).toBeLessThanOrEqual(1);
    expect(box.width).toBeLessThanOrEqual(640);
  });
});
