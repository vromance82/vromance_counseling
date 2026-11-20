// Home page sections below the hero (#12). Moves to TinaCMS with #3.
//
// The intro, the three cards and the quote are the client's words from the
// brief, kept as written (her punctuation too: she reviews it in #24). The
// telehealth and "Ready to begin?" wording was agreed with the owner, built
// from her own sentences elsewhere in the brief.

export const INTRO = {
  heading: 'Understanding the wounds we carry into adulthood',
  paragraphs: [
    'Sometimes the experiences we had growing up continue to influence how we see ourselves, whether we are navigating relationships, or trying to understand our needs.',
    'Imagine the impact of a complicated/absent relationship with your parental figure or with your biological mother/father … you’ve maybe noticed your attachment style (your unmet emotional needs, feeling seen/unseen or feeling heard/unheard....yet something doesn’t feel completely 100%...',
    'I provide a space to explore these experiences and begin creating a different relationship with yourself.',
  ],
};

export type SignCard = {
  title: string;
  points: string[];
  /** The matching Areas of Support page */
  link: { label: string; href: string };
};

export const SIGNS = {
  heading: 'You might find yourself here if…',
  cards: [
    {
      title: 'You struggle with your sense of self…',
      points: [
        'You question your worth or feel you are never enough.',
        'You struggle to trust your own feelings, needs, or decisions.',
        'You find yourself seeking validation or approval',
      ],
      link: { label: 'Self-Worth & Identity', href: '/areas-of-support/self-worth-identity' },
    },
    {
      title: 'You notice patterns in your relationships…',
      points: [
        'You struggle with boundaries or saying no.',
        'You fear rejection, abandonment, or disappointing others.',
        'You find yourself repeating familiar relationship dynamics.',
      ],
      link: { label: 'Relationships & Boundaries', href: '/areas-of-support/relationships-boundaries' },
    },
    {
      title: 'You are processing childhood experiences…',
      points: [
        'You experienced emotional neglect, criticism, or inconsistency.',
        'You have unresolved feelings surrounding your relationship with a parent.',
        'You are learning to acknowledge unmet childhood needs.',
      ],
      link: { label: 'Parental & Childhood Wounds', href: '/areas-of-support/parental-childhood-wounds' },
    },
  ] satisfies SignCard[],
};

export const TELEHEALTH = {
  heading: 'Telehealth across New York & Delaware',
  paragraphs: [
    'I am currently providing virtual (telehealth) therapy only. I am licensed in New York State as a Licensed Mental Health Counselor (LMHC) and in the State of Delaware as a Licensed Professional Counselor of Mental Health (LPCMH).',
    '50 to 60 minute individual telehealth psychotherapy sessions for adults (18+).',
  ],
  states: [
    { name: 'New York', license: 'LMHC' },
    { name: 'Delaware', license: 'LPCMH' },
  ],
};

export const QUOTE = {
  text: 'Your life does not get better by chance; it gets better by change.',
  author: 'Jim Rohn',
};

export const READY = {
  heading: 'Ready to begin?',
  text: 'I provide a space to explore these experiences and begin creating a different relationship with yourself.',
  photoAlt: 'Vanessa Romance smiling, in a black turtleneck',
};
