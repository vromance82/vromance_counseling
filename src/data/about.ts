// Meet Vanessa page, from content/pages/meet-vanessa.json (edited in
// TinaCMS). The client's words from the brief (she reviews them in #24).
import data from '../../content/pages/meet-vanessa.json' with { type: 'json' };
import { list, load, paragraphs, photo, text, z } from './schema';

const about = load(
  'pages/meet-vanessa.json',
  z.object({
    eyebrow: text,
    heading: text,
    photo,
    photoAlt: text,
    intro: text,
    approach: text,
    background: z.object({
      heading: text,
      degrees: list(z.object({ degree: text, school: text })),
      text,
    }),
    funFact: z.object({ heading: text, text }),
    // The text under the title is optional: the client removed it (#51).
    cta: z.object({ heading: text, text: z.string().trim().optional() }),
  }),
  data,
);

export const ABOUT = {
  eyebrow: about.eyebrow,
  heading: about.heading,
  photo: about.photo,
  photoAlt: about.photoAlt,
  /** Shown beside the photo */
  intro: paragraphs(about.intro),
  approach: paragraphs(about.approach),
  background: {
    heading: about.background.heading,
    degrees: about.background.degrees,
    paragraphs: paragraphs(about.background.text),
  },
  funFact: { heading: about.funFact.heading, paragraphs: paragraphs(about.funFact.text) },
  cta: about.cta,
};
