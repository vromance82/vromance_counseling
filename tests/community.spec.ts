import { test, expect } from '@playwright/test';
import { DISCLAIMER, STATES } from '../src/data/community';
import { contrastFailures } from './helpers';

const PATH = '/resources/community';
const allResources = STATES.flatMap((s) => s.groups.flatMap((g) => g.resources));

test('each state has its four groups and every resource from the brief', async ({ page }) => {
  await page.goto(PATH);
  for (const state of STATES) {
    const section = page.locator(`section#${state.id}`);
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(state.name);
    await expect(section.getByRole('heading', { level: 3 })).toHaveText([
      'Community support & basic needs',
      'Mental health & substance use',
      'Domestic violence & sexual assault',
      'Additional support',
    ]);
    const names = state.groups.flatMap((g) => g.resources.map((r) => r.name));
    await expect(section.getByRole('heading', { level: 4 })).toHaveText(names);
  }
});

test('the menu links land on each state', async ({ page }) => {
  for (const state of STATES) {
    await page.goto(`${PATH}#${state.id}`);
    await expect(page.getByRole('heading', { level: 2, name: state.name })).toBeInViewport();
  }
});

test('phone and text options are tel: and sms: links', async ({ page }) => {
  await page.goto(PATH);
  for (const c of allResources.flatMap((r) => r.contacts)) {
    expect(c.href).toMatch(/^(tel|sms):/);
    await expect(page.getByRole('link', { name: c.label, exact: true }).first()).toHaveAttribute('href', c.href);
  }
  await expect(page.getByRole('link', { name: 'Call 1-800-942-6906' })).toHaveAttribute('href', 'tel:+18009426906');
});

test('website links are clean https links to the right places', async ({ page }) => {
  await page.goto(PATH);
  const hrefs = await page
    .locator('.resource__link')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
  expect(hrefs).toHaveLength(allResources.filter((r) => r.link).length);
  for (const href of hrefs) {
    expect(href).toMatch(/^https:\/\//);
    expect(href).not.toContain('utm_');
  }
  // Wrong links in the brief, fixed
  expect(hrefs).not.toContain('https://www.justice.gov/ovw/resources-victims-and-survivors');
  expect(hrefs.some((h) => h.includes('health.ny.gov/publications/4605'))).toBe(false);
  expect(hrefs).toContain('https://www.nyscadv.org/');
});

test('ends with the disclaimer and the emergency note', async ({ page }) => {
  await page.goto(PATH);
  const notice = page.locator('.notice');
  for (const text of DISCLAIMER) await expect(notice).toContainText(text);
  await expect(notice).toContainText('not monitored for emergencies');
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

    test('links in the cards are at least 24px tall to tap', async ({ page }) => {
      await page.goto(PATH);
      const heights = await page
        .locator('.resource a')
        .evaluateAll((links) => links.map((a) => Math.round(a.getBoundingClientRect().height)));
      for (const h of heights) expect(h).toBeGreaterThanOrEqual(24);
    });
  });
}
