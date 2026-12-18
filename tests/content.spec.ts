import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { bulletList, href, optionalHref, optionalText, paragraphs, photo } from '../src/data/schema';
import { PRACTICE } from '../src/consts';
import { HERO, READY } from '../src/data/home';
import { ABOUT } from '../src/data/about';
import { CONTACT } from '../src/data/contact';
import { CRISIS_INTRO } from '../src/data/crisis';

// The client's copy lives in content/*.json and is edited in TinaCMS (#3).
// These check that the pages render what's in those files, and that the
// content checks catch the mistakes an editor could make.

test.describe('content helpers', () => {
  test('paragraph fields split on blank lines', () => {
    expect(paragraphs('One.\n\nTwo.\n \nThree.\n')).toEqual(['One.', 'Two.', 'Three.']);
    expect(paragraphs('Line one\nstill one')).toEqual(['Line one\nstill one']);
  });

  test('links must be a web address, a page, or a phone/text link', () => {
    for (const ok of ['https://example.com', '/contact', 'tel:+15855550123', 'sms:988', 'mailto:a@b.co']) {
      expect(href.safeParse(ok).success, ok).toBe(true);
    }
    for (const bad of ['www.example.com', 'http://example.com', '585-555-0123', 'javascript:alert(1)']) {
      expect(href.safeParse(bad).success, bad).toBe(false);
    }
  });

  test('blank bullet points are dropped, and an emptied list still builds', () => {
    expect(bulletList().parse(['One', '', '  ', null, 'Two'])).toEqual(['One', 'Two']);
    expect(bulletList().parse([])).toEqual([]);
    expect(bulletList().parse(undefined)).toEqual([]);
  });

  test('photos must be uploads, and TinaCloud addresses are reduced to the path', () => {
    expect(photo.parse('/uploads/new.jpg')).toBe('/uploads/new.jpg');
    expect(photo.parse('https://assets.tina.io/abc-123/uploads/new.jpg')).toBe('/uploads/new.jpg');
    expect(photo.safeParse('/images/new.jpg').success).toBe(false);
    expect(photo.safeParse('/uploads/notes.pdf').success).toBe(false);
  });
});

test.describe('pages render the content files', () => {
  test('home: hero text and the "Ready to begin?" photo', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#hero-title')).toHaveText(HERO.title);
    await expect(page.locator('.hero__subtitle')).toHaveText(HERO.subtitle);

    // The uploaded photo is optimised by Astro, not served as-is.
    const photo = page.getByRole('img', { name: READY.photoAlt });
    await expect(photo).toBeVisible();
    await expect(photo).toHaveAttribute('src', /^\/_astro\//);
  });

  test('Meet Vanessa: photo from the content file', async ({ page }) => {
    await page.goto('/meet-vanessa');
    const photo = page.getByRole('img', { name: ABOUT.photoAlt });
    await expect(photo).toBeVisible();
    await expect(photo).toHaveAttribute('src', /^\/_astro\//);
  });

  test('contact: cards', async ({ page }) => {
    await page.goto('/contact');
    for (const card of [CONTACT.message, CONTACT.schedule, CONTACT.psychologyToday]) {
      const option = page.locator('.contact-option', { has: page.getByRole('heading', { name: card.heading }) });
      await expect(option).toContainText(card.text);
    }
  });

  test('crisis: page intro', async ({ page }) => {
    await page.goto('/resources/crisis');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(CRISIS_INTRO.heading);
    await expect(page.getByText(CRISIS_INTRO.lead)).toBeVisible();
  });
});

test('search engines see the states from the licenses list', async ({ page }) => {
  await page.goto('/');
  const [practice] = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) =>
    JSON.parse(t),
  );
  expect(practice.areaServed).toEqual(PRACTICE.licenses.map((l) => ({ '@type': 'State', name: l.state })));
});

// Netlify applies headers, so check the config: /admin itself (the address
// in the editing guide) and everything under it are kept out of search.
test('the editor at /admin is noindex', () => {
  const toml = readFileSync('netlify.toml', 'utf8');
  const noindex = [...toml.matchAll(/for = "([^"]+)"\s+\[headers\.values\]\s+X-Robots-Tag = "([^"]+)"/g)]
    .filter(([, , value]) => value.includes('noindex'))
    .map(([, path]) => path);
  expect(noindex).toEqual(expect.arrayContaining(['/admin', '/admin/*']));
});

// A link the editor saved empty means "no link", so it can't break the
// build; a link that is filled in is still checked.
test('an optional link may be left empty but not broken', () => {
  for (const empty of ['', '  ', null, undefined]) expect(optionalHref.parse(empty)).toBeUndefined();
  expect(optionalHref.parse('/getting-started#faq')).toBe('/getting-started#faq');
  expect(() => optionalHref.parse('getting-started')).toThrow();
});

// Tina saves a cleared optional field as "" or null: that means "not set"
// (the page leaves it out), never a failed build.
test('an optional text field may be cleared', () => {
  for (const empty of ['', '  ', null, undefined]) expect(optionalText.parse(empty)).toBeUndefined();
  expect(optionalText.parse('  Some text ')).toBe('Some text');
});
