import { test, expect, type Page } from '@playwright/test';
import { NAV, NAV_LINKS, SERVICES, SITE } from '../src/consts';
import { contrastFailures } from './helpers';

const dropdowns = NAV.filter((item) => !('href' in item)).map((item) => item.label);
const trigger = (page: Page, label: string) => page.getByRole('button', { name: label, exact: true });
const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' });

test.describe('desktop menu', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('every top-level item is visible and the phone toggle is hidden', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
    for (const item of NAV) {
      const el = 'href' in item ? nav(page).getByRole('link', { name: item.label, exact: true }) : trigger(page, item.label);
      await expect(el).toBeVisible();
    }
  });

  for (const label of dropdowns) {
    test(`${label} opens on click and shows its contents`, async ({ page }) => {
      await page.goto('/');
      const button = trigger(page, label);
      const menu = page.locator(`#${await button.getAttribute('aria-controls')}`);
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(menu).toBeHidden();

      await button.click();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect(menu).toBeVisible();

      await button.click();
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(menu).toBeHidden();
    });
  }

  test('opening one dropdown closes the others', async ({ page }) => {
    await page.goto('/');
    await trigger(page, 'Areas of Support').click();
    await trigger(page, 'Resources').click();
    await expect(trigger(page, 'Areas of Support')).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger(page, 'Resources')).toHaveAttribute('aria-expanded', 'true');
  });

  test('keyboard: Enter opens, Tab reaches the links, Esc closes and returns focus', async ({ page }) => {
    await page.goto('/');
    const button = trigger(page, 'Areas of Support');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Tab');
    await expect(nav(page).getByRole('link', { name: 'Parental & Childhood Wounds' })).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });

  test('Space also opens a dropdown', async ({ page }) => {
    await page.goto('/');
    const button = trigger(page, 'Resources');
    await button.focus();
    await page.keyboard.press('Space');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  test('tabbing out of a dropdown closes it', async ({ page }) => {
    await page.goto('/');
    const button = trigger(page, 'Areas of Support');
    await button.click();
    await nav(page).getByRole('link', { name: 'Emotional Wellness & Life Transitions' }).focus();
    await page.keyboard.press('Tab'); // on to the Services button
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('clicking outside closes the open dropdown', async ({ page }) => {
    await page.goto('/');
    await trigger(page, 'Resources').click();
    await page.locator('main').click();
    await expect(trigger(page, 'Resources')).toHaveAttribute('aria-expanded', 'false');
  });

  test('the Services panel shows the brief content and booking links', async ({ page }) => {
    await page.goto('/');
    await trigger(page, 'Services').click();
    const panel = page.locator('#menu-services');
    await expect(panel.getByText(SERVICES.heading)).toBeVisible();
    for (const item of SERVICES.items) await expect(panel.getByText(item)).toBeVisible();
    const schedule = panel.getByRole('link', { name: 'Schedule an Appointment' });
    await expect(schedule).toHaveAttribute('href', SITE.scheduleUrl);
    expect((await schedule.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(panel.getByRole('link', { name: 'What to expect' })).toHaveAttribute('href', '/getting-started');
  });

  test('open dropdowns stay inside the window and pass contrast', async ({ page }) => {
    await page.goto('/');
    for (const label of dropdowns) {
      await trigger(page, label).click();
      const box = await page.locator(`#${await trigger(page, label).getAttribute('aria-controls')}`).boundingBox();
      expect(box, label).not.toBeNull();
      expect(box!.x, label).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width, label).toBeLessThanOrEqual(1280);
      expect(await contrastFailures(page), label).toEqual([]);
    }
  });

  test('the menu fits on one line at the smallest desktop width', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/');
    const tops = await page.locator('.nav-list > li').evaluateAll((items) => items.map((li) => li.getBoundingClientRect().top));
    expect(new Set(tops.map(Math.round)).size).toBe(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    // Every header item stays inside the header's content width.
    const inner = (await page.locator('.site-header__inner').boundingBox())!;
    const schedule = (await page.locator('.header-schedule').boundingBox())!;
    expect(schedule.x + schedule.width).toBeLessThanOrEqual(inner.x + inner.width + 0.5);

    // And no menu link breaks onto two lines.
    const heights = await page
      .locator('.nav-list > li > .nav-link')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    expect(new Set(heights.map(Math.round)).size).toBe(1);
  });

  test('the logo is at least 64px tall so its lettering stays readable', async ({ page }) => {
    await page.goto('/');
    const box = await page.locator('header a.logo img').boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(64);
  });

  test('the header stays at the top while scrolling', async ({ page }) => {
    await page.goto('/style-guide');
    await page.mouse.wheel(0, 1500);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
    const box = await page.locator('.site-header').boundingBox();
    expect(Math.round(box!.y)).toBe(0);
  });
});

test.describe('anchor links', () => {
  for (const [name, size] of [
    ['desktop', { width: 1280, height: 800 }],
    ['phone', { width: 375, height: 812 }],
  ] as const) {
    test(`on ${name}, a section reached by #anchor isn't hidden under the sticky header`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/resources/community');
      // The stub page is short: add space above and below the section, so
      // the jump scrolls and the section could reach the very top.
      await page.evaluate(() => {
        const spacer = () => Object.assign(document.createElement('div'), { style: 'height: 2000px' });
        const target = document.querySelector('#delaware')!;
        target.before(spacer());
        target.after(spacer());
        location.hash = 'delaware';
      });
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
      const header = await page.locator('.site-header').boundingBox();
      const heading = await page.locator('#delaware').boundingBox();
      expect(heading!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
    });
  }
});

test.describe('current page', () => {
  test('a top-level page link is marked as current', async ({ page }) => {
    await page.goto('/meet-vanessa');
    await expect(nav(page).getByRole('link', { name: 'Meet Vanessa' })).toHaveAttribute('aria-current', 'page');
    await expect(nav(page).locator('[aria-current="page"]')).toHaveCount(1);
  });

  test('a dropdown page marks its link and its dropdown button', async ({ page }) => {
    await page.goto('/areas-of-support/self-worth-identity');
    await expect(nav(page).locator('a[aria-current="page"]')).toHaveAttribute('href', '/areas-of-support/self-worth-identity');
    await expect(trigger(page, 'Areas of Support')).toHaveAttribute('data-current', '');
    await expect(trigger(page, 'Resources')).not.toHaveAttribute('data-current', '');
  });
});

test.describe('phone menu', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('the menu is closed until the toggle is pressed', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Menu' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(nav(page)).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(nav(page)).toBeVisible();
  });

  test('every menu link can be reached', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    for (const label of dropdowns) await trigger(page, label).click(); // all open at once on phones
    for (const link of NAV_LINKS) {
      await expect(nav(page).locator(`a[href="${link.href}"]`).first(), link.href).toBeVisible();
    }
  });

  test('Esc closes the menu and returns focus to the toggle', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Menu' });
    await toggle.click();
    await trigger(page, 'Resources').click();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
    await expect(nav(page)).toBeHidden();
  });

  test('the open menu spans the full screen width', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    const box = await nav(page).boundingBox();
    expect(Math.round(box!.x)).toBe(0);
    expect(Math.round(box!.x + box!.width)).toBe(375);
  });

  test('the open menu fits the screen and passes contrast', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    for (const label of dropdowns) await trigger(page, label).click();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(await contrastFailures(page)).toEqual([]);
  });

  test('following a link to a section on the same page closes the menu', async ({ page }) => {
    await page.goto('/resources/community');
    await page.getByRole('button', { name: 'Menu' }).click();
    await trigger(page, 'Resources').click();
    await nav(page).getByRole('link', { name: 'Delaware' }).click();
    await expect(page).toHaveURL(/#delaware$/);
    await expect(nav(page)).toBeHidden();
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('on phones, every menu link is shown', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
    for (const link of NAV_LINKS) {
      await expect(nav(page).locator(`a[href="${link.href}"]`).first(), link.href).toBeVisible();
    }
  });

  test('on desktop, dropdowns open on hover', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.locator('#menu-resources')).toBeHidden();
    await trigger(page, 'Resources').hover();
    await expect(page.locator('#menu-resources')).toBeVisible();
  });

  test('on desktop, the mouse can cross from the button into the dropdown', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const button = await trigger(page, 'Resources').boundingBox();
    await trigger(page, 'Resources').hover();
    const link = await page.locator('#menu-resources').getByRole('link', { name: 'Crisis Resources' }).boundingBox();

    // Move straight down through the gap in small steps, like a real mouse.
    const x = button!.x + 10;
    await page.mouse.move(x, button!.y + button!.height - 2);
    await page.mouse.move(x, link!.y + link!.height / 2, { steps: 12 });
    await expect(page.locator('#menu-resources')).toBeVisible();
  });
});
