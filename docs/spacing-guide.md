# Spacing guide

How we space things on this site: between images, text, paragraphs,
cards and sections. It follows common UI/UX practice (the 8-point grid
used by Material Design, Apple's guidelines and IBM Carbon; the
Gestalt law of proximity; WCAG) and maps each rule to the tokens at the
top of `src/styles/global.css`.

Read it before adding a page, a component or a layout change. If a
design needs a value the scale doesn't have, ask first; don't invent
one.

## The three principles

1. **Use the scale, never a raw value.** Every margin, padding and gap
   is a `--space-*` token (or `--section-space` / `--gutter`). The only
   other values are the component defaults listed under
   [Allowed exceptions](#allowed-exceptions), such as the fluid padding
   of `.card` and `.panel--sage`: reuse those classes rather than
   writing new values. A fixed set of steps is what makes a page look
   ordered, even when nobody can say why.
2. **Closer means related (law of proximity).** Space inside a group is
   always smaller than the space around it. A heading sits closer to
   the text it introduces than to the text above it; a caption is
   closer to its photo than to the next paragraph; the gap inside a
   card is smaller than the gap between cards.
3. **Space grows with the size of the thing it separates.** Words <
   lines < paragraphs < blocks < sections. Each level up takes the next
   step or two on the scale.

## The scale

Based on 8px (0.5rem), with 4px half-steps for small parts. 1rem = 16px.

| Token | Size | Use it for |
| --- | --- | --- |
| `--space-3xs` | 4px | Icon to its label; tight inline gaps |
| `--space-2xs` | 8px | Image to caption; list item to list item; inside buttons and tags |
| `--space-xs` | 12px | Eyebrow to its heading; label to field |
| `--space-s` | 16px | Paragraph to paragraph; heading to its text; gap inside a card |
| `--space-m` | 24px | Between cards; between blocks in a `.stack`; text to image |
| `--space-l` | 32px | Before a new sub-heading (h3) in a section; between form groups |
| `--space-xl` | 48px | Between major blocks inside a section; before a new h2 in long text |
| `--space-2xl` | 80px | Between columns of a two-column desktop layout |
| `--space-3xl` | 128px | Rare: very large breathing room on wide screens |
| `--section-space` | 48 → 112px | Top and bottom padding of every `.section` (fluid) |
| `--gutter` | 16 → 40px | Left and right page margin (fluid) |

## Rules by element

### Text

- **Body line height: 1.5–1.7.** Ours is 1.65 on `body`. Headings are
  tighter (1.15–1.2) because large type needs less.
- **Line length: 45–75 characters.** Body text stays in `.prose`
  (`--width-prose`, 40rem, about 70 characters). Headings may be wider
  than the text under them; body text never is.
- **Paragraph to paragraph: `--space-s`** (one line's worth). Already
  set on `p`, `ul` and `ol`; don't add more.
- **Lists:** items `--space-2xs` apart at most; a list sits
  `--space-s` from the paragraphs around it, like a paragraph.
- **Left-align body text.** Centre only short lines (a title, a
  one-sentence intro, a button row).

### Headings

- **Below a heading: `--space-s`** (the default on `h1`–`h4`). The
  heading belongs to what follows it.
- **Above a heading: at least twice what's below it.** In long text,
  `--space-l` before an h3 and `--space-xl` before an h2. A heading
  that sits halfway between two paragraphs reads as belonging to
  neither.
- **Eyebrow to heading: `--space-xs`.**
- **Heading to the first card or image row: `--space-m` or `--space-l`.**

### Images

- **Image to its caption: `--space-2xs`.** Nothing else goes between
  them.
- **Image to text in the same block: `--space-m`.** Stacked on phones,
  the text is `--space-m` below the image.
- **Image beside text (desktop): `--space-xl` to `--space-2xl` between
  the columns.** Align the top of the text with the top of the image,
  or centre them vertically; pick one per layout and keep it.
- **Full-bleed images** (hero, dividers) need no margin of their own:
  the next section's `--section-space` does the work.

### Cards

- **Inside a card:** padding is the `.card` default
  (`clamp(1.25rem, 1rem + 1.5vw, 2rem)`, 20 → 32px); the gap between
  its parts is `--space-s`. The last child has no bottom margin
  (already handled by `.card > :last-child`).
- **Between cards: `--space-m`** on phones and desktops alike. Cards
  in a grid use `gap`, never margins, so rows and columns match.
- **Rule of thumb:** keep the gap between cards close to the padding
  inside them. Much smaller and the cards read as one block. Our
  defaults (24px gap, 20 → 32px padding) are within that range; don't
  shrink the gap below `--space-m`.
- **Equal heights in a row:** let the grid stretch them; don't set
  heights by hand.

### Sections and page layout

- **Every page band is a `.section`**, which pads top and bottom with
  `--section-space`. Don't stack extra margins on top of it; two
  sections in a row get one section's worth of space each.
- **Inside a section, between major blocks: `--space-xl`.**
- **Page sides: `--gutter`.** Content never touches the screen edge.
- **Content width:** `--width-content` (72rem) for layouts,
  `--width-prose` (40rem) for reading.

### Buttons, links and controls

- **Touch targets: at least 44×44px.** WCAG 2.2 requires 24×24px as a
  minimum; Apple asks for 44pt and Material for 48dp, so we aim for 44.
- **Button padding** is set in `em` (`0.75em 1.75em`) so it grows with
  the text. Keep it.
- **Between buttons in a row: `--space-s`.** Stacked on phones:
  `--space-2xs` to `--space-s`.
- **Button below text: `--space-m`.**

## Phones, tablets and desktops

- The fluid tokens (`--section-space`, `--gutter`, card padding, type
  scale) already shrink on small screens. Use them instead of adding
  media queries for spacing.
- Fixed tokens stay the same on every screen. Between 375px and 1440px
  wide, a page should only need the fluid ones to change.
- When a two-column layout stacks on phones, its column gap becomes a
  row gap one or two steps smaller (e.g. `--space-2xl` → `--space-m`).

## Accessibility

- **WCAG 1.4.12 (Text Spacing, AA):** the page must still work when a
  reader raises line height to 1.5, paragraph spacing to 2× the font
  size, letter spacing to 0.12em and word spacing to 0.16em. So never
  give text boxes a fixed height, and never clip overflowing text.
- **WCAG 2.5.8 (Target Size, AA):** targets at least 24×24px. A
  smaller target passes only if a 24px-diameter circle centred on it
  doesn't touch another target or another target's circle (or one of
  the criterion's other exceptions applies, such as a link inside a
  sentence). "24px apart" is not the test. See the 44px goal above.
- **WCAG 1.4.4 (Resize Text, AA):** at 200% zoom nothing is cut off or
  overlapping.
- **WCAG 1.4.10 (Reflow, AA):** at 400% zoom (the same as a 320px-wide
  window) the page reads in one column with no sideways scrolling.

## Allowed exceptions

Some values sit outside the scale on purpose. Keep them; don't copy
them into new work:

- `em`-based padding on buttons, the header nav and the crisis strip,
  so they scale with their text.
- `padding-left: 1.2em` on lists, which lines the bullet up with the
  text.
- Fluid `clamp()` padding on `.card` (20 → 32px) and `.panel--sage`
  (24 → 56px). These are the defaults for those components; use the
  classes, don't copy the values.
- `margin: -1px` on the wave dividers, to close a hairline gap.
- `scroll-padding-top` on `html`, which matches the sticky header's
  height.

## Checklist for a new page or component

- [ ] Every margin, padding and gap is a token (or an allowed
      exception).
- [ ] Space inside each group is smaller than the space around it.
- [ ] More space above each heading than below it.
- [ ] Body text is in `.prose`, left-aligned, 45–75 characters wide.
- [ ] Cards sit in a grid with `gap: var(--space-m)`.
- [ ] Captions are `--space-2xs` from their images.
- [ ] Checked at 375px, 768px, 1024px and 1440px wide, and at 200%
      and 400% zoom.
