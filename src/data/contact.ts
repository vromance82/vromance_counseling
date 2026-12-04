// Contact page copy, from content/pages/contact.json (edited in TinaCMS).
// The emergency notice on the page stays in code.
import data from '../../content/pages/contact.json' with { type: 'json' };
import { load, text, z } from './schema';

const card = z.object({ heading: text, text });

export const CONTACT = load(
  'pages/contact.json',
  z.object({
    eyebrow: text,
    heading: text,
    lead: text,
    message: card,
    schedule: card,
    psychologyToday: card,
    practiceText: text,
  }),
  data,
);
