// No Surprises Act page (#35). Moves to TinaCMS with #3.

export type LegalLink = { label: string; href: string };

// The client's own copy (#35, approved by the client), as sent. Links and
// phone numbers are kept apart from the text so the page can make them
// tappable without changing her wording.
export const NO_SURPRISES_ACT = {
  heading: 'No Surprises Act',
  intro:
    'Under the No Surprises Act, effective January 1, 2022, individuals who do not have health insurance or choose not to use their insurance benefits have the right to receive a No Surprises Act estimate of the expected costs of healthcare services.',
  rights: {
    heading: 'Your Right to a No Surprises Act Estimate',
    text: 'You have the right to receive a No Surprises Act estimate explaining how much your mental health services are expected to cost.',
    items: [
      'You may request a No Surprises Act estimate before scheduling services.',
      'If you schedule services at least three business days in advance, you are generally entitled to receive a No Surprises Act estimate within the required timeframe.',
      'The estimate will outline the expected charges for the services provided.',
      'You are encouraged to keep a copy of your estimate for your records.',
    ],
  },
  dispute: {
    heading: 'What Happens If Your Bill Is Higher Than Your Estimate?',
    paragraphs: [
      'If you receive a bill that is at least $400 more than your No Surprises Act estimate from a provider or facility, you may be eligible to dispute the bill through the federal Patient-Provider Dispute Resolution process.',
      'You must generally initiate the dispute within 120 calendar days of receiving your initial bill.',
    ],
  },
  questions: {
    heading: 'Questions or Requests',
    intro:
      'If you are uninsured or choosing to pay out of pocket for services, you may request a No Surprises Act estimate by contacting:',
    practice: 'Vanessa Romance Mental Health Counseling, P.C.',
    phone: { label: '(585) 606-1047', href: 'tel:+15856061047' } satisfies LegalLink,
    outro: 'Please contact me to request an estimate or discuss any questions regarding anticipated service costs.',
  },
  moreInfo: {
    before: 'For additional information about your rights under the No Surprises Act, visit the',
    link: {
      label: 'Centers for Medicare & Medicaid Services (CMS) – Medical Bill Rights',
      href: 'https://www.cms.gov/medical-bill-rights',
    } satisfies LegalLink,
    helpDesk: {
      before: 'You may also contact the No Surprises Help Desk at',
      phone: { label: '1-800-985-3059', href: 'tel:+18009853059' } satisfies LegalLink,
    },
  },
};
