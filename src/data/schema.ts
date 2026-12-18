// Shared helpers for reading the content files in /content.
//
// Vanessa edits those JSON files through TinaCMS (tina/config.ts). Each
// data module here checks its file against a schema, so a missing heading
// or a broken link stops the build with a clear message instead of
// shipping a broken page.
import { z } from 'astro/zod';

export { z };

/** Required, non-empty text */
export const text = z.string().trim().min(1);

/** A link the site can use: a web address, a page on this site, or a phone/text link */
export const href = z
  .string()
  .trim()
  .regex(/^(https:\/\/|\/|tel:|sms:|mailto:)/, 'must start with https://, /, tel:, sms: or mailto:');

export const link = z.object({ label: text, href });

/** Cleared editor fields are saved as "" or null: both mean "not set". */
const blankToUndefined = (v: unknown) => (v == null || (typeof v === 'string' && v.trim() === '') ? undefined : v);

/** Optional text. A cleared field means "not set", not an error. */
export const optionalText = z.preprocess(blankToUndefined, z.string().trim().optional());

/**
 * An optional link. The editor saves a cleared link field as an empty
 * string (or null), which means "no link", not a broken one.
 */
export const optionalHref = z.preprocess(blankToUndefined, href.optional());

/**
 * A list in the editor. It may be emptied (that's Vanessa's call, and the
 * page just shows nothing there), so an empty or missing list never fails
 * the build. Items inside it are still checked.
 */
export const list = <T extends z.ZodType>(item: T) =>
  z
    .array(item)
    .nullish()
    .transform((items) => items ?? []);

/** Bullet points. Blank ones (an added but unfilled point) are dropped. */
export const bulletList = () =>
  z
    .array(z.string().nullish())
    .nullish()
    .transform((items) => (items ?? []).map((i) => (i ?? '').trim()).filter(Boolean));

/**
 * A photo uploaded through TinaCMS: a path under src/assets, e.g.
 * /uploads/photo.jpg. TinaCloud saves that relative path; if a full
 * assets.tina.io address ever ends up in a file, it's reduced to the path.
 */
export const photo = z.preprocess(
  (v) => (typeof v === 'string' ? v.trim().replace(/^https:\/\/assets\.tina\.io\/[^/]+/, '') : v),
  z.string().regex(/^\/uploads\/[^/].*\.(jpe?g|png|webp|avif)$/i, 'must be a JPG, PNG, WebP or AVIF in /uploads'),
);

/**
 * Paragraph fields are one text box in the editor, with a blank line
 * between paragraphs. This splits them back into paragraphs.
 */
export const paragraphs = (value: string): string[] =>
  value
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

/** Check a content file against its schema, naming the file if it fails. */
export const load = <T extends z.ZodType>(file: string, schema: T, data: unknown): z.infer<T> => {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`Content file content/${file} is invalid:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
};
