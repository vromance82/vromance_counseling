// Understanding Trauma page (#18). Moves to TinaCMS with #3.
//
// The client's copy from the brief, as written. Link fixes (checked
// 2026-12-02): every "?utm_source=chatgpt.com" removed; "National Center
// for PTSD" pointed to mentalhealth.org (a UK charity), now ptsd.va.gov;
// "SAMHSA – Understanding Trauma" pointed to a federal task force page,
// now SAMHSA's "What is trauma and its effects?" page.

/** A paragraph, or a list of "Term: text" items with an optional lead-in */
export type Block = string | { intro?: string; items: { term?: string; text: string }[] };
export type TraumaSection = { id: string; heading: string; blocks: Block[] };

const SECTIONS: TraumaSection[] = [
  {
    id: 'everyday-life',
    heading: 'How Can Trauma Show Up in Everyday Life?',
    blocks: [
      'Trauma can affect people in different ways. Its impact may extend beyond memories of difficult experiences and influence how you experience yourself, others, and the world around you.',
      {
        intro: 'You might notice:',
        items: [
          {
            term: 'Emotional experiences',
            text: 'Anxiety, irritability, shame, guilt, emotional overwhelm, or difficulty identifying and expressing feelings.',
          },
          {
            term: 'Relationships',
            text: 'Difficulty trusting others, fear of rejection or abandonment, people-pleasing, or struggling to establish boundaries.',
          },
          {
            term: 'Sense of self',
            text: 'Self-doubt, harsh self-criticism, feeling unworthy, or questioning your needs and identity.',
          },
          {
            term: 'Coping patterns',
            text: 'Avoidance, shutting down, overthinking, perfectionism, or feeling responsible for everyone else’s emotions.',
          },
          {
            term: 'Physical responses',
            text: 'Feeling constantly on edge, tension, difficulty relaxing, sleep disturbances, or feeling emotionally and physically exhausted.',
          },
        ],
      },
      'These responses may have developed as ways of navigating experiences that felt overwhelming or unpredictable. They do not define who you are.',
    ],
  },
  {
    id: 'past-and-present',
    heading: 'Understanding the Connection Between Past Experiences and Present Patterns',
    blocks: [
      'Sometimes, the ways we learned to cope earlier in life continue to influence how we navigate adulthood.',
      'Experiences such as childhood emotional neglect, inconsistent caregiving, family conflict, emotionally unavailable relationships, or unmet emotional needs can shape our understanding of safety, connection, trust, and self-worth.',
      {
        intro: 'You may have learned to:',
        items: [
          { text: 'Put other people’s needs before your own.' },
          { text: 'Stay quiet to avoid conflict or disappointment.' },
          { text: 'Become highly independent because relying on others didn’t feel safe.' },
          { text: 'Seek reassurance or validation to feel secure.' },
          { text: 'Minimize your emotions or convince yourself that your needs aren’t important.' },
        ],
      },
      'While these patterns may have served a purpose at one point in your life, they may no longer align with the relationships or life you want to create.',
      'Healing involves understanding where these patterns came from, recognizing how they show up today, and exploring new ways of responding that feel more aligned with who you are becoming.',
    ],
  },
  {
    id: 'trauma-informed-therapy',
    heading: 'What Does Trauma-Informed Therapy Look Like?',
    blocks: [
      'Trauma-informed therapy creates space for you to explore your experiences without feeling pressured to revisit everything before you are ready.',
      'Our work begins with understanding you as a whole person—not simply focusing on what happened to you or the challenges you are experiencing.',
      {
        intro: 'Together, we may explore:',
        items: [
          {
            term: 'Building awareness',
            text: 'Recognizing emotional responses, behaviors, and patterns that may be connected to past experiences.',
          },
          {
            term: 'Understanding your parts',
            text: 'Exploring the different parts of yourself that may hold fear, self-doubt, anger, or protective responses with curiosity and compassion.',
          },
          {
            term: 'Reconnecting with your voice',
            text: 'Identifying your needs, values, and emotions while strengthening your ability to communicate them.',
          },
          {
            term: 'Creating healthier boundaries',
            text: 'Learning to honor your needs without feeling responsible for managing everyone else’s feelings.',
          },
          {
            term: 'Rewriting your narrative',
            text: 'Exploring the beliefs and stories you have developed about yourself and creating space for a more empowering understanding of who you are.',
          },
        ],
      },
      'Therapy is collaborative, and you remain an active participant in your healing. We move at a pace that respects your experiences, readiness, and sense of safety.',
    ],
  },
  {
    id: 'healing',
    heading: 'Healing Is Not About Becoming Someone Else',
    blocks: [
      'Healing doesn’t mean forgetting what happened, having all the answers, or never experiencing difficult emotions again.',
      'It is about developing a different relationship with yourself and your experiences. It is learning to recognize your needs, make room for your emotions, establish boundaries, and respond to yourself with greater understanding and compassion.',
      'You can acknowledge what you’ve been through without allowing those experiences to define the rest of your story.',
    ],
  },
];

export const TRAUMA = {
  eyebrow: 'Resources',
  heading: 'Understanding Trauma & Its Impact',
  subtitle: 'Making sense of your experiences, reconnecting with yourself, and creating space for healing.',
  intro: [
    'Trauma is not defined solely by what happened to you, but also by how those experiences affected you. It can develop following a single overwhelming experience, repeated exposure to distress, or ongoing experiences that leave you feeling unsafe, unheard, or emotionally unsupported.',
    'Sometimes, the impact of trauma is easy to recognize. Other times, it shows up in less obvious ways, influencing how you see yourself, navigate relationships, respond to conflict, or make sense of your emotions.',
    'You may find yourself struggling with patterns you don’t fully understand, feeling disconnected from yourself, or responding to situations in ways that don’t seem to reflect who you want to be. These experiences may be connected to what you have learned to do to cope, adapt, or get through difficult circumstances.',
    'Understanding these patterns is not about blaming yourself. It’s about developing a deeper understanding of your experiences and making room for something different.',
  ],
  sections: SECTIONS,
  /** Set apart at the end of the healing section */
  closingLine:
    'You deserve to feel heard, connected, and empowered to create a life that reflects who you are—not just what you’ve experienced.',
  resources: {
    heading: 'Helpful resources',
    links: [
      { label: 'SAMHSA – Understanding Trauma', href: 'https://www.samhsa.gov/mental-health/trauma-violence' },
      {
        label: 'SAMHSA – Trauma-Informed Care',
        href: 'https://www.samhsa.gov/resource/dbhis/tip-57-trauma-informed-care-behavioral-health-services',
      },
      { label: 'National Center for PTSD and Trauma Resources', href: 'https://www.ptsd.va.gov/' },
    ],
  },
  cta: {
    heading: 'When you feel ready',
    // Our wording, in her voice: confirm with the client in #24
    text: 'We can move at your pace. If you’d like to talk about whether trauma-informed therapy is right for you, schedule an appointment or send me a message.',
  },
};
