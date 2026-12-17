import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { NO_SURPRISES_ACT as NSA } from '../src/data/legal';
import { PRIVACY } from '../src/data/privacy';
import { contrastFailures } from './helpers';

// The privacy page is the practice's HIPAA notice. It doesn't cover the
// website, because the site collects nothing itself (messages and
// scheduling go straight to SimplePractice). Keep it that way: adding
// cookies, analytics or third-party scripts would need a website policy.
test('the site sets no cookies and loads nothing from other servers', async ({ page, context }) => {
  const external: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (!['localhost', '127.0.0.1'].includes(url.hostname)) external.push(req.url());
  });
  for (const path of ['/', '/contact', '/meet-vanessa', '/no-surprises-act', '/privacy']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(external).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});

test.describe('Privacy Policy', () => {
  test('shows the client’s notice', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page).toHaveTitle(new RegExp(`^${PRIVACY.heading}`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(PRIVACY.heading);
    await expect(page.locator('.legal h2')).toHaveText(PRIVACY.sections.map((s) => s.heading));
    const main = page.locator('#main');
    for (const text of [
      PRIVACY.summary,
      PRIVACY.effective,
      `Last updated: ${PRIVACY.updated}`,
      ...PRIVACY.sections.flatMap((s) => s.text),
      PRIVACY.closing,
    ]) {
      await expect(main).toContainText(text);
    }
    const sections = page.locator('.legal section');
    for (const [i, s] of PRIVACY.sections.entries()) {
      await expect(sections.nth(i).locator('.legal__list > li')).toHaveCount(s.items.length);
      for (const item of s.items) await expect(sections.nth(i)).toContainText(item.text);
    }
  });

  test('lists the psychotherapy-note exceptions a to h', async ({ page }) => {
    await page.goto('/privacy');
    const notes = PRIVACY.sections.flatMap((s) => s.items).find((i) => i.subItems.length);
    expect(notes?.subItems).toHaveLength(8);
    await expect(page.locator('.legal ol[type="a"] li')).toHaveText(notes!.subItems);
  });

  // Her document's header gave her address, phone and email. They're
  // private, so the page publishes no contact details at all.
  test('publishes no private contact details', async ({ page }) => {
    await page.goto('/privacy');
    const main = page.locator('#main');
    await expect(main.locator('a[href^="tel:"], a[href^="mailto:"], address')).toHaveCount(0);
    await expect(main).not.toContainText(/@|\(\d{3}\)\s?\d{3}-\d{4}|\b(Ave|Street|St\.|Floor|Suite)\b/);
    expect(PRIVACY).not.toHaveProperty('practice');
  });

  test('the footer links to it as "Privacy Policy"', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('footer').getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
  });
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

    for (const path of ['/no-surprises-act', '/privacy']) {
      test(`${path} fits the screen and passes contrast`, async ({ page }) => {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        expect(await contrastFailures(page)).toEqual([]);
      });
    }
  });
}

// The client asked for both legal pages on the left of the page, not
// centered (#53).
test.describe('layout on desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const path of ['/privacy', '/no-surprises-act']) {
    test(`${path}: the text starts at the left of the page, in line with the logo`, async ({ page }) => {
      await page.goto(path);
      const logo = (await page.locator('header a[href="/"]').first().boundingBox())!;
      const column = (await page.locator('.legal').boundingBox())!;
      expect(Math.abs(column.x - logo.x)).toBeLessThanOrEqual(2);
      expect(column.x + column.width).toBeLessThan(900);
    });
  }
});
