import { test, expect } from '@playwright/test';
import { GOOD_FAITH_ESTIMATE as GFE, PRIVACY } from '../src/data/legal';
import { contrastFailures } from './helpers';

test.describe('Privacy Policy', () => {
  test('shows the date, intro and every section', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(PRIVACY.heading);
    await expect(page.locator('#main')).toContainText(`Last updated: ${PRIVACY.updated}`);
    await expect(page.locator('.legal h2')).toHaveText(PRIVACY.sections.map((s) => s.heading));
    for (const text of PRIVACY.sections.flatMap((s) => s.paragraphs)) {
      await expect(page.locator('#main')).toContainText(text);
    }
  });

  test('says the site is not for emergencies', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page.locator('#main')).toContainText('not monitored for emergencies');
  });

  test('links to SimplePractice’s policy and offers a message', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page.getByRole('link', { name: /SimplePractice privacy policy/ })).toHaveAttribute(
      'href',
      'https://www.simplepractice.com/privacy/',
    );
    await expect(page.locator('.legal__questions a')).toHaveAttribute('data-booking-open');
  });

  // The policy promises these, so keep the site honest
  test('the site sets no cookies and loads nothing from other servers', async ({ page, context }) => {
    const external: string[] = [];
    page.on('request', (req) => {
      const url = new URL(req.url());
      if (!['localhost', '127.0.0.1'].includes(url.hostname)) external.push(req.url());
    });
    for (const path of ['/', '/privacy', '/contact', '/meet-vanessa']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
    }
    expect(external).toEqual([]);
    expect(await context.cookies()).toEqual([]);
  });
});

test.describe('Good Faith Estimate', () => {
  test('shows the standard CMS notice', async ({ page }) => {
    await page.goto('/good-faith-estimate');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(GFE.heading);
    const main = page.locator('#main');
    await expect(main).toContainText(GFE.lead);
    await expect(main).toContainText(GFE.intro);
    await expect(page.locator('.legal__rights li')).toHaveText(GFE.rights);
    await expect(main).toContainText('$400');
    await expect(main).toContainText(GFE.moreInfo.text);
  });

  test('links to CMS and the No Surprises Help Desk', async ({ page }) => {
    await page.goto('/good-faith-estimate');
    await expect(page.getByRole('link', { name: 'Visit cms.gov/nosurprises' })).toHaveAttribute(
      'href',
      'https://www.cms.gov/nosurprises',
    );
    await expect(page.getByRole('link', { name: 'Call 1-800-985-3059' })).toHaveAttribute('href', 'tel:+18009853059');
  });

  test('explains how to ask for an estimate', async ({ page }) => {
    await page.goto('/good-faith-estimate');
    const request = page.locator('.legal__request');
    await expect(request).toContainText(GFE.request.text);
    await expect(request.getByRole('link', { name: GFE.request.link })).toHaveAttribute('data-booking-open');
  });
});

for (const [name, size] of [
  ['desktop', { width: 1280, height: 800 }],
  ['phone', { width: 320, height: 640 }],
] as const) {
  test.describe(`on ${name}`, () => {
    test.use({ viewport: size });

    for (const path of ['/privacy', '/good-faith-estimate']) {
      test(`${path} fits the screen and passes contrast`, async ({ page }) => {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        expect(await contrastFailures(page)).toEqual([]);
      });
    }
  });
}
