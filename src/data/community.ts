// Community Supports page (#17). Moves to TinaCMS with #3.
//
// The client's copy from the brief. Link fixes (checked 2026-12-02):
// - every "?utm_source=chatgpt.com" removed
// - NY "Visit the coalition" pointed to justice.gov: now NYSCADV
// - NY "Find support and local services" pointed to a health.ny.gov
//   pregnancy leaflet: now the NY Office for the Prevention of Domestic
//   Violence, which runs the hotline

export type ResourceAction = { label: string; href: string };
export type Resource = {
  name: string;
  description?: string;
  /** Phone and text options, as tel: / sms: links */
  contacts: ResourceAction[];
  /** The organisation's website */
  link?: ResourceAction;
};
export type ResourceGroup = { title: string; resources: Resource[] };
export type StateResources = {
  /** Anchor the menu links to (/resources/community#new-york): keep it */
  id: 'new-york' | 'delaware';
  name: string;
  groups: ResourceGroup[];
};

const TREVOR_PROJECT = {
  name: 'The Trevor Project',
  contacts: [
    { label: 'Call 1-866-488-7386', href: 'tel:+18664887386' },
    { label: 'Text START to 678-678', href: 'sms:678678?&body=START' },
  ],
  link: { label: 'Visit The Trevor Project', href: 'https://www.thetrevorproject.org/' },
};

export const COMMUNITY_INTRO = {
  eyebrow: 'Resources',
  heading: 'Community Supports',
  // Our wording: confirm with the client in #24
  lead: 'Local services for everyday needs, mental health, substance use and safety, in New York and Delaware.',
};

export const STATES: StateResources[] = [
  {
    id: 'new-york',
    name: 'New York State',
    groups: [
      {
        title: 'Community support & basic needs',
        resources: [
          {
            name: '211 New York',
            description:
              'Connection to local food assistance, housing, healthcare, transportation, utility assistance, and other community services.',
            contacts: [
              { label: 'Dial 211', href: 'tel:211' },
              { label: 'Text your ZIP code to 898-211', href: 'sms:898211' },
            ],
            link: { label: 'Visit 211 New York', href: 'https://www.211newyork.org/' },
          },
        ],
      },
      {
        title: 'Mental health & substance use',
        resources: [
          {
            name: 'New York State Office of Mental Health',
            description: 'Find community mental health programs, services, and treatment providers by county.',
            contacts: [],
            link: { label: 'Find mental health programs', href: 'https://omh.ny.gov/' },
          },
          {
            name: 'New York State HOPEline',
            description: 'Free, confidential, 24/7 substance use and gambling support and treatment referrals.',
            contacts: [
              { label: 'Call 1-877-846-7369', href: 'tel:+18778467369' },
              { label: 'Text HOPENY to 467369', href: 'sms:467369?&body=HOPENY' },
            ],
            link: { label: 'Visit HOPEline', href: 'https://oasas.ny.gov/hopeline' },
          },
        ],
      },
      {
        title: 'Domestic violence & sexual assault',
        resources: [
          {
            name: 'New York State Domestic and Sexual Violence Hotline',
            contacts: [
              { label: 'Call 1-800-942-6906', href: 'tel:+18009426906' },
              { label: 'Text 844-997-2121', href: 'sms:+18449972121' },
            ],
            link: { label: 'Find support and local services', href: 'https://opdv.ny.gov/survivors-victims' },
          },
          {
            name: 'New York State Coalition Against Domestic Violence',
            description:
              'Information and connections to domestic violence programs and support services across the state.',
            contacts: [],
            link: { label: 'Visit the coalition', href: 'https://www.nyscadv.org/' },
          },
        ],
      },
      {
        title: 'Additional support',
        resources: [{ ...TREVOR_PROJECT, description: 'Crisis support and connection for LGBTQ+ young people.' }],
      },
    ],
  },
  {
    id: 'delaware',
    name: 'Delaware',
    groups: [
      {
        title: 'Community support & basic needs',
        resources: [
          {
            name: 'Delaware 211',
            description:
              'Connects individuals and families with food assistance, housing, healthcare, transportation, financial assistance, and other community services.',
            contacts: [
              { label: 'Call 211', href: 'tel:211' },
              { label: 'Text your ZIP code to 898-211', href: 'sms:898211' },
            ],
            link: { label: 'Visit Delaware 211', href: 'https://delaware211.org/' },
          },
        ],
      },
      {
        title: 'Mental health & substance use',
        resources: [
          {
            name: 'Delaware Division of Substance Abuse and Mental Health',
            description:
              'Information about behavioral health services, treatment options, crisis intervention, and recovery support.',
            contacts: [{ label: 'Delaware HopeLine: 1-833-946-7333', href: 'tel:+18339467333' }],
            link: {
              label: 'Explore Delaware mental health resources',
              href: 'https://dhss.delaware.gov/dsamh/division-of-substance-abuse-and-mental-health/community-resources/',
            },
          },
          {
            name: 'Delaware Mobile Crisis Intervention Services',
            description: '24/7 crisis intervention and mobile support.',
            contacts: [
              { label: 'Northern Delaware: 1-800-652-2929', href: 'tel:+18006522929' },
              { label: 'Southern Delaware: 1-800-345-6785', href: 'tel:+18003456785' },
            ],
            link: {
              label: 'View crisis intervention services',
              href: 'https://dhss.delaware.gov/dsamh/division-of-substance-abuse-and-mental-health/crisis-intervention/crisis-response/',
            },
          },
        ],
      },
      {
        title: 'Domestic violence & sexual assault',
        resources: [
          {
            name: 'Delaware Coalition Against Domestic Violence',
            description:
              'Connects survivors with domestic violence programs, safety planning, advocacy, and support.',
            contacts: [
              { label: 'New Castle County: 302-762-6110', href: 'tel:+13027626110' },
              { label: 'Kent and Sussex Counties: 302-422-8058', href: 'tel:+13024228058' },
            ],
            link: { label: 'Visit the coalition', href: 'https://dcadv.org/' },
          },
          {
            name: 'YWCA Delaware Sexual Assault Response Center',
            description: 'Confidential crisis support and resources for survivors of sexual violence.',
            contacts: [{ label: '24-hour hotline: 1-800-773-8570', href: 'tel:+18007738570' }],
            link: { label: 'Visit YWCA Delaware', href: 'https://www.ywcade.org/' },
          },
        ],
      },
      {
        title: 'Additional support',
        resources: [
          {
            name: 'ContactLifeline',
            description: 'Crisis counseling, emotional support, and referrals.',
            contacts: [{ label: 'Call 1-800-262-9800', href: 'tel:+18002629800' }],
            link: { label: 'Visit ContactLifeline', href: 'https://www.contactlifeline.org/' },
          },
          { ...TREVOR_PROJECT, description: 'LGBTQ+ youth crisis support.' },
        ],
      },
    ],
  },
];

export const DISCLAIMER = [
  'Please Note: The resources listed on this page are provided for informational purposes and are intended to help connect individuals with additional community support. Vanessa Romance Mental Health Counseling, P.C. does not endorse or guarantee the services provided by external organizations. Please contact each organization directly to confirm eligibility, availability, and service details.',
  'If you are experiencing an immediate medical emergency or are in immediate danger, call 911. For mental health or suicide-related crisis support, call or text 988. This website and its contact form are not monitored for emergencies.',
];
