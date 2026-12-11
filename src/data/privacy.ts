// Notice of Privacy Practices, from content/pages/privacy.json (edited in
// TinaCMS). The client's own HIPAA notice, as she supplied it; we fixed
// typos only. The address, phone and email from its header are left out:
// the page publishes no private contact details.
import data from '../../content/pages/privacy.json' with { type: 'json' };
import { bulletList, list, load, paragraphs, text, z } from './schema';

const page = load(
  'pages/privacy.json',
  z.object({
    heading: text,
    summary: text,
    updated: text,
    effective: text,
    sections: list(
      z.object({
        heading: text,
        // An optional introduction above the points
        text: z
          .string()
          .nullish()
          .transform((v) => paragraphs(v ?? '')),
        items: list(z.object({ text: z.string().nullish(), subItems: bulletList() })).transform((items) =>
          // A point added but left blank is dropped, like a blank bullet
          items.flatMap(({ text, subItems }) => (text?.trim() ? [{ text: text.trim(), subItems }] : [])),
        ),
      }),
    ),
    closing: text,
  }),
  data,
);

export const PRIVACY = page;
