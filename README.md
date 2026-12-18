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

To try the TinaCMS editor locally (saves straight to the files on disk, no
TinaCloud keys needed):

```bash
npm run dev:cms        # site on :4321, editor at /admin/index.html
```

## Checks (run before every push)

```bash
npm run lint    # ESLint, including accessibility rules
npm run check   # astro check
npm test        # Playwright: builds, previews and tests the site
```

## Where things live

- `content/`: the client's copy, one JSON file per page (edited through TinaCMS)
- `src/assets/uploads/`: photos chosen in TinaCMS
- `tina/config.ts`: the editor's forms
- `src/data/`: reads and checks the content files for the pages
- `src/consts.ts`: the page map (menu, routes) and site settings
- `docs/editing-guide.md`: how the client edits her site
- `docs/spacing-guide.md`: how we space images, text, cards and sections
- `src/pages/`: one file per page
- `src/layouts/Base.astro`: shared page shell
- `src/styles/global.css`: global styles and design tokens
- `src/assets/logo.svg`: the logo
