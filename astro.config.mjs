import { defineConfig } from 'astro/config';

// `site` is used for canonical URLs, Open Graph URLs and (later) the sitemap.
export default defineConfig({
  site: 'https://vanessaromancecounseling.com',
  compressHTML: true,
  // Environment variables, validated at build time. Values come from .env
  // locally (gitignored; see .env.example) and from the Netlify site settings
  // in production. Never hardcode them in the source. Add each new variable
  // here with envField and read it through `astro:env`.
  env: {
    schema: {},
  },
});
