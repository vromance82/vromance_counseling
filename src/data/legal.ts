// Privacy Policy and Good Faith Estimate pages (#20). Moves to TinaCMS
// with #3.
//
// DRAFTS for the client to review and approve before launch: we describe
// what the website does, but this is not legal advice.
//
// The privacy policy describes the site as built: no cookies, analytics
// or third-party scripts on page load; fonts, images and video are
// self-hosted; SimplePractice loads only when "Send a message" is opened.
// Update it if that changes (e.g. the Psychology Today seal, #9).
//
// The Good Faith Estimate text is CMS's standard "Right to a Good Faith
// Estimate" notice (No Surprises Act), which providers may use as is.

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

export const GOOD_FAITH_ESTIMATE = {
  heading: 'Good Faith Estimate',
  eyebrow: 'No Surprises Act',
  lead: 'You have the right to receive a “Good Faith Estimate” explaining how much your medical care will cost.',
  intro:
    'Under the law, health care providers need to give patients who don’t have insurance or who are not using insurance an estimate of the bill for medical items and services.',
  rights: [
    'You have the right to receive a Good Faith Estimate for the total expected cost of any non-emergency items or services. This includes related costs like medical tests, prescription drugs, equipment, and hospital fees.',
    'Make sure your health care provider gives you a Good Faith Estimate in writing at least 1 business day before your medical service or item. You can also ask your health care provider, and any other provider you choose, for a Good Faith Estimate before you schedule an item or service.',
    'If you receive a bill that is at least $400 more than your Good Faith Estimate, you can dispute the bill.',
    'Make sure to save a copy or picture of your Good Faith Estimate.',
  ],
  moreInfo: {
    text: 'For questions or more information about your right to a Good Faith Estimate, visit www.cms.gov/nosurprises or call 1-800-985-3059.',
    links: [
      { label: 'Visit cms.gov/nosurprises', href: 'https://www.cms.gov/nosurprises' },
      { label: 'Call 1-800-985-3059', href: 'tel:+18009853059' },
    ] satisfies LegalLink[],
  },
  // Our wording, in her voice: confirm with the client in #24
  request: {
    text: 'If you are paying for therapy yourself and would like a Good Faith Estimate,',
    link: 'send me a message',
  },
};
