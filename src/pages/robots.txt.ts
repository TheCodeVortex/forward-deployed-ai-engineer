/** /robots.txt: allow everything and point crawlers at the sitemap. */
import type { APIContext } from 'astro';

import { SITE } from '~/lib/site';

export function GET(context: APIContext) {
  const sitemap = new URL('/sitemap-index.xml', context.site ?? SITE.url).href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
