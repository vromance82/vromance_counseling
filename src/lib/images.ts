// Photos uploaded through TinaCMS live in src/assets/uploads, so Astro
// still resizes and compresses them (AVIF/WebP) like the rest of the site.
// Content files store the path the editor gives them, e.g.
// "/uploads/vanessa-headshot.jpg"; this turns it into an image <Picture>
// can optimise.
import type { ImageMetadata } from 'astro';

const uploads = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/uploads/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true },
);

export const uploadedImage = (path: string): ImageMetadata => {
  const image = uploads[`/src/assets${path}`];
  if (!image) {
    throw new Error(`Photo ${path} is not in src/assets/uploads. Upload it again in TinaCMS, or fix the path.`);
  }
  return image.default;
};
