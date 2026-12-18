import { test, expect } from '@playwright/test';
import { AREAS_OF_SUPPORT, PAGE_PATHS } from '../src/consts';

// Every page the site promises: menu links, dropdown children and footer links.
const pages = PAGE_PATHS;

test.describe('page map', () => {
  test('covers every Areas of Support page', () => {
    for (const area of AREAS_OF_SUPPORT) {
      expect(pages).toContain(`/areas-of-support/${area.slug}`);
    }
  });

  for (const path of pages) {
    test(`${path} renders with one h1, the logo and a unique title`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page).toHaveTitle(/Vanessa Romance Counseling/);

      const logo = page.locator('header a.logo');
      await expect(logo).toHaveAttribute('href', '/');
      await expect(logo.locator('img')).toHaveAttribute('alt', /Vanessa Romance/);
    });

    // The footer's wave starts from cream, so a page ending on another
    // colour would show a cream band above it.
    test(`${path} ends on the page background, where the footer wave starts`, async ({ page }) => {
      await page.goto(path);
      const { last, body } = await page.evaluate(() => {
        const body = getComputedStyle(document.body).backgroundColor;
        const color = getComputedStyle(document.querySelector('main')!.lastElementChild!).backgroundColor;
        // A transparent block shows the body colour behind it
        return { last: color === 'rgba(0, 0, 0, 0)' ? body : color, body };
      });
      expect(last).toBe(body);
    });
  }
});

test('every nav and footer link points to a page that exists', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page
    .locator('header nav a, footer a')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of new Set(hrefs)) {
    if (href?.startsWith('http')) continue; // e.g. the Schedule button
    expect(pages, `unknown link ${href}`).toContain(href?.split('#')[0]);
  }
});

test('every #anchor link in the menu lands on a matching section', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page
    .locator('header nav a[href*="#"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of new Set(hrefs)) {
    const [path, id] = href.split('#');
    await page.goto(path);
    await expect(page.locator(`[id="${id}"]`), `missing #${id} on ${path}`).toHaveCount(1);
  }
});

test('the logo image loads', async ({ page }) => {
  await page.goto('/');
  const loaded = await page
    .locator('header a.logo img')
    .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
  expect(loaded).toBe(true);
});

// Speed budget: what a visitor downloads before any video starts. Measured
// uncompressed (the preview server doesn't gzip), so it is stricter than
// production. Video is left out; it has its own budget in the hero ticket.
const PAGE_BUDGET_BYTES = 300 * 1024;

test.describe('speed budget', () => {
  for (const path of pages) {
    test(`${path} loads under ${PAGE_BUDGET_BYTES / 1024} KB before video`, async ({ page }) => {
      const sizes: { url: string; bytes: number }[] = [];
      page.on('response', async (response) => {
        if (response.request().resourceType() === 'media') return;
        const body = await response.body().catch(() => null);
        if (body) sizes.push({ url: response.url(), bytes: body.length });
      });
      await page.goto(path, { waitUntil: 'networkidle' });

      const total = sizes.reduce((sum, s) => sum + s.bytes, 0);
      const heaviest = [...sizes].sort((a, b) => b.bytes - a.bytes).slice(0, 3);
      expect(total, `heaviest: ${JSON.stringify(heaviest)}`).toBeLessThan(PAGE_BUDGET_BYTES);
    });
  }

  test('the header logo is a small raster copy, not the 150 KB SVG', async ({ page }) => {
    const logoRequests: { url: string; bytes: number }[] = [];
    page.on('response', async (response) => {
      if (!/\/logo\./.test(response.url())) return;
      const body = await response.body().catch(() => null);
      logoRequests.push({ url: response.url(), bytes: body?.length ?? 0 });
    });
    await page.goto('/', { waitUntil: 'networkidle' });

    expect(logoRequests.length).toBeGreaterThan(0);
    for (const req of logoRequests) {
      expect(req.url).not.toMatch(/\.svg$/);
      expect(req.bytes).toBeLessThan(10 * 1024);
    }
  });
});

test('unknown pages return the 404 page', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page Not Found');
});

test('skip link moves focus to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.locator('.skip-link');
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

// Screen reader users jump between landmarks (header, nav, main, footer…),
// so text outside them is easy to miss (#22). Decorative pieces such as the
// footer wave have no text; the skip link and the pop-up are exempt.
test.describe('landmarks', () => {
  for (const path of pages) {
    test(`${path} keeps all its content inside landmarks`, async ({ page }) => {
      await page.goto(path);
      const stray = await page.$$eval('body > *', (els) =>
        els
          .filter((el) => !['SCRIPT', 'STYLE', 'DIALOG', 'HEADER', 'MAIN', 'FOOTER', 'ASIDE', 'NAV'].includes(el.tagName))
          .filter((el) => !el.classList.contains('skip-link'))
          .filter((el) => (el as HTMLElement).innerText.trim() !== '')
          .map((el) => el.outerHTML.slice(0, 80)),
      );
      expect(stray).toEqual([]);
    });
  }
});

// Menu labels from the client (#51, #53), and page titles on one line in
// the Great Vibes script on a desktop screen.
test('the menu links to Getting Started/FAQ’s and What is Trauma?', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.getByRole('link', { name: 'Getting Started/FAQ’s', exact: true })).toHaveAttribute(
    'href',
    '/getting-started',
  );
  await nav.getByRole('button', { name: 'Resources' }).click();
  await expect(nav.getByRole('link', { name: 'What is Trauma?', exact: true })).toHaveAttribute(
    'href',
    '/resources/trauma',
  );
});

test('the menu fits on one line from 1024px', async ({ page }) => {
  for (const width of [1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const tops = await page
      .getByRole('navigation', { name: 'Main' })
      .locator(':scope > ul > li')
      .evaluateAll((items) => items.map((li) => Math.round(li.getBoundingClientRect().top)));
    expect(new Set(tops).size, `${width}px`).toBe(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
  }
});

test.describe('page titles on desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const path of pages.filter((p) => p !== '/' && p !== '/contact')) {
    test(`${path}: one line, script font, inside the page`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const h1 = page.locator('main h1');
      const { lines, font, left, right } = await h1.evaluate((el) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return {
          lines: Math.round(r.height / parseFloat(cs.lineHeight)),
          font: cs.fontFamily,
          left: r.left,
          right: r.right,
        };
      });
      expect(lines).toBe(1);
      expect(font).toContain('Great Vibes');
      expect(left).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(1280);
    });
  }
});

test('long legal and article headings stay in the serif; section headings use the script', async ({ page }) => {
  const font = (sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).fontFamily);
  await page.goto('/privacy');
  expect(await font('.legal h2')).toContain('Playfair Display');
  await page.goto('/resources/trauma');
  expect(await font('.trauma-article h2')).toContain('Playfair Display');
  expect(await font('#resources-title')).toContain('Great Vibes');
  await page.goto('/getting-started');
  expect(await font('main h2')).toContain('Great Vibes');
});

test('the script font is self-hosted and preloaded', async ({ page }) => {
  await page.goto('/');
  const preload = page.locator('link[rel="preload"][as="font"][href*="great-vibes"]');
  await expect(preload).toHaveCount(1);
  expect(await preload.getAttribute('href')).toMatch(/^\//);
});

// The closing boxes say "Let’s Do This!" (#53), with only the heading and
// the buttons, no text under the heading (#51).
for (const path of ['/', '/meet-vanessa', ...AREAS_OF_SUPPORT.map((a) => `/areas-of-support/${a.slug}`)]) {
  test(`${path}: "Let’s Do This!" has no text under the heading`, async ({ page }) => {
    await page.goto(path);
    const heading = page.locator('#ready-title');
    await expect(heading).toHaveText('Let’s Do This!');
    const box = heading.locator('xpath=..');
    await expect(box.locator('p')).toHaveCount(0);
    await expect(box.locator('xpath=..').getByRole('link', { name: 'Schedule an Appointment' })).toBeVisible();
  });
}

// The client wants no small label above any page title (#51). The "Fun
// Fact" card heading on Meet Vanessa uses the same style but stays: it's a
// heading of its own, not a label above the page title.
for (const path of pages) {
  test(`${path}: no small label above the page title`, async ({ page }) => {
    await page.goto(path);
    const before = await page.locator('main h1').evaluate((h1) => {
      const labels: string[] = [];
      for (let el = h1.previousElementSibling; el; el = el.previousElementSibling) {
        if (el.classList.contains('eyebrow')) labels.push(el.textContent ?? '');
      }
      return labels;
    });
    expect(before).toEqual([]);
  });
}

// The card heading is "Fun Facts": it holds two (#53).
test('Meet Vanessa keeps its "Fun Facts" card heading', async ({ page }) => {
  await page.goto('/meet-vanessa');
  await expect(page.getByRole('heading', { level: 2, name: 'Fun Facts', exact: true })).toBeVisible();
});

// Vanessa wants every label and title in title case, e.g. "Getting
// Started", "Crisis Resources" (#53). Short joining words (and, of,
// with…) stay lowercase, as in her own titles. FAQ questions are
// sentences, so they aren't checked.
const MINOR = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'into', 'is', 'of', 'on', 'or', 'the', 'to', 'with']);
const notTitleCase = (label: string) =>
  label
    .split(/\s+/)
    .filter((w) => /^[“"(]?[a-z]/.test(w))
    .some((w) => !MINOR.has(w.replace(/[^a-z]/gi, '').toLowerCase()) || w === label.split(/\s+/)[0]);

test('labels and titles are in title case on every page', async ({ page }) => {
  const found: string[] = [];
  for (const path of pages) {
    await page.goto(path);
    const labels = await page
      .locator(
        'main h1, main h2, main h3, nav a, nav button, .crisis-strip a, .crisis-strip__inner > span:first-child, a.button, .message-button, footer h2, footer h3',
      )
      .evaluateAll((els) =>
        els.map((el) => {
          const copy = el.cloneNode(true) as HTMLElement;
          copy.querySelectorAll('.visually-hidden, [aria-hidden="true"]').forEach((n) => n.remove());
          return copy.textContent!.replace(/\s+/g, ' ').trim();
        }),
      );
    for (const label of labels) if (label && notTitleCase(label)) found.push(`${path}: ${label}`);
  }
  expect([...new Set(found)]).toEqual([]);
});
