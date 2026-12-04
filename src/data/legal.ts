// No Surprises Act page, from content/pages/no-surprises-act.json (edited
// in TinaCMS). The client's own copy (#35). Links and phone numbers are
// kept apart from the text so the page can make them tappable.
import data from '../../content/pages/no-surprises-act.json' with { type: 'json' };
import { bulletList, link, load, paragraphs, text, z } from './schema';

export type LegalLink = { label: string; href: string };

const page = load(
  'pages/no-surprises-act.json',
  z.object({
    heading: text,
    intro: text,
    rights: z.object({ heading: text, text, items: bulletList() }),
    dispute: z.object({ heading: text, text }),
    questions: z.object({ heading: text, intro: text, practice: text, phone: link, outro: text }),
    moreInfo: z.object({
      before: text,
      link,
      helpDesk: z.object({ before: text, phone: link }),
    }),
  }),
  data,
);

export const NO_SURPRISES_ACT = {
  ...page,
  dispute: { heading: page.dispute.heading, paragraphs: paragraphs(page.dispute.text) },
};
