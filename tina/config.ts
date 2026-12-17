// TinaCMS: the editor Vanessa uses at /admin to change her copy and photos.
//
// Every form here edits one JSON file in /content. The site reads those
// files at build time (src/data/*.ts checks them against a schema), so
// each save commits to `main` and Netlify rebuilds the site, which takes
// about a minute.
//
// What she can't change here, on purpose: the menu and page addresses,
// the colours and layout, the crisis strip and emergency notices, and the
// "Made by Doable" credit. Those stay in code.
//
// Labels and help text are written for Vanessa, not for us: plain words,
// and a hint wherever a field could be confusing.
import { defineConfig, type Collection, type Template, type TinaField } from 'tinacms';

// Client edits commit straight to main, the live site (studio rule).
// Netlify sets HEAD to the branch being built; TINA_BRANCH overrides it.
const branch = process.env.TINA_BRANCH || process.env.HEAD || 'main';

// ---------- Field helpers ----------

type Options = { description?: string; required?: boolean };

const line = (name: string, label: string, o: Options = {}): TinaField => ({
  type: 'string',
  name,
  label,
  required: o.required ?? true,
  ...(o.description ? { description: o.description } : {}),
});

const box = (name: string, label: string, o: Options = {}): TinaField => ({
  ...line(name, label, o),
  ui: { component: 'textarea' },
} as TinaField);

/** One text box for several paragraphs, split on blank lines by the site */
const paragraphs = (name: string, label: string, description?: string): TinaField =>
  box(name, label, {
    description: [description, 'Leave an empty line between paragraphs.'].filter(Boolean).join(' '),
  });

const bullets = (name: string, label: string, description?: string): TinaField => ({
  type: 'string',
  name,
  label,
  list: true,
  ...(description ? { description } : {}),
});

const group = (name: string, label: string, fields: TinaField[], description?: string): TinaField => ({
  type: 'object',
  name,
  label,
  fields,
  ...(description ? { description } : {}),
});

const listOf = (
  name: string,
  label: string,
  fields: TinaField[],
  itemLabel: (item: Record<string, string | undefined>) => string | undefined,
  description?: string,
): TinaField => ({
  type: 'object',
  name,
  label,
  list: true,
  fields,
  ui: { itemProps: (item: Record<string, string | undefined>) => ({ label: itemLabel(item) || 'New item' }) },
  ...(description ? { description } : {}),
});

const LINK_HELP =
  'Web addresses start with https://. For a phone call use tel: and the number, e.g. tel:+15855550123. For a text message use sms:, e.g. sms:988.';

const validateHref = (value?: string) =>
  value && !/^(https:\/\/|\/|tel:|sms:|mailto:)/.test(value.trim())
    ? 'Start with https://, tel: or sms: (see the hint above).'
    : undefined;

const href = (name = 'href', label = 'Link'): TinaField => ({
  type: 'string',
  name,
  label,
  required: true,
  description: LINK_HELP,
  ui: { validate: validateHref },
} as TinaField);

const linkFields = (labelHelp = 'The words people see and tap.'): TinaField[] => [
  line('label', 'Text', { description: labelHelp }),
  href(),
];

// The formats src/data/schema.ts accepts (and Astro can optimise).
const PHOTO_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'avif'] as const;

const photo = (description: string): TinaField[] => [
  {
    type: 'image',
    name: 'photo',
    label: 'Photo',
    required: true,
    description: `${description} JPG, PNG, WebP or AVIF.`,
    // The media manager only offers and uploads these formats.
    accept: [...PHOTO_FORMATS],
    ui: {
      validate: (value?: string) =>
        value && !new RegExp(`\\.(${PHOTO_FORMATS.join('|')})$`, 'i').test(value)
          ? 'Please choose a JPG, PNG, WebP or AVIF photo.'
          : undefined,
    },
  } as TinaField,
  line('photoAlt', 'Photo description', {
    description: 'Describe the photo in a few words for visitors who use screen readers, e.g. "Vanessa smiling, in a black turtleneck".',
  }),
];

const optionalText = { required: false, description: 'Optional. Leave empty for no text under the heading.' };

const callToAction = (description?: string, { headingRequired = true, textRequired = true } = {}) =>
  group(
    'cta',
    'Closing box',
    [
      line('heading', 'Heading', headingRequired ? {} : { required: false, description: 'Optional.' }),
      box('text', 'Text', textRequired ? {} : optionalText),
    ],
    description,
  );

/** One form per file: Vanessa can edit a page, never create or delete one. */
const page = (name: string, label: string, file: string, fields: TinaField[], path = 'content/pages'): Collection => ({
  name,
  label,
  path,
  format: 'json',
  match: { include: file },
  ui: { allowedActions: { create: false, delete: false } },
  fields,
});

// ---------- Shared block templates ----------

const paragraphBlock: Template = {
  name: 'paragraph',
  label: 'Paragraph',
  ui: { itemProps: (item: { text?: string }) => ({ label: item?.text?.slice(0, 60) || 'Paragraph' }) },
  fields: [box('text', 'Text')],
};

// ---------- Collections ----------

const AREAS = [
  { value: 'parental-caregiver-wounds', label: 'Parental & Caregiver Wounds' },
  { value: 'self-worth-identity', label: 'Self-Worth & Identity' },
  { value: 'relationships-boundaries', label: 'Relationships & Boundaries' },
  { value: 'emotional-wellness-life-transitions', label: 'Emotional Wellness & Life Transitions' },
];

const settings = page(
  'settings',
  'Practice details & links',
  'site',
  [
    line('name', 'Practice name', { description: 'The full name, shown in the footer and in search results.' }),
    line('shortName', 'Short name'),
    box('description', 'Short description', {
      description: 'One sentence about the practice, shown in search results and when the site is shared.',
    }),
    href('scheduleUrl', 'Schedule an Appointment link'),
    href('contactWidgetUrl', 'Send a message form'),
    href('psychologyTodayUrl', 'Psychology Today profile'),
    line('footerTagline', 'Footer line under the logo', { description: 'e.g. "Virtual Therapy for Adults in NYS & DE".' }),
    listOf('licenses', 'Licenses', [line('state', 'State'), line('license', 'License')], (i) =>
      [i.state, i.license].filter(Boolean).join(': '),
    ),
    group(
      'services',
      'Services menu',
      [line('heading', 'Heading'), line('intro', 'Introduction'), bullets('items', 'Bullet points')],
      'What opens when visitors click "Services" in the menu.',
    ),
  ],
  'content/settings',
);

const home = page('home', 'Home', 'home', [
  group('hero', 'Top of the page', [
    line('title', 'Headline', { description: 'One line on computers; each sentence starts a new line on phones.' }),
    box('subtitle', 'Subtitle'),
  ], 'The video behind the headline is changed by Doable, not here.'),
  group('intro', 'Introduction', [line('heading', 'Heading'), paragraphs('text', 'Text')]),
  group('signs', '"You might find yourself here if…"', [
    line('heading', 'Heading'),
    listOf(
      'cards',
      'Cards',
      [
        line('title', 'Title'),
        bullets('points', 'Bullet points'),
        {
          type: 'string',
          name: 'area',
          label: 'Links to',
          required: true,
          options: AREAS,
          description: 'The Areas of Support page this card links to.',
        },
      ],
      (i) => i.title,
    ),
  ]),
  group(
    'telehealth',
    'Telehealth',
    [
      line('heading', 'Heading'),
      listOf(
        'points',
        'Bullet points',
        [
          line('text', 'Text'),
          {
            ...href('href', 'Link'),
            required: false,
            description: `Optional: makes the point a link, e.g. /getting-started#faq for the questions. ${LINK_HELP}`,
          } as TinaField,
        ],
        (i) => i.text,
      ),
    ],
    'Your licenses are listed beside it, from "Practice details & links".',
  ),
  group('quote', 'Quote', [box('text', 'Quote', { description: 'Without quotation marks: the site adds them.' }), line('author', 'Author')]),
  group('ready', 'Closing box', [line('heading', 'Heading'), box('text', 'Text', optionalText), ...photo('Shown beside the heading.')]),
]);

const meetVanessa = page('meetVanessa', 'Meet Vanessa', 'meet-vanessa', [
  line('heading', 'Heading'),
  ...photo('Your photo at the top of the page.'),
  paragraphs('intro', 'Introduction', 'Shown beside the photo. The first paragraph is larger.'),
  paragraphs('approach', 'Your approach'),
  group('background', 'Education & experience', [
    line('heading', 'Heading'),
    listOf('degrees', 'Degrees', [line('degree', 'Degree'), line('school', 'School')], (i) => i.degree),
    paragraphs('text', 'Text'),
  ]),
  group('funFact', 'Fun fact', [line('heading', 'Heading'), paragraphs('text', 'Text')]),
  callToAction(undefined, { textRequired: false }),
]);

const areas: Collection = {
  name: 'areas',
  label: 'Areas of Support pages',
  path: 'content/areas',
  format: 'json',
  ui: { allowedActions: { create: false, delete: false } },
  fields: [
    {
      ...box('description', 'Search result summary', {
        description: 'Shown under the page title in Google. 160 characters at most.',
      }),
      ui: {
        component: 'textarea',
        validate: (value?: string) =>
          value && value.trim().length > 160 ? `${value.trim().length} characters: please shorten to 160.` : undefined,
      },
    } as TinaField,
    line('heading', 'Page title', {
      required: false,
      description: 'Optional, e.g. "What Are Parental & Caregiver Wounds?". Empty: the page\'s name from the menu.',
    }),
    paragraphs('intro', 'Introduction', 'The first paragraph is larger.'),
    listOf(
      'sections',
      'Sections',
      [
        line('heading', 'Heading'),
        { ...paragraphs('text', 'Text', 'Optional.'), required: false } as TinaField,
        listOf(
          'items',
          'List',
          [
            line('term', 'Bold start', { required: false, description: 'Optional, e.g. "Parentification". Shown in bold before the text.' }),
            box('text', 'Text'),
          ],
          (i) => i.term || i.text?.slice(0, 60),
          'Optional.',
        ),
      ],
      (i) => i.heading,
      'Optional: shown between the introduction and "Areas we may explore".',
    ),
    box('quote', 'Quote', { required: false, description: 'Optional. Without quotation marks: the site adds them.' }),
    listOf('items', 'Areas we may explore', [line('title', 'Title'), box('text', 'Text')], (i) => i.title),
  ],
};

const areasShared = page(
  'areasShared',
  'Areas of Support: shared text',
  'areas-of-support',
  [line('heading', 'Heading above the list', { description: 'Used on all four pages.' }), callToAction('Used on all four pages.', { textRequired: false })],
);

const gettingStarted = page('gettingStarted', 'Getting Started', 'getting-started', [
  group('intro', 'Top of the page', [line('heading', 'Heading'), box('lead', 'Introduction')]),
  group('therapy', 'Individual therapy', [
    line('heading', 'Heading'),
    box('text', 'Text', { required: false, description: 'Optional. Shown above the bullet points.' }),
    bullets('features', 'Bullet points'),
  ]),
  line('faqHeading', 'Questions heading'),
  listOf(
    'faqs',
    'Questions',
    [
      line('question', 'Question'),
      {
        type: 'object',
        name: 'answer',
        label: 'Answer',
        list: true,
        description: 'Build the answer from paragraphs, lists and quotes.',
        templates: [
          paragraphBlock,
          {
            name: 'list',
            label: 'List',
            ui: { itemProps: (item: { label?: string }) => ({ label: item?.label || 'List' }) },
            fields: [line('label', 'Text above the list'), bullets('items', 'Items')],
          },
          {
            name: 'quote',
            label: 'Quote',
            ui: { itemProps: () => ({ label: 'Quote' }) },
            fields: [box('text', 'Quote', { description: 'Without quotation marks: the site adds them.' })],
          },
        ],
      },
    ],
    (i) => i.question,
  ),
]);

const crisis = page('crisis', 'Crisis Resources', 'crisis', [
  line('heading', 'Heading'),
  box('lead', 'Introduction'),
  listOf(
    'resources',
    'Crisis lines',
    [
      line('name', 'Name'),
      line('contact', 'How to reach it', { description: 'As written in the table, e.g. "Call or text 988".' }),
      box('support', 'What it helps with'),
      listOf('actions', 'Buttons', linkFields('The button text, e.g. "Call 988".'), (i) => i.label),
    ],
    (i) => i.name,
    'The "call 911" notice above the table stays fixed, so it can never be removed by accident.',
  ),
]);

const resource: TinaField[] = [
  line('name', 'Name'),
  box('description', 'Description', { required: false }),
  listOf('contacts', 'Phone and text buttons', linkFields('e.g. "Call 1-800-273-8255".'), (i) => i.label),
  group('link', 'Website link', linkFields('e.g. "Visit 211 New York".'), 'Optional.'),
];

const stateFields = (label: string): TinaField =>
  group(label === 'New York' ? 'newYork' : 'delaware', label, [
    line('name', 'Heading'),
    listOf(
      'groups',
      'Groups',
      [line('title', 'Group heading'), listOf('resources', 'Organizations', resource, (i) => i.name)],
      (i) => i.title,
    ),
  ]);

const community = page('community', 'Community Supports', 'community', [
  group('intro', 'Top of the page', [line('heading', 'Heading'), box('lead', 'Introduction')]),
  stateFields('New York'),
  stateFields('Delaware'),
  box('note', 'Note under the state buttons', {
    description: 'One paragraph. The emergency box below it (911 and 988) stays fixed, so it can never be removed by accident.',
  }),
]);

const trauma = page('trauma', 'Trauma', 'trauma', [
  line('heading', 'Heading'),
  box('subtitle', 'Subtitle'),
  paragraphs('intro', 'Introduction'),
  listOf(
    'sections',
    'Sections',
    [
      line('heading', 'Heading'),
      {
        type: 'object',
        name: 'blocks',
        label: 'Content',
        list: true,
        description: 'Build the section from paragraphs and lists.',
        templates: [
          paragraphBlock,
          {
            name: 'list',
            label: 'List',
            ui: { itemProps: (item: { intro?: string }) => ({ label: item?.intro || 'List' }) },
            fields: [
              line('intro', 'Text above the list', { required: false }),
              listOf(
                'items',
                'Items',
                [
                  line('term', 'Bold start', { required: false, description: 'Optional, e.g. "Relationships". Shown in bold before the text.' }),
                  box('text', 'Text'),
                ],
                (i) => i.term || i.text?.slice(0, 60),
              ),
            ],
          },
        ],
      },
    ],
    (i) => i.heading,
  ),
  box('closingLine', 'Closing line', { description: 'Shown set apart at the end of the last section.' }),
  group('resources', 'Helpful resources', [line('heading', 'Heading'), listOf('links', 'Links', linkFields(), (i) => i.label)]),
  callToAction(undefined, { headingRequired: false }),
]);

const noSurprisesAct = page('noSurprisesAct', 'No Surprises Act', 'no-surprises-act', [
  line('heading', 'Heading'),
  box('intro', 'Introduction'),
  group('rights', 'Your rights', [line('heading', 'Heading'), box('text', 'Text'), bullets('items', 'Bullet points')]),
  group('dispute', 'If your bill is higher', [line('heading', 'Heading'), paragraphs('text', 'Text')]),
  group('questions', 'Questions or requests', [
    line('heading', 'Heading'),
    box('intro', 'Introduction'),
    line('practice', 'Practice name'),
    group('phone', 'Phone number', linkFields('The number as people see it, e.g. (585) 555-0123.')),
    box('outro', 'Closing text'),
  ]),
  group('moreInfo', 'More information', [
    box('before', 'Text before the link'),
    group('link', 'Link', linkFields()),
    group('helpDesk', 'Help desk', [box('before', 'Text before the number'), group('phone', 'Phone number', linkFields())]),
  ]),
]);

const privacy = page('privacy', 'Privacy Policy', 'privacy', [
  line('heading', 'Heading'),
  box('summary', 'Summary under the heading'),
  line('effective', 'Effective date', { description: 'e.g. "This notice went into effect on January 1, 2025".' }),
  line('updated', 'Last updated', { description: 'Shown after "Last updated:", e.g. "January 2025".' }),
  listOf(
    'sections',
    'Sections',
    [
      line('heading', 'Heading'),
      { ...paragraphs('text', 'Introduction', 'Optional. Shown above the points.'), required: false } as TinaField,
      listOf(
        'items',
        'Points',
        [
          box('text', 'Text'),
          bullets('subItems', 'Lettered list', 'Optional. Shown as a, b, c… under this point.'),
        ],
        (i) => i.text?.slice(0, 60),
      ),
    ],
    (i) => i.heading,
  ),
  box('closing', 'Closing text', { description: 'Shown in bold at the end of the page.' }),
]);

const contact = page('contact', 'Contact', 'contact', [
  group('message', '"Send a message" card', [line('heading', 'Heading'), box('text', 'Text')]),
  group('schedule', '"Schedule an appointment" card', [line('heading', 'Heading'), box('text', 'Text')]),
  group(
    'psychologyToday',
    'Psychology Today card',
    [line('heading', 'Heading'), box('text', 'Text')],
    'The emergency notice under the cards stays fixed.',
  ),
]);

export default defineConfig({
  branch,
  // Only needed for editing the live site through TinaCloud. Local editing
  // (`npm run dev:cms`) works without them. Set in Netlify, never in code.
  clientId: process.env.PUBLIC_TINA_CLIENT_ID ?? null,
  token: process.env.TINA_TOKEN ?? null,

  build: { outputFolder: 'admin', publicFolder: 'public' },
  // Uploads go to src/assets/uploads (not public/), so Astro still resizes
  // and compresses them. Content files store "/uploads/<file>".
  media: { tina: { publicFolder: 'src/assets', mediaRoot: 'uploads' } },

  schema: {
    collections: [
      home,
      meetVanessa,
      areas,
      areasShared,
      gettingStarted,
      crisis,
      community,
      trauma,
      noSurprisesAct,
      privacy,
      contact,
      settings,
    ],
  },
});
