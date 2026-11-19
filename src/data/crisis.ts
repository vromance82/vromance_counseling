// Crisis & immediate mental health support (#16). Copy from the client's
// brief; available in both Delaware and New York. Moves to TinaCMS with #3.

export type CrisisAction = { label: string; href: string };
export type CrisisResource = {
  name: string;
  /** How to reach it, as written in the brief */
  contact: string;
  support: string;
  actions: CrisisAction[];
};

export const CRISIS_RESOURCES: CrisisResource[] = [
  {
    name: '988 Suicide & Crisis Lifeline',
    contact: 'Call or text 988',
    support: '24/7 emotional distress, suicidal thoughts, and mental health crises',
    actions: [
      { label: 'Call 988', href: 'tel:988' },
      { label: 'Text 988', href: 'sms:988' },
    ],
  },
  {
    name: 'Crisis Text Line',
    contact: 'Text HOME to 741741',
    support: 'Free crisis support by text',
    // "?&body=" pre-fills the message on both iPhone and Android.
    actions: [{ label: 'Text HOME to 741741', href: 'sms:741741?&body=HOME' }],
  },
  {
    name: 'Emergency Services',
    contact: 'Call 911',
    support: 'Immediate medical or safety emergencies',
    actions: [{ label: 'Call 911', href: 'tel:911' }],
  },
];
