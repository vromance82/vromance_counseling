// Areas of Support pages, from content/areas/<slug>.json and
// content/pages/areas-of-support.json (edited in TinaCMS). The page names
// and addresses stay in AREAS_OF_SUPPORT (consts.ts), which drive the menu.
import { AREAS_OF_SUPPORT } from '../consts';
import shared from '../../content/pages/areas-of-support.json' with { type: 'json' };
import parental from '../../content/areas/parental-childhood-wounds.json' with { type: 'json' };
import selfWorth from '../../content/areas/self-worth-identity.json' with { type: 'json' };
import relationships from '../../content/areas/relationships-boundaries.json' with { type: 'json' };
import wellness from '../../content/areas/emotional-wellness-life-transitions.json' with { type: 'json' };
import { list, load, text, z } from './schema';

export type AreaSlug = (typeof AREAS_OF_SUPPORT)[number]['slug'];
export type AreaItem = { title: string; text: string };
export type AreaContent = {
  /** Under 160 characters, for search results */
  description: string;
  intro: string;
  items: AreaItem[];
};

const areaSchema = z.object({
  description: text.max(160),
  intro: text,
  items: list(z.object({ title: text, text })),
});

const files: Record<AreaSlug, unknown> = {
  'parental-childhood-wounds': parental,
  'self-worth-identity': selfWorth,
  'relationships-boundaries': relationships,
  'emotional-wellness-life-transitions': wellness,
};

export const AREAS = Object.fromEntries(
  Object.entries(files).map(([slug, data]) => [slug, load(`areas/${slug}.json`, areaSchema, data)]),
) as Record<AreaSlug, AreaContent>;

const page = load(
  'pages/areas-of-support.json',
  // The box's text is optional: the client removed it (#51).
  z.object({ heading: text, cta: z.object({ heading: text, text: z.string().trim().optional() }) }),
  shared,
);

export const AREAS_HEADING = page.heading;

/** Closing block on every Areas of Support page */
export const AREAS_CTA = page.cta;
