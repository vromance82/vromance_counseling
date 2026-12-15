// Community Supports page, from content/pages/community.json (edited in
// TinaCMS). The client's copy from the brief, with link fixes (checked
// 2026-12-02, see #17).
import data from '../../content/pages/community.json' with { type: 'json' };
import { href, link, list, load, text, z } from './schema';

export type ResourceAction = { label: string; href: string };
export type Resource = {
  name: string;
  description?: string;
  /** Phone and text options, as tel: / sms: links */
  contacts: ResourceAction[];
  /** The organisation's website */
  link?: ResourceAction;
};
export type ResourceGroup = { title: string; resources: Resource[] };
export type StateResources = {
  /** Anchor the menu links to (/resources/community#new-york): fixed in code */
  id: 'new-york' | 'delaware';
  name: string;
  groups: ResourceGroup[];
};

const resource = z.object({
  name: text,
  description: z.string().trim().optional(),
  contacts: list(z.object({ label: text, href })),
  // The editor can leave an empty object behind when the link is cleared.
  link: z.preprocess(
    (v) => (v && typeof v === 'object' && !Object.values(v).some(Boolean) ? undefined : v),
    link.optional(),
  ),
});
const state = z.object({
  name: text,
  groups: list(z.object({ title: text, resources: list(resource) })),
});

const page = load(
  'pages/community.json',
  z.object({
    intro: z.object({ heading: text, lead: text }),
    newYork: state,
    delaware: state,
    note: text,
  }),
  data,
);

const clean = (s: z.infer<typeof state>) =>
  s.groups.map((g) => ({
    title: g.title,
    resources: g.resources.map((r): Resource => ({
      name: r.name,
      ...(r.description ? { description: r.description } : {}),
      contacts: r.contacts,
      ...(r.link ? { link: r.link } : {}),
    })),
  }));

export const COMMUNITY_INTRO = page.intro;

export const STATES: StateResources[] = [
  { id: 'new-york', name: page.newYork.name, groups: clean(page.newYork) },
  { id: 'delaware', name: page.delaware.name, groups: clean(page.delaware) },
];

/** The note under the state buttons (the emergency box below it is fixed in code) */
export const NOTE = page.note;
