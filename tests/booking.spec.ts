import { test, expect, type Page } from '@playwright/test';
import { PAGE_PATHS, SITE } from '../src/consts';

// Never load Vanessa's real SimplePractice form from tests: answer any
// request to her portal with a small stand-in page.
test.beforeEach(async ({ page }) => {
  await page.route('https://vanessa-romance.clientsecure.me/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Stand-in form</title><p>Stand-in form</p>' }),
  );
});

// The floating button (Home also has a Send a message button in its closing panel).
const messageButton = (page: Page) =>
  page.getByRole('link', { name: 'Send a message' }).and(page.locator('.message-button'));
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Send a message' });

test.describe('on every page', () => {
  for (const path of PAGE_PATHS) {
    test(`${path} has the Schedule button and the Send a message button`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('header').getByRole('link', { name: 'Schedule an Appointment' })).toHaveAttribute(
        'href',
        SITE.scheduleUrl,
      );
      await expect(messageButton(page)).toBeVisible();
      await expect(messageButton(page)).toHaveAttribute('href', SITE.contactWidgetUrl);
    });
  }
});

test.describe('the Send a message pop-up', () => {
  test('nothing from SimplePractice loads until the button is clicked', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('clientsecure.me')) requests.push(req.url());
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(requests).toEqual([]);
    await expect(page.locator('.booking-dialog iframe')).toHaveCount(0);

    await messageButton(page).click();
    await expect(dialog(page)).toBeVisible();
    await expect(page.locator('.booking-dialog iframe')).toHaveAttribute('src', SITE.contactWidgetUrl);
    await expect(page.frameLocator('.booking-dialog iframe').getByText('Stand-in form')).toBeVisible();
  });

  test('opens in place instead of leaving the page', async ({ page }) => {
    await page.goto('/meet-vanessa');
    await messageButton(page).click();
    await expect(dialog(page)).toBeVisible();
    await expect(page).toHaveURL(/\/meet-vanessa$/);
    expect(page.context().pages()).toHaveLength(1); // no new tab
  });

  test('Esc closes it and focus returns to the button', async ({ page }) => {
    await page.goto('/');
    await messageButton(page).click();
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await expect(messageButton(page)).toBeFocused();
  });

  test('the close button closes it', async ({ page }) => {
    await page.goto('/');
    await messageButton(page).click();
    await dialog(page).getByRole('button', { name: 'Close' }).click();
    await expect(dialog(page)).toBeHidden();
  });

  test('clicking the dimmed background closes it', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await messageButton(page).click();
    await page.mouse.click(10, 10);
    await expect(dialog(page)).toBeHidden();
  });

  test('double-clicking Send a message leaves the pop-up open', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await messageButton(page).dblclick();
    await expect(dialog(page)).toBeVisible();
    await page.waitForTimeout(300);
    await expect(dialog(page)).toBeVisible();
  });

  test('a drag from inside the pop-up to the background does not close it', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await messageButton(page).click();
    const box = (await page.locator('.booking-dialog__note').boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 10);
    await page.mouse.down();
    await page.mouse.move(10, 10, { steps: 5 });
    await page.mouse.up();
    await expect(dialog(page)).toBeVisible();
  });

  test('a larger browser text size does not widen the form past 576px', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.addStyleTag({ content: 'html { font-size: 24px; }' }); // like a "Large" text setting
    await messageButton(page).click();
    const box = (await page.locator('.booking-dialog iframe').boundingBox())!;
    expect(box.width).toBeLessThan(576);
  });

  test('reopening reuses the same form instead of loading it again', async ({ page }) => {
    await page.goto('/');
    await messageButton(page).click();
    await page.keyboard.press('Escape');
    await messageButton(page).click();
    await expect(page.locator('.booking-dialog iframe')).toHaveCount(1);
  });

  test('offers the form in a new tab and the emergency numbers', async ({ page }) => {
    await page.goto('/');
    await messageButton(page).click();
    const newTab = dialog(page).getByRole('link', { name: 'Open the form in a new tab' });
    await expect(newTab).toHaveAttribute('href', SITE.contactWidgetUrl);
    await expect(newTab).toHaveAttribute('target', '_blank');
    await expect(dialog(page)).toContainText('call 911');
    await expect(dialog(page)).toContainText('call or text 988');
  });

  test('on desktop, the form stays under 576px wide, where SimplePractice switches to a header that overlaps', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await messageButton(page).click();
    const box = (await page.locator('.booking-dialog iframe').boundingBox())!;
    expect(box.width).toBeLessThan(576);
    expect(box.width).toBeGreaterThan(500);
  });

  test('has no visible title of its own (the form shows "Send Message"), but is named for screen readers', async ({
    page,
  }) => {
    await page.goto('/');
    await messageButton(page).click();
    await expect(dialog(page)).toBeVisible(); // found by its accessible name
    await expect(page.locator('.booking-dialog').getByRole('heading')).toHaveCount(0);
  });

  test('the form has an accessible title', async ({ page }) => {
    await page.goto('/');
    await messageButton(page).click();
    await expect(page.locator('.booking-dialog iframe')).toHaveAttribute('title', /SimplePractice/);
  });
});

test.describe('placement', () => {
  for (const [name, size] of [
    ['desktop', { width: 1280, height: 800 }],
    ['phone', { width: 375, height: 812 }],
  ] as const) {
    test(`on ${name}, the floating button stays out of the bottom-right corner (for the Psychology Today seal)`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      const box = (await messageButton(page).boundingBox())!;
      expect(box.x + box.width).toBeLessThan(size.width / 2 + 40);
      expect(box.y + box.height).toBeLessThanOrEqual(size.height);
    });

    test(`on ${name}, the floating button doesn't cover the end of the page`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      const button = (await messageButton(page).boundingBox())!;
      const lastLink = (await page.locator('footer a').last().boundingBox())!;
      expect(lastLink.y + lastLink.height).toBeLessThanOrEqual(button.y);
    });
  }

  test('on a phone, the header fits logo, Menu and Schedule on one line', async ({ page }) => {
    for (const width of [320, 375]) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto('/');
      const tops = await page
        .locator('.site-header__inner > :is(.logo, .menu-toggle, .header-schedule)')
        .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2)));
      expect(new Set(tops).size, `${width}px`).toBe(1);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
    }
  });

  test('on a phone, the pop-up fills the screen', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await messageButton(page).click();
    const box = (await page.locator('.booking-dialog').boundingBox())!;
    expect(Math.round(box.width)).toBe(375);
    expect(Math.round(box.height)).toBe(812);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('Send a message is a plain link that opens the form in a new tab', async ({ page }) => {
    await page.goto('/');
    await expect(messageButton(page)).toHaveAttribute('href', SITE.contactWidgetUrl);
    await expect(messageButton(page)).toHaveAttribute('target', '_blank');
    await expect(messageButton(page)).toHaveAttribute('rel', /noopener/);
  });
});
