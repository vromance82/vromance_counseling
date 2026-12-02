// The sitemap search engines read (linked from robots.txt). Built from the
// same page map as the menu and footer, so a new page is listed as soon as
// it is linked. Pages kept out of search (style guide, 404) aren't linked.
import type { APIRoute } from 'astro';
import { PAGE_PATHS } from '../consts';

export const GET: APIRoute = ({ site }) => {
  const urls = PAGE_PATHS.map((path) => `  <url><loc>${new URL(path, site)}</loc></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
