import { statSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import { SITE } from '../src/consts';

const hero = (page: Page) => page.locator('.hero');
const video = (page: Page) => page.locator('.hero video');
const pauseButton = (page: Page) => hero(page).getByRole('button', { name: /background video/ });

/** Collects requests for the hero video files. */
const videoRequests = (page: Page) => {
  const urls: string[] = [];
  page.on('request', (req) => {
    if (req.url().includes('/video/hero.')) urls.push(new URL(req.url()).pathname);
  });
  return urls;
};

const waitForPlaying = (page: Page) => expect(hero(page)).toHaveClass(/is-playing/, { timeout: 15_000 });

test.describe('content', () => {
  test('shows the headline, subtitle and Schedule button', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your Story. Your Voice. Your Becoming.');
    await expect(page.locator('h1')).toHaveCount(1);
    // No full stop at the end of the subtitle (#60)
    await expect(hero(page).locator('.hero__subtitle')).toHaveText(
      'Honoring what shaped you, healing what hurt you, and reclaiming who you are',
    );
    const button = hero(page).getByRole('link', { name: 'Schedule an Appointment' });
    await expect(button).toHaveAttribute('href', SITE.scheduleUrl);
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });

  test('the headline only breaks between sentences', async ({ page }) => {
    for (const width of [320, 375, 768, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const lines = await page.locator('.hero__title span').evaluateAll((spans) => spans.map((s) => s.getClientRects().length));
      expect(lines, `${width}px`).toEqual([1, 1, 1]);
    }
  });

  // The client asked for one line on desktop (#53).
  test('the headline is one line on desktop and fits the screen', async ({ page }) => {
    for (const width of [1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const title = page.locator('.hero__title');
      const { height, lineHeight, right } = await title.evaluate((el) => ({
        height: el.getBoundingClientRect().height,
        lineHeight: parseFloat(getComputedStyle(el).lineHeight),
        right: el.getBoundingClientRect().right,
      }));
      expect(height, `${width}px`).toBeLessThan(lineHeight * 1.5);
      expect(right, `${width}px`).toBeLessThanOrEqual(width);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
    }
  });

  test('fits the screen at phone width', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const box = (await hero(page).getByRole('link', { name: 'Schedule an Appointment' }).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  });
});

test.describe('poster', () => {
  test('is served as AVIF and WebP and loads first', async ({ page }) => {
    await page.goto('/');
    const sources = hero(page).locator('picture source');
    await expect(sources.first()).toHaveAttribute('type', 'image/avif');
    await expect(sources.nth(1)).toHaveAttribute('type', 'image/webp');
    const img = hero(page).locator('picture img');
    await expect(img).toHaveAttribute('loading', 'eager');
    await expect(img).toHaveAttribute('fetchpriority', 'high');
    await expect(img).toHaveAttribute('alt', '');
    await expect(img).toBeVisible();
  });
});

test.describe('video', () => {
  test('starts only after the page has loaded, then fades in over the poster', async ({ page }) => {
    const requested = videoRequests(page);
    let loadedAt = Infinity;
    const firstRequestAt: number[] = [];
    page.on('load', () => (loadedAt = Date.now()));
    page.on('request', (req) => req.url().includes('/video/hero.') && firstRequestAt.push(Date.now()));

    await page.goto('/');
    await expect(video(page)).toHaveAttribute('preload', 'none');
    await waitForPlaying(page);
    expect(requested.length).toBeGreaterThan(0);
    expect(firstRequestAt[0]).toBeGreaterThanOrEqual(loadedAt);
    await expect(video(page)).toHaveCSS('opacity', '1');
  });

  test('is muted, loops, plays inline and is hidden from screen readers', async ({ page }) => {
    await page.goto('/');
    const v = video(page);
    expect(await v.evaluate((el: HTMLVideoElement) => [el.muted, el.loop, el.playsInline])).toEqual([true, true, true]);
    await expect(page.locator('.hero__media')).toHaveAttribute('aria-hidden', 'true');
  });

  // The source clip is 720p, so every screen gets the same 720p file.
  for (const [name, width] of [
    ['desktop', 1280],
    ['phone', 375],
  ] as const) {
    test(`on ${name}, loads the 720p WebM file`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      const requested = videoRequests(page);
      await page.goto('/');
      await waitForPlaying(page);
      expect(new Set(requested)).toEqual(new Set(['/video/hero.webm']));
    });
  }

  test('the pause button stops and restarts it', async ({ page }) => {
    await page.goto('/');
    await waitForPlaying(page);
    const button = pauseButton(page);
    await expect(button).toBeVisible();
    await expect(button).toHaveAccessibleName('Pause the background video');

    await button.click();
    expect(await video(page).evaluate((el: HTMLVideoElement) => el.paused)).toBe(true);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(button).toHaveAccessibleName('Play the background video');

    await button.click();
    await expect.poll(() => video(page).evaluate((el: HTMLVideoElement) => el.paused)).toBe(false);
    await expect(button).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('poster only', () => {
  const expectPosterOnly = async (page: Page, requested: string[]) => {
    await page.waitForLoadState('networkidle');
    expect(requested).toEqual([]);
    await expect(hero(page).locator('picture img')).toBeVisible();
    await expect(hero(page)).not.toHaveClass(/is-playing/);
    await expect(pauseButton(page)).toBeHidden();
  };

  test('with reduced motion, the video never loads', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const requested = videoRequests(page);
    await page.goto('/');
    await expectPosterOnly(page, requested);
  });

  test('with data saver on, the video never loads', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true });
    });
    const requested = videoRequests(page);
    await page.goto('/');
    await expectPosterOnly(page, requested);
  });

  test('turning reduced motion on mid-visit stops the video', async ({ page }) => {
    await page.goto('/');
    await waitForPlaying(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(() => video(page).evaluate((el: HTMLVideoElement) => el.paused)).toBe(true);
    await expect(pauseButton(page)).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the poster and loads no video', async ({ page }) => {
    const requested = videoRequests(page);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(requested).toEqual([]);
    await expect(hero(page).locator('picture img')).toBeVisible();
    await expect(pauseButton(page)).toBeHidden();
  });
});

test.describe('contrast on every frame', () => {
  // Checks the real pixels behind the text: the brightest pixel under each
  // line, on the poster and on frames across the whole loop, against the
  // cream text. Strict on purpose: the sparkles are where it would fail.
  const CREAM = { r: 0xf2, g: 0xee, b: 0xeb };
  const lum = ({ r, g, b }: { r: number; g: number; b: number }) => {
    const f = (v: number) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };

  /** Luminance of the brightest pixel in a PNG, decoded in the page. */
  const brightest = (page: Page, png: Buffer) =>
    page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const { data } = ctx.getImageData(0, 0, img.width, img.height);
      const f = (v: number) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      let max = 0;
      for (let i = 0; i < data.length; i += 4) {
        max = Math.max(max, 0.2126 * f(data[i]) + 0.7152 * f(data[i + 1]) + 0.0722 * f(data[i + 2]));
      }
      return max;
    }, png.toString('base64'));

  const checkText = async (page: Page, label: string) => {
    const texts = [
      { selector: '.hero__title', needed: 3 }, // large text
      { selector: '.hero__subtitle', needed: 4.5 },
    ];
    const boxes = await Promise.all(texts.map((t) => page.locator(t.selector).boundingBox()));
    // Hide the text so only what's behind it is measured.
    await page.addStyleTag({ content: '.hero__content { visibility: hidden !important; }' });
    for (const [i, t] of texts.entries()) {
      const png = await page.screenshot({ clip: boxes[i]!, animations: 'disabled' });
      const ratio = (lum(CREAM) + 0.05) / ((await brightest(page, png)) + 0.05);
      expect(ratio, `${t.selector} on ${label}: ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(t.needed);
    }
    await page.addStyleTag({ content: '.hero__content { visibility: visible !important; }' });
  };

  for (const [name, size] of [
    ['desktop', { width: 1280, height: 800 }],
    ['phone', { width: 375, height: 812 }],
  ] as const) {
    test(`on ${name}, over the poster`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      await page.locator('.hero picture img').evaluate((img: HTMLImageElement) => img.decode());
      await checkText(page, 'the poster');
    });

    test(`on ${name}, over the video`, async ({ page }) => {
      // The loop is almost a minute long: about 115 frames to check.
      test.setTimeout(300_000);
      await page.setViewportSize(size);
      await page.goto('/');
      await waitForPlaying(page);
      await video(page).evaluate((el: HTMLVideoElement) => el.pause());
      const duration = await video(page).evaluate((el: HTMLVideoElement) => el.duration);
      for (let t = 0; t < duration; t += 0.5) {
        await video(page).evaluate(
          (el: HTMLVideoElement, time) =>
            new Promise<void>((resolve) => {
              el.addEventListener('seeked', () => requestAnimationFrame(() => requestAnimationFrame(() => resolve())), {
                once: true,
              });
              el.currentTime = time;
            }),
          t,
        );
        await checkText(page, `the frame at ${t}s`);
      }
    });
  }
});

test.describe('file sizes', () => {
  // Each visitor downloads one file: WebM (AV1) where supported, else MP4.
  const budgets = {
    'public/video/hero.webm': 3.5,
    'public/video/hero.mp4': 4.2,
  };
  for (const [file, mb] of Object.entries(budgets)) {
    test(`${file} stays under ${mb} MB`, () => {
      expect(statSync(file).size).toBeLessThan(mb * 1024 * 1024);
    });
  }
});
