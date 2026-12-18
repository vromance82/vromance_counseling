import { test, expect } from '@playwright/test';
import { SITE } from '../src/consts';
import { FAQS, INDIVIDUAL_THERAPY } from '../src/data/getting-started';
import { contrastFailures } from './helpers';

const PATH = '/getting-started';
const items = (page: import('@playwright/test').Page) => page.locator('#faq details');

test('the Individual Therapy card shows its points and Schedule link', async ({ page }) => {
  await page.goto(PATH);
  const card = page.getByRole('article', { name: INDIVIDUAL_THERAPY.heading });
  if (INDIVIDUAL_THERAPY.text) await expect(card).toContainText(INDIVIDUAL_THERAPY.text);
  // The client's update (#53) is three points and no text above them.
  await expect(card.locator('li')).toHaveText(INDIVIDUAL_THERAPY.features);
  expect(INDIVIDUAL_THERAPY.features).toHaveLength(3);
  await expect(card.getByRole('link', { name: 'Schedule an Appointment' })).toHaveAttribute('href', SITE.scheduleUrl);
});

test('lists all nine questions from the brief, all closed', async ({ page }) => {
  await page.goto(PATH);
  await expect(items(page)).toHaveCount(9);
  for (const [i, faq] of FAQS.entries()) {
    await expect(items(page).nth(i).locator('summary')).toHaveText(faq.question);
    await expect(items(page).nth(i)).not.toHaveAttribute('open');
  }
});

test('questions open and close by click and by keyboard', async ({ page }) => {
  await page.goto(PATH);
  const first = items(page).first();
  const answer = first.locator('.faq__answer');
  await expect(answer).toBeHidden();

  await first.locator('summary').click();
  await expect(first).toHaveAttribute('open');
  await expect(answer).toBeVisible();
  await first.locator('summary').click();
  await expect(answer).toBeHidden();

  await first.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(answer).toBeVisible();
  await page.keyboard.press('Space');
  await expect(answer).toBeHidden();
});

test('more than one answer can be open at once', async ({ page }) => {
  await page.goto(PATH);
  await items(page).nth(0).locator('summary').click();
  await items(page).nth(1).locator('summary').click();
  await expect(items(page).nth(0)).toHaveAttribute('open');
  await expect(items(page).nth(1)).toHaveAttribute('open');
});

test('the insurance answer lists every plan in one list for both states (#51)', async ({ page }) => {
  await page.goto(PATH);
  const insurance = items(page).filter({ hasText: 'Do you accept insurance?' });
  await insurance.locator('summary').click();
  await expect(insurance.getByRole('list')).toHaveCount(1);
  for (const plan of ['Aetna', 'Providence Health Plan', 'Highmark BCBS of Western New York', 'Horizon Blue Cross']) {
    await expect(insurance.getByRole('listitem').filter({ hasText: plan })).toBeVisible();
  }
  await expect(insurance).not.toContainText('In New York:');
  await expect(insurance).not.toContainText('In Delaware:');
});

test('has FAQ structured data matching the questions on the page', async ({ page }) => {
  await page.goto(PATH);
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(json!);
  expect(data['@type']).toBe('FAQPage');
  expect(data.mainEntity.map((q: { name: string }) => q.name)).toEqual(FAQS.map((f) => f.question));
  for (const q of data.mainEntity) expect(q.acceptedAnswer.text.length).toBeGreaterThan(20);
});

test('offers a message link for other questions', async ({ page }) => {
  await page.goto(PATH);
  await expect(page.locator('.faq__more').getByRole('link', { name: 'Send a Message' })).toHaveAttribute(
    'data-booking-open',
  );
});

for (const [name, size] of [
  ['desktop', { width: 1280, height: 800 }],
  ['phone', { width: 320, height: 640 }],
] as const) {
  test.describe(`on ${name}`, () => {
    test.use({ viewport: size });

    test('fits the screen and passes contrast with every answer open', async ({ page }) => {
      await page.goto(PATH);
      await items(page).evaluateAll((all) => all.forEach((d) => d.setAttribute('open', '')));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(await contrastFailures(page)).toEqual([]);
    });

    test('questions are at least 44px tall to tap', async ({ page }) => {
      await page.goto(PATH);
      const heights = await page
        .locator('#faq summary')
        .evaluateAll((all) => all.map((s) => Math.round(s.getBoundingClientRect().height)));
      for (const h of heights) expect(h).toBeGreaterThanOrEqual(44);
    });
  });
}

// Vanessa's wording for the fee (#53).
test('the fee answer gives the price, session length and payment options', async ({ page }) => {
  await page.goto(PATH);
  const fee = items(page).filter({ has: page.locator('summary', { hasText: 'How much do you charge?' }) });
  await fee.locator('summary').click();
  await expect(fee.locator('.faq__answer')).toHaveText(
    'My fee is $175 for a 50-60 minute session. I accept major debit/credit cards, Health Savings Accounts, and Flexible Spending Accounts (if applicable).',
  );
});

test('the "needs and stressors" line has no trailing ellipsis (#60)', async ({ page }) => {
  await page.goto(PATH);
  const line = page.getByText(/needs and stressors are/);
  await expect(line).toBeVisible();
  await expect(line).not.toContainText('…');
});
