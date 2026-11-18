// Site-wide settings and the page map. Page copy moves into TinaCMS content
// files with #3; until then each page is a stub.

export const SITE = {
  name: 'Vanessa Romance Mental Health Counseling, P.C.',
  shortName: 'Vanessa Romance Counseling',
  description:
    'Telehealth therapy for adults in New York and Delaware: healing the relationships that shaped you.',
  scheduleUrl: 'https://vanessa-romance.clientsecure.me',
} as const;

export type NavLink = { label: string; href: string };
export type NavItem =
  | NavLink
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
      { label: 'Community Supports', href: '/resources/community' },
      { label: 'Trauma', href: '/resources/trauma' },
    ],
  },
  { label: 'Contact', href: '/contact' },
];

// Pages linked from the footer rather than the main menu.
export const LEGAL_LINKS: NavLink[] = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Good Faith Estimate', href: '/good-faith-estimate' },
];
