// Understanding Trauma page, from content/pages/trauma.json (edited in
// TinaCMS). The client's copy from the brief, with link fixes (checked
// 2026-12-02, see #18).
import data from '../../content/pages/trauma.json' with { type: 'json' };
import { link, list, load, paragraphs, text, z } from './schema';

/** A paragraph, or a list of "Term: text" items with an optional lead-in */
export type Block = string | { intro?: string; items: { term?: string; text: string }[] };
export type TraumaSection = { id: string; heading: string; blocks: Block[] };

// In the editor, each section is a list of blocks: Paragraph or List.
const block = z.discriminatedUnion('_template', [
  z.object({ _template: z.literal('paragraph'), text }),
  z.object({
    _template: z.literal('list'),
    intro: z.string().trim().optional(),
    items: list(z.object({ term: z.string().trim().optional(), text })),
  }),
]);

const page = load(
  'pages/trauma.json',
  z.object({
    eyebrow: text,
    heading: text,
    subtitle: text,
    intro: text,
    sections: list(z.object({ heading: text, blocks: list(block) })),
    closingLine: text,
    resources: z.object({ heading: text, links: list(link) }),
    // The heading is optional: the client dropped it in the walkthrough (#51).
    cta: z.object({ heading: z.string().trim().optional(), text }),
  }),
  data,
);

/** Section anchors come from the heading: "How Can Trauma…" → how-can-trauma… */
const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const TRAUMA = {
  eyebrow: page.eyebrow,
  heading: page.heading,
  subtitle: page.subtitle,
  intro: paragraphs(page.intro),
  sections: page.sections.map(
    (s): TraumaSection => ({
      id: slugify(s.heading),
      heading: s.heading,
      blocks: s.blocks.map((b): Block =>
        b._template === 'paragraph'
          ? b.text
          : {
              ...(b.intro ? { intro: b.intro } : {}),
              items: b.items.map((i) => ({ ...(i.term ? { term: i.term } : {}), text: i.text })),
            },
      ),
    }),
  ),
  /** Set apart at the end of the last section */
  closingLine: page.closingLine,
  resources: page.resources,
  cta: page.cta,
};
