# Vanessa Romance Counseling

Website for Vanessa Romance Mental Health Counseling, P.C. ([vanessaromancecounseling.com](https://vanessaromancecounseling.com)), built by Doable.

Astro (static output) with plain CSS, tested with Playwright and hosted on Netlify. Work is tracked in the GitHub issues (epic #1). Read [AGENTS.md](AGENTS.md) before contributing.

## Getting started

Use the Node version in `.nvmrc` (`fnm use` or `nvm use`), then:

```bash
npm ci
npm run test:install   # first time only: Chromium for Playwright
npm run dev            # http://localhost:4321
```

## Checks (run before every push)

```bash
npm run lint    # ESLint, including accessibility rules
npm run check   # astro check
npm test        # Playwright: builds, previews and tests the site
```

## Where things live

- `src/consts.ts`: site settings and the page map (menu, routes)
- `src/pages/`: one file per page
- `src/layouts/Base.astro`: shared page shell
- `src/styles/global.css`: global styles and design tokens
- `src/assets/logo.svg`: the logo
