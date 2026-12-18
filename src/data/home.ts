// Home page copy, from content/pages/home.json (edited in TinaCMS).
//
// The intro, the three cards and the quote are the client's words from the
// brief, kept as written (her punctuation too: she reviews it in #24).
import { AREAS_OF_SUPPORT, PRACTICE } from '../consts';
import data from '../../content/pages/home.json' with { type: 'json' };
import { bulletList, list, load, optionalHref, paragraphs, photo, text, z } from './schema';

const areaSlugs = AREAS_OF_SUPPORT.map((a) => a.slug) as [string, ...string[]];

const home = load(
  'pages/home.json',
  z.object({
    hero: z.object({ title: text, subtitle: text }),
    intro: z.object({ heading: text, text }),
    signs: z.object({
      heading: text,
      cards: list(z.object({ title: text, points: bulletList(), area: z.enum(areaSlugs) })),
    }),
    // Each point may link somewhere, e.g. "Insurance Accepted" to the FAQ (#53).
    telehealth: z.object({ heading: text, points: list(z.object({ text, href: optionalHref })) }),
    quote: z.object({ text, author: text }),
    // The text under the title is optional: the client removed it (#51).
    ready: z.object({ heading: text, text: z.string().trim().optional(), photo, photoAlt: text }),
  }),
  data,
);

export const HERO = home.hero;

export const INTRO = { heading: home.intro.heading, paragraphs: paragraphs(home.intro.text) };

export type SignCard = {
  title: string;
  points: string[];
  /** The matching Areas of Support page */
  link: { label: string; href: string };
};

export const SIGNS = {
  heading: home.signs.heading,
  cards: home.signs.cards.map((card): SignCard => {
    const area = AREAS_OF_SUPPORT.find((a) => a.slug === card.area)!;
    return { title: card.title, points: card.points, link: { label: area.title, href: `/areas-of-support/${area.slug}` } };
  }),
};

export const TELEHEALTH = {
  heading: home.telehealth.heading,
  points: home.telehealth.points,
  states: PRACTICE.licenses.map((l) => ({ name: l.state, license: l.license })),
};

export const QUOTE = home.quote;

export const READY = home.ready;
