import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { NO_SURPRISES_ACT as NSA } from '../src/data/legal';
import { contrastFailures } from './helpers';

// The site has no website privacy policy because it collects nothing itself
// (messages and scheduling go straight to SimplePractice). Keep it that way:
// adding cookies, analytics or third-party scripts would need a policy.
test('the site sets no cookies and loads nothing from other servers', async ({ page, context }) => {
  const external: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (!['localhost', '127.0.0.1'].includes(url.hostname)) external.push(req.url());
  });
  for (const path of ['/', '/contact', '/meet-vanessa', '/no-surprises-act']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(external).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});

test('the footer has no privacy policy link', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer').getByRole('link', { name: /privacy/i })).toHaveCount(0);
});

test.describe('No Surprises Act', () => {
  test('shows the client’s approved copy', async ({ page }) => {
    await page.goto('/no-surprises-act');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(NSA.heading);
    await expect(page.locator('.legal h2')).toHaveText([
      NSA.rights.heading,
      NSA.dispute.heading,
      NSA.questions.heading,
    ]);
    const main = page.locator('#main');
    for (const text of [
      NSA.intro,
      NSA.rights.text,
      ...NSA.dispute.paragraphs,
      NSA.questions.intro,
      NSA.questions.practice,
      NSA.questions.outro,
      NSA.moreInfo.before,
      NSA.moreInfo.helpDesk.before,
    ]) {
      await expect(main).toContainText(text);
    }
    await expect(page.locator('.legal__rights li')).toHaveText(NSA.rights.items);
  });

  test('phone numbers are tappable', async ({ page }) => {
    await page.goto('/no-surprises-act');
    await expect(page.locator('.legal__contact')).toContainText(`Phone: ${NSA.questions.phone.label}`);
    for (const phone of [NSA.questions.phone, NSA.moreInfo.helpDesk.phone]) {
      await expect(page.locator('#main').getByRole('link', { name: phone.label })).toHaveAttribute('href', phone.href);
    }
  });

  test('links to CMS in a new tab', async ({ page }) => {
    await page.goto('/no-surprises-act');
    const cms = page.getByRole('link', { name: NSA.moreInfo.link.label });
    await expect(cms).toHaveAttribute('href', NSA.moreInfo.link.href);
    await expect(cms).toHaveAttribute('target', '_blank');
    await expect(cms).toHaveAttribute('rel', /noopener/);
    await expect(cms).toContainText('(opens in a new tab)');
  });

  test('the footer links to it as "No Surprises Act"', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('footer').getByRole('link', { name: 'No Surprises Act' })).toHaveAttribute(
      'href',
      '/no-surprises-act',
    );
    await expect(page.locator('body')).not.toContainText('Good Faith Estimate');
  });

  // Netlify serves the redirect; the preview server doesn't, so check the rule
  test('the old /good-faith-estimate address redirects here', () => {
    const toml = readFileSync('netlify.toml', 'utf-8');
    expect(toml).toMatch(
      /\[\[redirects\]\]\s+from = "\/good-faith-estimate"\s+to = "\/no-surprises-act"\s+status = 301/,
    );
  });
});

for (const [name, size] of [
  ['desktop', { width: 1280, height: 800 }],
  ['phone', { width: 320, height: 640 }],
] as const) {
  test.describe(`on ${name}`, () => {
    test.use({ viewport: size });

    for (const path of ['/no-surprises-act']) {
      test(`${path} fits the screen and passes contrast`, async ({ page }) => {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        expect(await contrastFailures(page)).toEqual([]);
      });
    }
  });
}
