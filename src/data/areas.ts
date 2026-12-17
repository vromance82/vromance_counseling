// Areas of Support pages, from content/areas/<slug>.json and
// content/pages/areas-of-support.json (edited in TinaCMS). The page names
// and addresses stay in AREAS_OF_SUPPORT (consts.ts), which drive the menu.
import { AREAS_OF_SUPPORT } from '../consts';
import shared from '../../content/pages/areas-of-support.json' with { type: 'json' };
import parental from '../../content/areas/parental-caregiver-wounds.json' with { type: 'json' };
import selfWorth from '../../content/areas/self-worth-identity.json' with { type: 'json' };
import relationships from '../../content/areas/relationships-boundaries.json' with { type: 'json' };
import wellness from '../../content/areas/emotional-wellness-life-transitions.json' with { type: 'json' };
import { list, load, paragraphs, text, z } from './schema';

export type AreaSlug = (typeof AREAS_OF_SUPPORT)[number]['slug'];
export type AreaItem = { title: string; text: string };
export type AreaSection = { heading: string; paragraphs: string[]; items: { term?: string; text: string }[] };
export type AreaContent = {
  /** Under 160 characters, for search results */
  description: string;
  /** The page title, when it isn't the menu name (e.g. a question) */
  heading?: string;
  intro: string[];
  /** Optional sections between the intro and the cards (#53) */
  sections: AreaSection[];
  /** Optional quote above the cards */
  quote?: string;
  items: AreaItem[];
};

const optional = z.string().trim().optional();

const areaSchema = z
  .object({
    description: text.max(160),
    heading: optional,
    intro: text,
    sections: list(
      z.object({
        heading: text,
        text: optional,
        items: list(z.object({ term: optional, text })),
      }),
    ),
    quote: optional,
    items: list(z.object({ title: text, text })),
  })
  .transform(
    (area): AreaContent => ({
      ...area,
      heading: area.heading || undefined,
      quote: area.quote || undefined,
      intro: paragraphs(area.intro),
      sections: area.sections.map((s) => ({
        heading: s.heading,
        paragraphs: s.text ? paragraphs(s.text) : [],
        items: s.items.map((i) => ({ term: i.term || undefined, text: i.text })),
      })),
    }),
  );

const files: Record<AreaSlug, unknown> = {
  'parental-caregiver-wounds': parental,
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
