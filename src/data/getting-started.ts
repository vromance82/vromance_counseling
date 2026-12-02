// Getting Started page (#15). Moves to TinaCMS with #3.
//
// The client's words from the brief. Two obvious typos are fixed ("Each
// sessions last" → "Each session lasts", "super bill" → "superbill");
// everything else is as written. Waiting on the client (#24): the
// insurance list (a New Jersey plan is listed under Delaware) and the fee
// ($175 for a 60-minute session vs 50–60 minute sessions).

export const INTRO = {
  eyebrow: 'Getting Started',
  heading: 'What to expect',
  // Our wording: confirm with the client in #24
  lead: 'Everything you need to know before your first session: how therapy works, fees and insurance, and how often we’ll meet.',
};

export const INDIVIDUAL_THERAPY = {
  heading: 'Individual Therapy',
  text: 'Therapy offers an opportunity to better understand your experiences, explore the patterns that shape your relationships, and reconnect with yourself. Whether you’re navigating past experiences or present-day challenges, we’ll create space for you to explore what matters most.',
  features: [
    '50 minute - 60 minute Individual telehealth psychotherapy session',
    'Individual therapy for adults (18+) navigating childhood experiences, relationship challenges, emotional wellness, and personal growth.',
    'Trauma-informed therapeutic support',
    'Self-exploration and personal development',
  ],
};

/** A paragraph, a titled list, or a quoted script */
export type AnswerBlock = string | { label: string; items: string[] } | { quote: string };
export type Faq = { question: string; answer: AnswerBlock[] };

export const FAQ_HEADING = 'Frequently asked questions';

export const FAQS: Faq[] = [
  {
    question: 'Do you offer in-person appointments?',
    answer: [
      'No, I do not offer in person appointments. I am currently providing virtual (telehealth) therapy only at this time.',
    ],
  },
  {
    question: 'How many states are you licensed to work in?',
    answer: [
      'I am currently licensed in New York State as a Licensed Mental Health Counselor (LMHC) and I am licensed in the State of Delaware as a Licensed Professional Counselor of Mental Health (LPCMH).',
    ],
  },
  {
    question: 'Do you accept insurance?',
    answer: [
      'I am currently accepting insurance through the Headway platform.',
      {
        label: 'I am in-network with the following agencies in both New York and Delaware:',
        items: [
          'Aetna',
          'Carelon Behavioral Health/Carelon EAP',
          'Humana Medicare Advantage',
          'BCBS of Massachusetts',
          'United Health Care Medicare Advantage',
          'Optum',
          'Curative',
          'Providence Health Plan',
        ],
      },
      {
        label: 'In New York:',
        items: ['Highmark BCBS of Western New York', 'Highmark BlueShield of Northeastern NY'],
      },
      { label: 'In Delaware:', items: ['Horizon Blue Cross and Blue Shield of New Jersey'] },
      'If your insurance plan is not mentioned, I am considered an out-of-network provider. If you have out-of-network benefits, I can provide a superbill for you to submit to your insurance company for potential reimbursement.',
    ],
  },
  {
    question: 'How much do you charge?',
    answer: [
      'My fee is $175 for a 60-minute session. I accept major debit/credit cards, Health Savings Accounts, and Flexible Spending Accounts (if applicable).',
    ],
  },
  {
    question: 'How do I know if I have out-of-network benefits if you don’t take my insurance?',
    answer: [
      'If you’re unsure about your out-of-network benefits, consider contacting your insurance company directly to understand what your plan covers and your potential out-of-pocket costs for sessions. Once you’re speaking with a representative, you might use the following script:',
      {
        quote:
          'I’m looking to work with an out-of-network mental health therapist. Does my plan include out-of-network benefits? If so, is there a deductible I need to meet before coverage begins for out-of-network mental health services? Once my benefits apply, what would my copay and deductible be for mental health services?',
      },
    ],
  },
  {
    question: 'How long are sessions?',
    answer: ['Each session lasts 50 - 60 minutes, additional time can be requested if needed.'],
  },
  {
    question: 'How often will we meet?',
    answer: [
      'When we start working together, I recommend meeting weekly for the first few weeks to establish our therapeutic relationship and effectively address your concerns. Thereafter, we can adjust the frequency of sessions moving forward.',
    ],
  },
  {
    question: 'How long do people stay in therapy?',
    answer: [
      'Therapy duration varies based on individual needs. Some people tend to resolve specific issues and may end sessions thereafter, while others benefit from ongoing check-ins. After building rapport, you might choose intermittent sessions to continue growth without needing to restart with a new therapist.',
    ],
  },
  {
    question: 'What is your cancellation policy?',
    answer: [
      'There is no cancellation fee. If you need to miss your appointment as a courtesy, please provide at least 24 hours’ notice. Should repetitive cancellations/no-shows occur, a $100 fee will be imposed.',
    ],
  },
];

/** Plain text of an answer, for search engines' FAQ structured data */
export const answerText = (answer: AnswerBlock[]) =>
  answer
    .map((b) =>
      typeof b === 'string' ? b : 'quote' in b ? `“${b.quote}”` : `${b.label} ${b.items.join(', ')}.`,
    )
    .join(' ');
