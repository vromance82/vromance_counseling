import { defineConfig, envField } from 'astro/config';

// `site` is used for canonical URLs, Open Graph URLs and (later) the sitemap.
export default defineConfig({
  site: 'https://vanessaromancecounseling.com',
  compressHTML: true,
  // One URL per page, without a trailing slash: /contact, not /contact/.
  // Pages build as contact.html, which Netlify serves at /contact directly.
  // With the default folder output (contact/index.html) Netlify 301s
  // /contact to /contact/, so the menu links, canonical URLs and sitemap
  // would all point at a redirect.
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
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
    schema: {
      // TinaCMS (tina/config.ts). Both optional: without them the site builds
      // as normal, just without the /admin editor (CI, deploy previews, forks).
      // From the TinaCloud project; set in Netlify by the owner.
      PUBLIC_TINA_CLIENT_ID: envField.string({ context: 'client', access: 'public', optional: true }),
      TINA_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
