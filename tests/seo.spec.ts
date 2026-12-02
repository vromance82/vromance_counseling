import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { PAGE_PATHS } from '../src/consts';

// SEO (#21): titles, descriptions, share tags, sitemap, robots.txt,
// structured data and redirects from the old WordPress site.
const SITE_URL = 'https://vanessaromancecounseling.com';

test('every page has its own title and description', async ({ page }) => {
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();
  for (const path of PAGE_PATHS) {
    await page.goto(path);
    const title = await page.title();
    const description = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
    expect(description.length, `${path} description length`).toBeGreaterThan(50);
    expect(description.length, `${path} description length`).toBeLessThanOrEqual(160);
    expect(titles.get(title), `${path} repeats the title of ${titles.get(title)}`).toBeUndefined();
    expect(descriptions.get(description), `${path} repeats the description of ${descriptions.get(description)}`).toBeUndefined();
    titles.set(title, path);
    descriptions.set(description, path);
  }
});

test.describe('share tags', () => {
  for (const path of PAGE_PATHS) {
    test(`${path} has Open Graph and Twitter card tags`, async ({ page }) => {
      await page.goto(path);
      const og = (property: string) => page.locator(`meta[property="og:${property}"]`);
      await expect(og('title')).toHaveAttribute('content', await page.title());
      await expect(og('description')).toHaveAttribute(
        'content',
        (await page.locator('meta[name="description"]').getAttribute('content'))!,
      );
      await expect(og('url')).toHaveAttribute('content', new URL(path, SITE_URL).href);
      await expect(og('image')).toHaveAttribute('content', `${SITE_URL}/og-image.png`);
      await expect(og('image:alt')).toHaveAttribute('content', /Vanessa Romance/);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    });
  }

  test('the share image is a 1200x630 PNG under 200 KB', async ({ request }) => {
    const res = await request.get('/og-image.png');
    expect(res.status()).toBe(200);
    const png = Buffer.from(await res.body());
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect({ width: png.readUInt32BE(16), height: png.readUInt32BE(20) }).toEqual({ width: 1200, height: 630 });
    expect(png.length).toBeLessThan(200 * 1024);
  });
});

test('the sitemap lists every page, and nothing kept out of search', async ({ request }) => {
  const res = await request.get('/sitemap.xml');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('xml');
  const locs = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs.sort()).toEqual(PAGE_PATHS.map((path) => new URL(path, SITE_URL).href).sort());
  expect(locs.join()).not.toContain('style-guide');
});

test('robots.txt allows crawling and points to the sitemap', async ({ request }) => {
  const res = await request.get('/robots.txt');
  expect(res.status()).toBe(200);
  const text = await res.text();
  expect(text).toContain('User-agent: *');
  expect(text).not.toMatch(/Disallow: \/\s/);
  expect(text).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
});

test('pages kept out of search say so', async ({ page }) => {
  for (const path of ['/style-guide', '/no-such-page']) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]'), path).toHaveAttribute('content', /noindex/);
  }
});

/** Every JSON-LD block on a page, parsed. */
async function structuredData(page: import('@playwright/test').Page, path: string) {
  await page.goto(path);
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.map((text) => JSON.parse(text));
}

test('the home page describes the practice for search engines', async ({ page }) => {
  const [practice] = await structuredData(page, '/');
  expect(practice).toMatchObject({
    '@context': 'https://schema.org',
    '@type': 'MedicalBusiness',
    name: 'Vanessa Romance Mental Health Counseling, P.C.',
    url: `${SITE_URL}/`,
    telephone: '+15856061047',
    areaServed: [
      { '@type': 'State', name: 'New York' },
      { '@type': 'State', name: 'Delaware' },
    ],
  });
  expect(practice).not.toHaveProperty('address'); // telehealth only
});

test('Getting Started marks up every FAQ for search engines', async ({ page }) => {
  const [faq] = await structuredData(page, '/getting-started');
  expect(faq['@type']).toBe('FAQPage');
  const questions = await page.locator('details summary').allTextContents();
  expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(questions.map((q) => q.trim()));
});

// Netlify applies these, so the preview server can't follow them: check the
// config instead. The old URLs come from the WordPress site's sitemap.
test('old WordPress URLs redirect to the new pages', () => {
  const toml = readFileSync('netlify.toml', 'utf8');
  const redirects = [...toml.matchAll(/from = "([^"]+)"\s+to = "([^"]+)"\s+status = (\d+)/g)].map(
    ([, from, to, status]) => ({ from, to, status }),
  );
  expect(redirects).toEqual(
    expect.arrayContaining([
      { from: '/about-me', to: '/meet-vanessa', status: '301' },
      { from: '/faqs', to: '/getting-started', status: '301' },
    ]),
  );
  for (const { to } of redirects) expect(PAGE_PATHS).toContain(to);
});
