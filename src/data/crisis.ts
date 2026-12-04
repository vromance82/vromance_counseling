// Crisis & immediate mental health support, from content/pages/crisis.json
// (edited in TinaCMS). Copy from the client's brief; available in both
// Delaware and New York. The emergency notice on the page stays in code.
import data from '../../content/pages/crisis.json' with { type: 'json' };
import { link, list, load, text, z } from './schema';

export type CrisisAction = { label: string; href: string };
export type CrisisResource = {
  name: string;
  /** How to reach it, as written in the brief */
  contact: string;
  support: string;
  actions: CrisisAction[];
};

const crisis = load(
  'pages/crisis.json',
  z.object({
    eyebrow: text,
    heading: text,
    lead: text,
    resources: list(z.object({ name: text, contact: text, support: text, actions: list(link) })),
  }),
  data,
);

export const CRISIS_INTRO = { eyebrow: crisis.eyebrow, heading: crisis.heading, lead: crisis.lead };

export const CRISIS_RESOURCES: CrisisResource[] = crisis.resources;
