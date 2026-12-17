// Getting Started page, from content/pages/getting-started.json (edited in
// TinaCMS). The client's words from the brief. Waiting on the client
// (#24): the insurance list and the fee wording.
import data from '../../content/pages/getting-started.json' with { type: 'json' };
import { bulletList, list, load, text, z } from './schema';

/** A paragraph, a titled list, or a quoted script */
export type AnswerBlock = string | { label: string; items: string[] } | { quote: string };
export type Faq = { question: string; answer: AnswerBlock[] };

// In the editor, each answer is a list of blocks: Paragraph, List or Quote.
const block = z.discriminatedUnion('_template', [
  z.object({ _template: z.literal('paragraph'), text }),
  z.object({ _template: z.literal('list'), label: text, items: bulletList() }),
  z.object({ _template: z.literal('quote'), text }),
]);

const page = load(
  'pages/getting-started.json',
  z.object({
    intro: z.object({ heading: text, lead: text }),
    // The text above the points is optional: the client's update has points only (#53).
    therapy: z.object({ heading: text, text: z.string().trim().optional(), features: bulletList() }),
    faqHeading: text,
    faqs: list(z.object({ question: text, answer: list(block) })),
  }),
  data,
);

export const INTRO = page.intro;

export const INDIVIDUAL_THERAPY = page.therapy;

export const FAQ_HEADING = page.faqHeading;

export const FAQS: Faq[] = page.faqs.map((faq) => ({
  question: faq.question,
  answer: faq.answer.map((b): AnswerBlock =>
    b._template === 'paragraph' ? b.text : b._template === 'quote' ? { quote: b.text } : { label: b.label, items: b.items },
  ),
}));

/** Plain text of an answer, for search engines' FAQ structured data */
export const answerText = (answer: AnswerBlock[]) =>
  answer
    .map((b) =>
      typeof b === 'string' ? b : 'quote' in b ? `“${b.quote}”` : `${b.label} ${b.items.join(', ')}.`,
    )
    .join(' ');
