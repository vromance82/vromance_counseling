import { defineConfig } from 'astro/config';

// `site` is used for canonical URLs, Open Graph URLs and (later) the sitemap.
export default defineConfig({
  site: 'https://vanessaromancecounseling.com',
  compressHTML: true,
  image: {
    // Lets <Picture>/<Image> turn our own SVGs into small AVIF/WebP copies
    // (the logo SVG embeds PNGs and is ~90 KB gzipped; the copies are ~5 KB).
    // Only safe for SVGs we have reviewed: never point it at uploaded or
    // third-party SVGs.
    dangerouslyProcessSVG: true,
  },
  // Environment variables, validated at build time. Values come from .env
  // locally (gitignored; see .env.example) and from the Netlify site settings
  // in production. Never hardcode them in the source. Add each new variable
  // here with envField and read it through `astro:env`.
  env: {
    schema: {},
  },
});
