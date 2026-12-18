import { test, expect, type Page } from '@playwright/test';
import { PAGE_PATHS, SITE } from '../src/consts';
import { INTRO, SIGNS, TELEHEALTH, QUOTE, READY } from '../src/data/home';
import { contrastFailures, lineCount } from './helpers';

// Never load the real SimplePractice form from tests.
test.beforeEach(async ({ page }) => {
  await page.route('https://vanessa-romance.clientsecure.me/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Stand-in form</title><p>Stand-in form</p>' }),
  );
});

const main = (page: Page) => page.locator('main');
const ready = (page: Page) => page.locator('section', { has: page.getByRole('heading', { name: READY.heading }) });

test.describe('sections', () => {
  // The cards come straight after the hero, then the intro (#53).
  test('come in order below the hero', async ({ page }) => {
    await page.goto('/');
    const headings = await main(page).locator('h2').allTextContents();
    expect(headings.map((h) => h.trim())).toEqual([SIGNS.heading, INTRO.heading, TELEHEALTH.heading, READY.heading]);
  });

  test('the cards and the intro have no periods at the end (#53)', () => {
    for (const point of SIGNS.cards.flatMap((c) => c.points)) expect(point).not.toMatch(/\.$/);
    for (const text of INTRO.paragraphs) expect(text).not.toMatch(/[^.]\.$/);
  });

  test('the intro shows the client’s three paragraphs', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('section', { has: page.getByRole('heading', { name: INTRO.heading }) });
    for (const text of INTRO.paragraphs) await expect(section.getByText(text, { exact: true })).toBeVisible();
  });

  test('three cards, each with three points and a link to its Areas of Support page', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('.signs__card');
    await expect(cards).toHaveCount(3);
    for (const [i, card] of SIGNS.cards.entries()) {
      const el = cards.nth(i);
      await expect(el.getByRole('heading', { level: 3 })).toHaveText(card.title);
      await expect(el.locator('li')).toHaveText(card.points);
      const link = el.getByRole('link', { name: `Explore ${card.link.label}` });
      await expect(link).toHaveAttribute('href', card.link.href);
      expect(PAGE_PATHS).toContain(card.link.href);
    }
  });

  test('telehealth lists its points and both states and licences', async ({ page }) => {
    await page.goto('/');
    const states = page.getByRole('list', { name: 'Licensed in' });
    for (const state of TELEHEALTH.states) {
      await expect(states.getByText(state.name)).toBeVisible();
      await expect(states.getByText(state.license, { exact: true })).toBeVisible();
    }
    await expect(main(page).locator('.telehealth__points li')).toHaveText(TELEHEALTH.points.map((p) => p.text));
  });

  test('"Insurances Accepted" links to the questions on Getting Started (#60)', async ({ page }) => {
    await page.goto('/');
    await expect(main(page).getByRole('link', { name: 'Insurances Accepted (see FAQ’s)' })).toHaveAttribute(
      'href',
      '/getting-started#faq',
    );
  });

  test('the quote is credited to Jim Rohn', async ({ page }) => {
    await page.goto('/');
    const figure = main(page).locator('figure', { has: page.locator('blockquote') });
    await expect(figure.locator('blockquote')).toContainText(QUOTE.text);
    await expect(figure.locator('figcaption')).toHaveText(QUOTE.author);
  });
});

test.describe('Ready to begin?', () => {
  test('has the Schedule and Send a Message buttons', async ({ page }) => {
    await page.goto('/');
    const schedule = ready(page).getByRole('link', { name: 'Schedule an Appointment' });
    await expect(schedule).toHaveAttribute('href', SITE.scheduleUrl);
    const message = ready(page).getByRole('link', { name: 'Send a Message' });
    await expect(message).toHaveAttribute('href', SITE.contactWidgetUrl);
    for (const button of [schedule, message]) {
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  });

  test('Send a Message opens the pop-up in place', async ({ page }) => {
    await page.goto('/');
    await ready(page).getByRole('link', { name: 'Send a Message' }).click();
    await expect(page.getByRole('dialog', { name: 'Send a Message' })).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test('without JavaScript, Send a Message opens the form in a new tab', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    const message = ready(page).getByRole('link', { name: 'Send a Message' });
    await expect(message).toHaveAttribute('target', '_blank');
    await expect(message).toHaveAttribute('rel', /noopener/);
    await context.close();
  });

  test('the headshot is a described, lazy-loaded AVIF/WebP picture with a fixed size', async ({ page }) => {
    await page.goto('/');
    const picture = ready(page).locator('picture');
    await expect(picture.locator('source').first()).toHaveAttribute('type', 'image/avif');
    await expect(picture.locator('source').nth(1)).toHaveAttribute('type', 'image/webp');
    const img = picture.locator('img');
    await expect(img).toHaveAttribute('alt', READY.photoAlt);
    await expect(img).toHaveAttribute('loading', 'lazy');
    await expect(img).toHaveAttribute('width', /\d+/);
    await expect(img).toHaveAttribute('height', /\d+/);
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  });
});

for (const [name, size] of [
  ['desktop', { width: 1280, height: 800 }],
  ['small laptop', { width: 960, height: 800 }],
  ['tablet', { width: 768, height: 1024 }],
  ['phone', { width: 320, height: 640 }],
] as const) {
  test.describe(`on ${name}`, () => {
    test.use({ viewport: size });

    test('the Ready panel leaves room for its text and buttons', async ({ page }) => {
      await page.goto('/');
      const panel = (await ready(page).locator('.ready').boundingBox())!;
      const text = (await ready(page).locator('.ready__text').boundingBox())!;
      expect(text.width).toBeGreaterThanOrEqual(Math.min(288, panel.width - 80));
      for (const link of await ready(page).locator('.ready__actions a').all()) {
        const box = (await link.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(panel.x);
        expect(box.x + box.width).toBeLessThanOrEqual(panel.x + panel.width);
      }
    });

    test('fits the screen and passes contrast', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' }); // keep the hero still
      await page.goto('/');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(await contrastFailures(page)).toEqual([]);
    });
  });
}

// "Understanding the Wounds We Carry into Adulthood" is one line on desktop,
// shrinking to fit when needed, and never cut off (#53).
test('the intro heading is one line on desktop and fits the page', async ({ page }) => {
  for (const width of [1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const h2 = page.locator('#intro-title');
    const box = await h2.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(el);
      return {
        lines: Math.round(r.height / parseFloat(getComputedStyle(el).lineHeight)),
        textLeft: range.getBoundingClientRect().left,
        textRight: range.getBoundingClientRect().right,
        page: document.documentElement.clientWidth,
      };
    });
    expect(box.lines, `${width}px`).toBe(1);
    expect(box.textLeft, `${width}px`).toBeGreaterThanOrEqual(0);
    expect(box.textRight, `${width}px`).toBeLessThanOrEqual(box.page);
  }
});

test.describe('final walkthrough (#60)', () => {
  test('"New York & Delaware" stays on one line in the telehealth heading', async ({ page }) => {
    for (const width of [320, 375, 768, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      await expect(page.locator('#telehealth-title')).toContainText('New York & Delaware');
      expect(await lineCount(page.locator('#telehealth-title .nowrap')), `at ${width}px`).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    }
  });

  test('the "Let\u2019s Do This!" card is narrower, centered, with its heading centered', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const card = ready(page).locator('.ready');
    const box = (await card.boundingBox())!;
    const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(box.width).toBeLessThanOrEqual(832);
    expect(Math.abs(box.x + box.width / 2 - pageWidth / 2)).toBeLessThanOrEqual(1);
    await expect(card.locator('h2')).toHaveCSS('text-align', 'center');
  });

  test.describe('the quote rolls', () => {
    const rolling = (page: Page) => page.locator('[data-rolling-quote]');
    const offset = (page: Page) =>
      rolling(page)
        .locator('.rolling-quote__track')
        .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);

    test('from left to right while it is on screen', async ({ page }) => {
      await page.goto('/');
      await rolling(page).scrollIntoViewIfNeeded();
      await expect(rolling(page)).toHaveClass(/is-running/);
      const before = await offset(page);
      await page.waitForTimeout(600);
      expect(await offset(page)).toBeGreaterThan(before);
    });

    test('stops when it scrolls off screen', async ({ page }) => {
      await page.goto('/');
      await rolling(page).scrollIntoViewIfNeeded();
      await expect(rolling(page)).toHaveClass(/is-running/);
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(rolling(page)).not.toHaveClass(/is-running/);
    });

    test('the pause button stops and restarts it', async ({ page }) => {
      await page.goto('/');
      await rolling(page).scrollIntoViewIfNeeded();
      const pause = page.getByRole('button', { name: 'Pause the moving quote' });
      await pause.click();
      await expect(rolling(page)).not.toHaveClass(/is-running/);
      const play = page.getByRole('button', { name: 'Play the moving quote' });
      await expect(play).toHaveAttribute('aria-pressed', 'true');
      await play.click();
      await expect(rolling(page)).toHaveClass(/is-running/);
    });

    test('screen readers get the quote once, as plain text', async ({ page }) => {
      await page.goto('/');
      await expect(rolling(page).locator('.rolling-quote__window')).toHaveAttribute('aria-hidden', 'true');
      await expect(rolling(page).locator('blockquote')).toHaveCount(1);
    });

    test('with reduced motion, the quote stays still', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      await expect(rolling(page).locator('.rolling-quote__window')).toBeHidden();
      await expect(rolling(page).locator('blockquote')).toBeVisible();
      await expect(page.getByRole('button', { name: /moving quote/ })).toBeHidden();
    });

    test('leaves no gap in the loop on very wide screens', async ({ page }) => {
      for (const width of [1280, 2560, 3840]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/');
        const [windowWidth, copyWidth] = await rolling(page).evaluate((el) => [
          el.querySelector('.rolling-quote__window')!.getBoundingClientRect().width,
          el.querySelector('.rolling-quote__item')!.getBoundingClientRect().width,
        ]);
        expect(copyWidth, `at ${width}px`).toBeGreaterThanOrEqual(windowWidth - 1);
      }
    });

    test('the window is always covered where the loop restarts, even with a short quote', async ({ page }) => {
      for (const width of [1280, 3840]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/');
        for (const short of [false, true]) {
          const gaps = await rolling(page).evaluate((el, short) => {
            if (short) {
              for (const item of el.querySelectorAll('.rolling-quote__item')) item.textContent = '“Short.”';
            }
            const win = el.querySelector('.rolling-quote__window')!.getBoundingClientRect();
            const track = el.querySelector<HTMLElement>('.rolling-quote__track')!;
            const [first, second] = el.querySelectorAll('.rolling-quote__item');
            track.style.animation = 'none';
            // The two ends of the loop: the start (shifted left by one copy)
            // and the end (back at 0), which look the same when it restarts.
            return ['translateX(-50%)', 'translateX(0)'].map((transform) => {
              track.style.transform = transform;
              const covering = transform === 'translateX(0)' ? first : second;
              const box = covering.getBoundingClientRect();
              return Math.max(0, box.left - win.left) + Math.max(0, win.right - box.right);
            });
          }, short);
          expect(gaps, `at ${width}px${short ? ', short quote' : ''}`).toEqual([0, 0]);
        }
      }
    });

    test('only the Home quote rolls', async ({ page }) => {
      await page.goto('/areas-of-support/parental-caregiver-wounds');
      await expect(page.locator('[data-rolling-quote]')).toHaveCount(0);
    });
  });
});
