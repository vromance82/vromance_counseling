import { test, expect, type Page } from '@playwright/test';
import { NAV, LEGAL_LINKS } from '../src/consts';

const navHrefs = NAV.flatMap((item) =>
  'href' in item ? [item.href] : 'children' in item ? item.children.map((c) => c.href) : [],
);
const pages = [...new Set([...navHrefs, ...LEGAL_LINKS.map((l) => l.href), '/style-guide'])];

/** Every visible piece of text that fails WCAG AA against its background. */
async function contrastFailures(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(() => {
    const parse = (c: string) => {
      const m = c.match(/rgba?\(([^)]+)\)/);
      if (!m) return null;
      const [r, g, b, a = '1'] = m[1].split(/[\s,/]+/).filter(Boolean);
      return { r: +r, g: +g, b: +b, a: +a };
    };
    const lum = ({ r, g, b }: { r: number; g: number; b: number }) => {
      const f = (v: number) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const background = (el: Element | null) => {
      for (let node = el; node; node = node.parentElement) {
        const bg = parse(getComputedStyle(node).backgroundColor);
        if (bg && bg.a > 0.5) return bg;
      }
      return { r: 255, g: 255, b: 255, a: 1 };
    };

    const failures: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set<Element>();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!el || seen.has(el) || !n.textContent?.trim()) continue;
      seen.add(el);
      if (el.closest('[aria-hidden="true"], .skip-link, .visually-hidden, script, style')) continue;
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      if (style.visibility === 'hidden' || style.display === 'none' || rect.width === 0) continue;

      const fg = parse(style.color);
      if (!fg) continue;
      const bg = background(el);
      const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
      const ratio = (hi + 0.05) / (lo + 0.05);
      const size = parseFloat(style.fontSize);
      const bold = parseInt(style.fontWeight, 10) >= 700;
      const large = size >= 24 || (bold && size >= 18.66);
      const needed = large ? 3 : 4.5;
      if (ratio < needed) {
        failures.push(`${ratio.toFixed(2)} < ${needed}: "${n.textContent.trim().slice(0, 40)}" (${style.color} on rgb(${bg.r}, ${bg.g}, ${bg.b}))`);
      }
    }
    return failures;
  });
}

test.describe('fonts', () => {
  test('only the heading font is preloaded', async ({ page }) => {
    await page.goto('/');
    const preloads = page.locator('link[rel="preload"][as="font"]');
    await expect(preloads).toHaveCount(1);
    await expect(preloads).toHaveAttribute('href', /playfair-display-latin-wght-normal.*\.woff2$/);
    await expect(preloads).toHaveAttribute('crossorigin', '');
  });

  test('headings use Playfair Display and body text uses Inter', async ({ page }) => {
    await page.goto('/style-guide');
    await page.evaluate(() => document.fonts.ready);
    const fonts = await page.evaluate(() => ({
      heading: getComputedStyle(document.querySelector('h1')!).fontFamily,
      body: getComputedStyle(document.body).fontFamily,
      playfairLoaded: document.fonts.check('500 40px "Playfair Display Variable"'),
      interLoaded: document.fonts.check('400 16px "Inter Variable"'),
    }));
    expect(fonts.heading).toMatch(/^"?Playfair Display Variable/);
    expect(fonts.body).toMatch(/^"?Inter Variable/);
    expect(fonts.playfairLoaded).toBe(true);
    expect(fonts.interLoaded).toBe(true);
  });

  test('fonts are self-hosted and use font-display: swap', async ({ page }) => {
    const fontHosts = new Set<string>();
    page.on('request', (req) => {
      if (req.resourceType() === 'font') fontHosts.add(new URL(req.url()).host);
    });
    await page.goto('/style-guide', { waitUntil: 'networkidle' });
    expect([...fontHosts]).toEqual([new URL(page.url()).host]);

    const displays = await page.evaluate(() =>
      [...document.fonts].filter((f) => /Variable/.test(f.family)).map((f) => f.display),
    );
    expect(displays.length).toBeGreaterThan(0);
    expect(new Set(displays)).toEqual(new Set(['swap']));
  });
});

test.describe('contrast (WCAG AA)', () => {
  for (const path of pages) {
    test(`${path} has no text below AA contrast`, async ({ page }) => {
      await page.goto(path);
      expect(await contrastFailures(page)).toEqual([]);
    });
  }
});

test.describe('components', () => {
  test('buttons are at least 44px tall', async ({ page }) => {
    await page.goto('/style-guide');
    const heights = await page.locator('.button').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    expect(heights.length).toBeGreaterThan(0);
    for (const h of heights) expect(h).toBeGreaterThanOrEqual(44);
  });

  test('wave dividers are hidden from screen readers', async ({ page }) => {
    await page.goto('/style-guide');
    const waves = page.locator('.wave');
    expect(await waves.count()).toBeGreaterThan(0);
    for (const wave of await waves.all()) await expect(wave).toHaveAttribute('aria-hidden', 'true');
  });

  test('the style guide is kept out of search results', async ({ page }) => {
    await page.goto('/style-guide');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('regular pages are not noindex', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
});

test.describe('phone width', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const path of ['/', '/style-guide']) {
    test(`${path} doesn't scroll sideways`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
