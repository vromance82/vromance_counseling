// Areas of Support pages (#14). Moves to TinaCMS with #3.
//
// Copy is the client's, from the brief, with the surrounding quote marks
// removed and otherwise kept as written (she reviews it in #24). Keyed by
// the slugs in AREAS_OF_SUPPORT (consts.ts), which drive the menu.
import { AREAS_OF_SUPPORT } from '../consts';

export type AreaSlug = (typeof AREAS_OF_SUPPORT)[number]['slug'];
export type AreaItem = { title: string; text: string };
export type AreaContent = {
  /** Under 160 characters, for search results */
  description: string;
  intro: string;
  items: AreaItem[];
};

export const AREAS_HEADING = 'Areas we may explore';

export const AREAS: Record<AreaSlug, AreaContent> = {
  'parental-childhood-wounds': {
    description:
      'Telehealth therapy for adults exploring mother and father wounds, childhood emotional neglect, unmet needs and difficult family dynamics.',
    intro:
      'Our early relationships and childhood experiences can influence how we see ourselves, navigate relationships, and understand our emotional needs as adults. Therapy provides space to explore these experiences, acknowledge what may have been missing, and begin making sense of how your past continues to show up in your present.',
    items: [
      {
        title: 'Mother and Father Wounds',
        text: 'Exploring the emotional impact of parental relationships, including experiences of criticism, inconsistency, emotional distance, or unmet expectations.',
      },
      {
        title: 'Childhood Emotional Neglect',
        text: 'Understanding the impact of growing up feeling emotionally unseen, unheard, or unsupported.',
      },
      {
        title: 'Unmet Emotional Needs',
        text: 'Recognizing the emotional needs that may not have been acknowledged or fulfilled and learning how to honor those needs in adulthood.',
      },
      {
        title: 'Difficult Family Dynamics',
        text: 'Navigating complicated family relationships, family roles, expectations, and patterns that may continue into adulthood.',
      },
      {
        title: 'Childhood Trauma & Unresolved Experiences',
        text: 'Processing difficult or painful childhood experiences that may continue to influence your emotional well-being and relationships.',
      },
    ],
  },
  'self-worth-identity': {
    description:
      'Telehealth therapy for adults working through self-doubt, finding their voice, and reconnecting with their own needs, values and identity.',
    intro:
      'The way you view yourself can be shaped by past experiences, relationships, and the messages you have received throughout life. Therapy creates space to challenge limiting beliefs, strengthen self-trust, and reconnect with the parts of yourself that may have been overlooked while navigating the expectations of others.',
    items: [
      {
        title: 'Low Self-Esteem & Self-Doubt',
        text: 'Understanding the beliefs and experiences that contribute to questioning your worth, abilities, or decisions.',
      },
      {
        title: 'Difficulty Trusting Yourself',
        text: 'Rebuilding confidence in your feelings, instincts, choices, and ability to advocate for yourself.',
      },
      {
        title: 'Finding Your Voice',
        text: 'Developing the confidence to express your thoughts, communicate your needs, and show up authentically.',
      },
      {
        title: 'Identity & Self-Discovery',
        text: 'Exploring who you are beyond the roles, expectations, and experiences that have shaped your life.',
      },
      {
        title: 'Reconnecting With Your Needs & Values',
        text: 'Identifying what matters to you and learning to make choices that reflect your values, priorities, and sense of self.',
      },
    ],
  },
  'relationships-boundaries': {
    description:
      'Telehealth therapy for adults navigating relationship patterns, people-pleasing, boundaries, fear of rejection and family conflict.',
    intro:
      'The relationships we experience throughout life can influence how we communicate, connect, and show up for ourselves and others. Therapy offers an opportunity to recognize relationship patterns, explore underlying fears, and develop healthier ways of relating while honoring your own needs and boundaries.',
    items: [
      {
        title: 'Relationship Challenges',
        text: 'Understanding recurring relationship patterns, communication difficulties, and challenges with connection and trust.',
      },
      {
        title: 'People-Pleasing & Difficulty Saying No',
        text: 'Exploring the fear of disappointing others, seeking approval, and prioritizing others at the expense of yourself.',
      },
      {
        title: 'Establishing Healthy Boundaries',
        text: 'Learning to recognize your limits, communicate your needs, and create relationships that allow space for mutual respect.',
      },
      {
        title: 'Fear of Rejection or Abandonment',
        text: 'Exploring how past experiences may influence your ability to feel secure, trust others, and navigate emotional closeness.',
      },
      {
        title: 'Family & Interpersonal Conflict',
        text: 'Navigating disagreements, complicated family relationships, and the emotional challenges of maintaining connections while honoring yourself.',
      },
    ],
  },
  'emotional-wellness-life-transitions': {
    description:
      'Telehealth therapy for adults facing anxiety, depression, grief and loss, emotional overwhelm, or big changes in life.',
    intro:
      'Life brings experiences that can leave us feeling overwhelmed, disconnected, or uncertain about what comes next. Therapy provides support as you navigate emotional challenges, process significant changes, and develop a better understanding of your emotions and needs throughout different seasons of life.',
    items: [
      {
        title: 'Anxiety & Depression',
        text: 'Understanding emotional distress, recurring worries, low mood, and the ways these experiences affect everyday life.',
      },
      {
        title: 'Grief & Loss',
        text: 'Making space for the emotional impact of loss, including the loss of relationships, life expectations, identity, and significant life changes.',
      },
      {
        title: 'Emotional Regulation',
        text: 'Developing awareness of emotional responses and exploring ways to navigate difficult feelings with greater understanding and intention.',
      },
      {
        title: 'Life Transitions & Adjustment',
        text: 'Navigating changes in relationships, career, family roles, adulthood, and other significant life experiences.',
      },
      {
        title: 'Feeling Disconnected or Overwhelmed',
        text: 'Exploring experiences of feeling stuck, emotionally exhausted, disconnected from yourself, or uncertain about your direction',
      },
    ],
  },
};

/** Closing block on every Areas of Support page */
export const AREAS_CTA = {
  heading: 'Ready to begin?',
  text: 'Getting Started explains how sessions work, fees and insurance, and what to expect. When you feel ready, you can schedule an appointment online.',
};
