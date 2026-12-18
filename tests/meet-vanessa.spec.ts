import { test, expect } from '@playwright/test';
import { SITE } from '../src/consts';
import { ABOUT } from '../src/data/about';
import { contrastFailures, lineCount } from './helpers';

const PATH = '/meet-vanessa';

test('shows the heading, intro and every bio paragraph from the brief', async ({ page }) => {
  await page.goto(PATH);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(ABOUT.heading);
  const main = page.locator('#main');
  for (const text of [...ABOUT.intro, ...ABOUT.approach, ...ABOUT.background.paragraphs]) {
    await expect(main).toContainText(text);
  }
});

test('lists both degrees with their schools', async ({ page }) => {
  await page.goto(PATH);
  const degrees = page.locator('.degree');
  await expect(degrees).toHaveCount(ABOUT.background.degrees.length);
  for (const [i, d] of ABOUT.background.degrees.entries()) {
    await expect(degrees.nth(i)).toContainText(d.degree);
    await expect(degrees.nth(i)).toContainText(d.school);
  }
});

test('the fun fact is a named aside, with no unfinished sentence', async ({ page }) => {
  await page.goto(PATH);
  const aside = page.getByRole('complementary', { name: ABOUT.funFact.heading });
  await expect(aside).toContainText('Brooklyn');
  await expect(aside).toContainText('our conversations are legendary!!!😀');
  for (const text of ABOUT.funFact.paragraphs) expect(text).not.toMatch(/—\s*$/);
});

test('the headshot loads straight away as AVIF or WebP, sized for the screen', async ({ page }) => {
  await page.goto(PATH);
  const img = page.locator('img.about-hero__photo');
  await expect(img).toHaveAttribute('alt', ABOUT.photoAlt);
  await expect(img).toHaveAttribute('loading', 'eager');
  expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  expect(await img.evaluate((el: HTMLImageElement) => el.currentSrc)).toMatch(/\.(avif|webp)/);
  await expect(page.locator('picture:has(img.about-hero__photo) source[type="image/avif"]')).toHaveAttribute(
    'srcset',
    /\s\d+w/,
  );
});

test('ends with Schedule and Send a Message', async ({ page }) => {
  await page.goto(PATH);
  const cta = page.locator('.cta-card');
  await expect(cta.getByRole('link', { name: 'Schedule an Appointment' })).toHaveAttribute('href', SITE.scheduleUrl);
  await expect(cta.getByRole('link', { name: 'Send a Message' })).toHaveAttribute('data-booking-open');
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

test('on desktop, the photo sits beside the heading', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(PATH);
  const photo = (await page.locator('img.about-hero__photo').boundingBox())!;
  const heading = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
  expect(heading.x).toBeGreaterThan(photo.x + photo.width);
});

// The title shares its row with the photo: on a small desktop it wraps
// inside its text column instead of running past it (#51 review).
test('the title stays inside its column on a small desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.goto('/meet-vanessa');
  await page.evaluate(() => document.fonts.ready);
  const { title, column } = await page.locator('.about-hero h1').evaluate((h1) => ({
    title: h1.getBoundingClientRect().right,
    column: h1.parentElement!.getBoundingClientRect().right,
  }));
  expect(title).toBeLessThanOrEqual(column + 0.5);
});

test.describe('final walkthrough (#60)', () => {
  test('"The Heart Behind the Work" is one line on desktop', async ({ page }) => {
    for (const width of [1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(PATH);
      expect(await lineCount(page.locator('main h1')), `at ${width}px`).toBe(1);
    }
  });

  test('the "Let\u2019s Do This!" card is centered and no wider than it needs to be', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(PATH);
    const card = page.locator('.cta-card');
    const box = (await card.boundingBox())!;
    const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(Math.abs(box.x + box.width / 2 - pageWidth / 2)).toBeLessThanOrEqual(1);
    expect(box.width).toBeLessThanOrEqual(640);
    await expect(card.locator('h2')).toHaveCSS('text-align', 'center');
  });
});
