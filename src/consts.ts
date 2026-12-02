// Site-wide settings and the page map. Page copy moves into TinaCMS content
// files with #3; until then each page is a stub.

export const SITE = {
  name: 'Vanessa Romance Mental Health Counseling, P.C.',
  shortName: 'Vanessa Romance Counseling',
  description:
    'Telehealth therapy for adults in New York and Delaware: healing the relationships that shaped you.',
  scheduleUrl: 'https://vanessa-romance.clientsecure.me',
  /** Her SimplePractice "Send Message" form, shown in the booking pop-up (#7) */
  contactWidgetUrl: 'https://vanessa-romance.clientsecure.me/contact-widget',
  /** Her verified Psychology Today profile (from the brief's seal code) */
  psychologyTodayUrl: 'https://www.psychologytoday.com/profile/1451497',
} as const;

export type NavLink = { label: string; href: string; children?: NavLink[] };
export type NavItem =
  | NavLink
  // A dropdown of links, with no page of its own
  | { label: string; children: NavLink[] }
  // Services opens a dropdown panel with content, not a page (#6).
  | { label: string; panel: 'services' };

export const AREAS_OF_SUPPORT = [
  { slug: 'parental-childhood-wounds', title: 'Parental & Childhood Wounds' },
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
  { label: 'Getting Started', href: '/getting-started' },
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
      { label: 'Trauma', href: '/resources/trauma' },
    ],
  },
  { label: 'Contact', href: '/contact' },
];

// Practice details shown in the footer (#10).
export const PRACTICE = {
  telehealth: 'Telehealth only',
  licenses: [
    { state: 'New York', license: 'LMHC' },
    { state: 'Delaware', license: 'LPCMH' },
  ],
} as const;

// Credit in every client site's footer (studio rule).
export const STUDIO_CREDIT = { label: 'Made by Doable', href: 'https://hidoable.com' } as const;

// Pages linked from the footer rather than the main menu.
export const LEGAL_LINKS: NavLink[] = [
  { label: 'No Surprises Act', href: '/no-surprises-act' },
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

// Services dropdown content (#6). Copy from the client's brief.
export const SERVICES = {
  heading: 'Populations Served',
  intro: 'Adults (18+) seeking support with:',
  items: [
    'Healing from difficult childhood experiences',
    'Navigating family and relationship dynamics',
    'Strengthening self-worth and boundaries',
    'Developing a deeper connection with themselves',
  ],
} as const;
