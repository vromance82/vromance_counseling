// Site-wide settings and the page map. Practice details, links and the
// Services dropdown come from content/settings/site.json (edited in
// TinaCMS). The menu structure and page addresses stay in code.
import siteData from '../content/settings/site.json' with { type: 'json' };
import { bulletList, href, list, load, text, z } from './data/schema';

const site = load(
  'settings/site.json',
  z.object({
    name: text,
    shortName: text,
    description: text,
    scheduleUrl: href,
    contactWidgetUrl: href,
    psychologyTodayUrl: href,
    footerTagline: text,
    licenses: list(z.object({ state: text, license: text })),
    services: z.object({ heading: text, intro: text, items: bulletList() }),
  }),
  siteData,
);

export const SITE = {
  name: site.name,
  shortName: site.shortName,
  description: site.description,
  scheduleUrl: site.scheduleUrl,
  /** Her SimplePractice "Send Message" form, shown in the booking pop-up (#7) */
  contactWidgetUrl: site.contactWidgetUrl,
  /** Her verified Psychology Today profile (from the brief's seal code) */
  psychologyTodayUrl: site.psychologyTodayUrl,
  /** The line under the logo in the footer (#53) */
  footerTagline: site.footerTagline,
};

export type NavLink = { label: string; href: string; children?: NavLink[] };
export type NavItem =
  | NavLink
  // A dropdown of links, with no page of its own
  | { label: string; children: NavLink[] }
  // Services opens a dropdown panel with content, not a page (#6).
  | { label: string; panel: 'services' };

export const AREAS_OF_SUPPORT = [
  { slug: 'parental-caregiver-wounds', title: 'Parental & Caregiver Wounds' },
  { slug: 'self-worth-identity', title: 'Self-Worth & Identity' },
  { slug: 'relationships-boundaries', title: 'Relationships & Boundaries' },
  { slug: 'emotional-wellness-life-transitions', title: 'Emotional Wellness & Life Transitions' },
] as const;

export const NAV: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Meet Vanessa', href: '/meet-vanessa' },
  {
    label: 'Areas of Support',
    children: AREAS_OF_SUPPORT.map((a) => ({ label: a.title, href: `/areas-of-support/${a.slug}` })),
  },
  { label: 'Services', panel: 'services' },
  { label: 'Getting Started/FAQ’s', href: '/getting-started' },
  {
    label: 'Resources',
    children: [
      { label: 'Crisis Resources', href: '/resources/crisis' },
      {
        label: 'Community Supports',
        href: '/resources/community',
        children: [
          { label: 'New York', href: '/resources/community#new-york' },
          { label: 'Delaware', href: '/resources/community#delaware' },
        ],
      },
      { label: 'What is Trauma?', href: '/resources/trauma' },
    ],
  },
  { label: 'Contact', href: '/contact' },
];

// The states she's licensed in, shown on Home (#10).
export const PRACTICE = { licenses: site.licenses };

// Credit in every client site's footer (studio rule).
export const STUDIO_CREDIT = { label: 'Made by Doable', href: 'https://hidoable.com' } as const;

// Pages linked from the footer rather than the main menu.
export const LEGAL_LINKS: NavLink[] = [
  { label: 'No Surprises Act', href: '/no-surprises-act' },
  { label: 'Privacy Policy', href: '/privacy' },
];

/**
 * A page's public path, as the menu links write it: /contact, never
 * /contact/ or /contact.html. Pages build as contact.html (see
 * astro.config.mjs), so Astro.url.pathname ends in .html at build time.
 */
export const pagePath = (pathname: string): string =>
  pathname.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/(.)\/$/, '$1');

const flatten = (links: NavLink[]): NavLink[] => links.flatMap((l) => [l, ...flatten(l.children ?? [])]);

/** Every link in the menu, including dropdowns and nested links. */
export const NAV_LINKS: NavLink[] = flatten(
  NAV.flatMap((item) => ('href' in item ? [item] : 'children' in item ? item.children : [])),
);

/** Every page the site promises (menu and footer), without #anchors. */
export const PAGE_PATHS: string[] = [
  ...new Set([...NAV_LINKS, ...LEGAL_LINKS].map((l) => l.href.split('#')[0])),
];

/**
 * Short joining words that stay lowercase in titles, unless they come
 * first. Vanessa wants every label and title in title case (#53), e.g.
 * "Understanding the Wounds We Carry into Adulthood". Shown on the style
 * guide and checked by tests/site.spec.ts.
 */
export const TITLE_CASE_MINOR_WORDS = ['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'into', 'is', 'of', 'on', 'or', 'the', 'to', 'with'];

// Services dropdown content (#6). Copy from the client's brief.
export const SERVICES = site.services;
