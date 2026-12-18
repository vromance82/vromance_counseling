import { test, expect } from '@playwright/test';
import { CRISIS_RESOURCES } from '../src/data/crisis';
import { lineCount } from './helpers';

const PATH = '/resources/crisis';

test.describe('Crisis Resources page', () => {
  test('shows every resource from the brief with its contact and support', async ({ page }) => {
    await page.goto(PATH);
    const rows = page.locator('.crisis-table tbody tr');
    await expect(rows).toHaveCount(CRISIS_RESOURCES.length);
    for (const [i, r] of CRISIS_RESOURCES.entries()) {
      const row = rows.nth(i);
      await expect(row.getByRole('rowheader')).toHaveText(r.name);
      await expect(row).toContainText(r.contact);
      await expect(row).toContainText(r.support);
    }
  });

  test('call and text buttons use tel: and sms: links', async ({ page }) => {
    await page.goto(PATH);
    // Scoped to the page content: the crisis strip (#8) has its own 988 links
    const main = page.locator('#main');
    await expect(main.getByRole('link', { name: 'Call 988' })).toHaveAttribute('href', 'tel:988');
    await expect(main.getByRole('link', { name: 'Text 988' })).toHaveAttribute('href', 'sms:988');
    await expect(main.getByRole('link', { name: 'Text HOME to 741741' })).toHaveAttribute('href', 'sms:741741?&body=HOME');
    await expect(main.getByRole('link', { name: 'Call 911' })).toHaveAttribute('href', 'tel:911');
  });

  test('on desktop, a resource with two actions shows them side by side', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(PATH);
    const main = page.locator('#main');
    const call = await main.getByRole('link', { name: 'Call 988' }).boundingBox();
    const text = await main.getByRole('link', { name: 'Text 988' }).boundingBox();
    expect(Math.round(text!.y)).toBe(Math.round(call!.y));
  });

  test('says the site is not monitored for emergencies', async ({ page }) => {
    await page.goto(PATH);
    await expect(page.getByText('If you are in immediate danger, call 911.')).toBeVisible();
    await expect(page.getByText('not monitored for emergencies')).toBeVisible();
  });

  test('is a real table for screen readers, with a header per row', async ({ page }) => {
    await page.goto(PATH);
    const table = page.getByRole('table', { name: 'Crisis and immediate mental health support lines' });
    await expect(table).toBeVisible();
    await expect(table.getByRole('columnheader')).toHaveText(['Resource', 'Contact', 'Support']);
    await expect(table.getByRole('rowheader')).toHaveCount(CRISIS_RESOURCES.length);
  });

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('rows stack as cards, keep their table roles, and fit the screen', async ({ page }) => {
      await page.goto(PATH);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      // Each card is full width, one below the other.
      const boxes = await page.locator('.crisis-table tbody tr').evaluateAll((rows) =>
        rows.map((r) => r.getBoundingClientRect()).map((b) => ({ top: b.top, bottom: b.bottom, width: b.width })),
      );
      for (let i = 1; i < boxes.length; i++) expect(boxes[i].top).toBeGreaterThan(boxes[i - 1].bottom);
      for (const b of boxes) expect(b.width).toBeGreaterThan(300);

      const table = page.getByRole('table', { name: 'Crisis and immediate mental health support lines' });
      await expect(table.getByRole('rowheader')).toHaveCount(CRISIS_RESOURCES.length);
    });

    test('call and text buttons are big enough to tap', async ({ page }) => {
      await page.goto(PATH);
      const heights = await page.locator('.crisis-table .button').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
      expect(heights).toHaveLength(4);
      for (const h of heights) expect(h).toBeGreaterThanOrEqual(44);
    });
  });
});

test('on desktop, the subtitle and the closing note each read as one line (#60)', async ({ page }) => {
  for (const width of [1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(PATH);
    const lead = page.locator('main header .lead');
    const note = page.locator('.crisis-note');
    await expect(lead).toContainText('These services');
    await expect(note).toContainText('Looking for ongoing support');
    expect(await lineCount(lead), `subtitle at ${width}px`).toBe(1);
    expect(await lineCount(note), `note at ${width}px`).toBe(1);
  }
});
