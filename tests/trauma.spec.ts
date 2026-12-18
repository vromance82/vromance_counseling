import { test, expect } from '@playwright/test';
import { SITE } from '../src/consts';
import { TRAUMA } from '../src/data/trauma';
import { contrastFailures, lineCount } from './helpers';

const PATH = '/resources/trauma';

test('shows the heading, subtitle, intro and all four sections in order', async ({ page }) => {
  await page.goto(PATH);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(TRAUMA.heading);
  // No "Resources" label above the title (#51)
  await expect(page.locator('.trauma-intro .eyebrow')).toHaveCount(0);
  const main = page.locator('#main');
  await expect(main).toContainText(TRAUMA.subtitle);
  for (const text of TRAUMA.intro) await expect(main).toContainText(text);

  await expect(page.locator('.trauma-article h2')).toHaveText(TRAUMA.sections.map((s) => s.heading));
  await expect(main).toContainText(TRAUMA.closingLine);
});

test('every list item from the brief is shown, with its term', async ({ page }) => {
  await page.goto(PATH);
  for (const section of TRAUMA.sections) {
    const el = page.locator(`section#${section.id}`);
    for (const block of section.blocks) {
      if (typeof block === 'string') {
        await expect(el).toContainText(block);
        continue;
      }
      for (const item of block.items) {
        await expect(el.getByRole('listitem').filter({ hasText: item.text })).toContainText(
          item.term ? `${item.term}: ${item.text}` : item.text,
        );
      }
    }
  }
});

test('helpful resources are clean links to the right sites', async ({ page }) => {
  await page.goto(PATH);
  const links = page.locator('.trauma-resources a');
  await expect(links).toHaveCount(3);
  const hrefs = await links.evaluateAll((all) => all.map((a) => a.getAttribute('href') ?? ''));
  for (const href of hrefs) {
    expect(href).toMatch(/^https:\/\//);
    expect(href).not.toContain('utm_');
  }
  await expect(page.getByRole('link', { name: /National Center for PTSD/ })).toHaveAttribute(
    'href',
    'https://www.ptsd.va.gov/',
  );
  expect(hrefs.some((h) => h.includes('mentalhealth.org'))).toBe(false);
});

test('ends with a gentle Schedule / Send a Message block', async ({ page }) => {
  await page.goto(PATH);
  const cta = page.locator('.trauma-cta');
  // The client dropped the heading and the first sentence (#51)
  await expect(cta.getByRole('heading')).toHaveCount(0);
  await expect(cta).not.toContainText('When you feel ready');
  await expect(cta).not.toContainText('We can move at your pace');
  await expect(cta).toContainText(/^\s*If you’d like to talk about whether trauma-informed therapy is right for you/);
  await expect(cta.getByRole('link', { name: 'Schedule an Appointment' })).toHaveAttribute('href', SITE.scheduleUrl);
  await expect(cta.getByRole('link', { name: 'Send a Message' })).toHaveAttribute('data-booking-open');
});

test('the article keeps a readable line length on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(PATH);
  const width = await page.locator('.trauma-article p').first().evaluate((p) => p.getBoundingClientRect().width);
  const fontSize = await page.locator('.trauma-article p').first().evaluate((p) => parseFloat(getComputedStyle(p).fontSize));
  // About 75 characters at most (an average character is ~0.5em)
  expect(width / (fontSize * 0.5)).toBeLessThanOrEqual(80);
});

for (const [name, size] of [
  ['desktop', { width: 1280, height: 800 }],
  ['phone', { width: 320, height: 640 }],
] as const) {
  test.describe(`on ${name}`, () => {
    test.use({ viewport: size });

    test('fits the screen and passes contrast', async ({ page }) => {
      await page.goto(PATH);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(await contrastFailures(page)).toEqual([]);
    });
  });
}

// Client edits round 2 (#53)
test.describe('layout on desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('the text starts at the left of the page, in line with the logo', async ({ page }) => {
    await page.goto(PATH);
    const logo = (await page.locator('header a[href="/"]').first().boundingBox())!;
    for (const sel of ['.trauma-intro .prose', '.trauma-article']) {
      const box = (await page.locator(sel).boundingBox())!;
      expect(Math.abs(box.x - logo.x), sel).toBeLessThanOrEqual(2);
    }
  });

  test('the closing line is centered on the page and larger than the text', async ({ page }) => {
    await page.goto(PATH);
    const line = page.locator('.closing-line');
    const { center, align, size, body } = await line.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const p = document.querySelector('.trauma-article p')!;
      return {
        center: r.left + r.width / 2,
        align: getComputedStyle(el).textAlign,
        size: parseFloat(getComputedStyle(el).fontSize),
        body: parseFloat(getComputedStyle(p).fontSize),
      };
    });
    expect(Math.abs(center - 640)).toBeLessThanOrEqual(10);
    expect(align).toBe('center');
    expect(size).toBeGreaterThan(body * 1.5);
  });
});

test('the intro no longer has the "Understanding these patterns" paragraph', async ({ page }) => {
  await page.goto(PATH);
  await expect(page.locator('#main')).not.toContainText('Understanding these patterns is not about blaming yourself');
});

test('the closing line is two lines, with "life that feels" kept together (#60)', async ({ page }) => {
  for (const width of [768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(PATH);
    expect(await lineCount(page.locator('.closing-line')), `at ${width}px`).toBe(2);
    expect(await lineCount(page.locator('.closing-line .nowrap'))).toBe(1);
    await expect(page.locator('.closing-line .nowrap')).toHaveText('life that feels');
  }
});
