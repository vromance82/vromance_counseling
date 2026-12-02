// Privacy Policy (#20) and No Surprises Act (#35) pages.
// Moves to TinaCMS with #3.
//
// The No Surprises Act page uses the client's own approved copy (#35),
// which replaced "Good Faith Estimate" across the site. The privacy policy
// is a DRAFT for her to review and approve before launch: we describe
// what the website does, but this is not legal advice.
//
// The privacy policy describes the site as built: no cookies, analytics
// or third-party scripts on page load; fonts, images and video are
// self-hosted; SimplePractice loads only when "Send a message" is opened.
// Update it if that changes (e.g. the Psychology Today seal, #9).

export type LegalSection = { heading: string; paragraphs: string[] };
export type LegalLink = { label: string; href: string };

export const PRIVACY = {
  heading: 'Privacy Policy',
  updated: 'December 2, 2026',
  intro:
    'This policy explains what information this website collects and how it is used. The website is run by Vanessa Romance Mental Health Counseling, P.C.',
  sections: [
    {
      heading: 'What this website collects',
      paragraphs: [
        'This website does not ask you for personal information, does not set cookies, and does not use analytics, advertising, or tracking tools. The fonts, images, and video on the site are served from the site itself, not from other companies.',
      ],
    },
    {
      heading: 'Website hosting',
      paragraphs: [
        'The website is hosted by Netlify. Like most web hosts, Netlify may automatically record technical information when you visit, such as your IP address, browser type, the pages you request, and the time of your visit. This information is used to deliver the site and keep it secure.',
      ],
    },
    {
      heading: 'Messages and appointments',
      paragraphs: [
        'The “Send a message” form and online scheduling are provided by SimplePractice, a secure practice-management platform for health care providers. The message form only loads from SimplePractice when you open it.',
        'Anything you type into the form or the scheduling portal goes directly to SimplePractice. This website does not see or store it. SimplePractice handles that information under its own privacy policy.',
      ],
    },
    {
      heading: 'Your health information',
      paragraphs: [
        'If you become a client, how your health information is used and protected is described in the Notice of Privacy Practices you receive when you begin services.',
        'Please do not share detailed health information through the website’s message form until we have spoken.',
      ],
    },
    {
      heading: 'Links to other websites',
      paragraphs: [
        'This website links to other websites, such as Psychology Today and the community and crisis resources listed on this site. Their privacy practices are their own; please review their policies when you visit them.',
      ],
    },
    {
      heading: 'Not for emergencies',
      paragraphs: [
        'This website and its contact form are not monitored for emergencies. If you are in immediate danger, call 911. For mental health or suicide-related crisis support, call or text 988.',
      ],
    },
    {
      heading: 'Changes to this policy',
      paragraphs: [
        'This policy may be updated from time to time. The date at the top of this page shows when it last changed.',
      ],
    },
  ] satisfies LegalSection[],
  links: [{ label: 'SimplePractice privacy policy', href: 'https://www.simplepractice.com/privacy/' }],
  questions: { text: 'Questions about this policy?', link: 'Send a message' },
};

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
