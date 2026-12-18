import { test, expect } from '@playwright/test';
import { SITE } from '../src/consts';
import { contrastFailures, lineCount } from './helpers';

const PATH = '/contact';
const main = (page: import('@playwright/test').Page) => page.locator('#main');

test('offers a message, scheduling and the Psychology Today profile', async ({ page }) => {
  await page.goto(PATH);
  await expect(main(page).getByRole('heading', { level: 2 })).toContainText([
    'Send a Message',
    'Schedule an Appointment',
    'Psychology Today',
  ]);
  await expect(main(page).getByRole('link', { name: 'Send a Message' })).toHaveAttribute('data-booking-open');
  await expect(main(page).getByRole('link', { name: 'Schedule an Appointment' })).toHaveAttribute(
    'href',
    SITE.scheduleUrl,
  );
  const profile = main(page).getByRole('link', { name: /View My Profile/ });
  await expect(profile).toHaveAttribute('href', SITE.psychologyTodayUrl);
  await expect(profile).toHaveAttribute('target', '_blank');
});

test('shows only the cards: no visible heading or intro, content centered (#51)', async ({ page }) => {
  await page.goto(PATH);
  const h1 = main(page).getByRole('heading', { level: 1 });
  await expect(h1).toHaveText('Contact');
  await expect(h1).toHaveClass(/visually-hidden/);
  await expect(main(page).locator('.eyebrow, .lead')).toHaveCount(0);
  await expect(main(page)).not.toContainText('Get in touch');
  for (const el of await main(page).locator('.contact-option, .practice, .notice').all()) {
    await expect(el).toHaveCSS('text-align', 'center');
  }
});

test('the Send a Message button opens the booking pop-up', async ({ page }) => {
  await page.goto(PATH);
  await main(page).getByRole('link', { name: 'Send a Message' }).click();
  await expect(page.getByRole('dialog', { name: 'Send a Message' })).toBeVisible();
  await expect(page).toHaveURL(/\/contact$/);
});

// The client removed the "Telehealth Only" section under the cards (#53).
test('has no "Telehealth Only" section, only the cards and the emergency notice', async ({ page }) => {
  await page.goto(PATH);
  await expect(main(page)).not.toContainText('Telehealth Only');
  await expect(page.getByRole('list', { name: 'Licensed in' })).toHaveCount(0);
  await expect(main(page).locator('section')).toHaveCount(2);
});

test('says it is not monitored for emergencies, with 911 and 988 links', async ({ page }) => {
  await page.goto(PATH);
  const notice = main(page).locator('.notice');
  await expect(notice).toContainText('not monitored for emergencies');
  await expect(notice.getByRole('link', { name: '911' })).toHaveAttribute('href', 'tel:911');
  await expect(notice.getByRole('link', { name: '988' })).toHaveAttribute('href', 'tel:988');
  await expect(notice.getByRole('link', { name: 'Crisis Resources' })).toHaveAttribute('href', '/resources/crisis');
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

test('on desktop, the three options sit side by side', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(PATH);
  const tops = await page
    .locator('.contact-option')
    .evaluateAll((cards) => cards.map((c) => Math.round(c.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
});

test('the warning has no full stop and reads as one line from tablet width (#60)', async ({ page }) => {
  for (const width of [768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(PATH);
    const title = page.locator('.notice__title');
    await expect(title).toHaveText('This website and its contact form are not monitored for emergencies');
    expect(await lineCount(title), `at ${width}px`).toBe(1);
  }
});
