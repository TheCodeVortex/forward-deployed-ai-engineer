/**
 * Starlight route middleware.
 *
 * - Lessons and reference pages are separate sequences: the last lesson shouldn't
 *   offer "Next: Glossary", and reference pages shouldn't page back into a lesson.
 * - SEO tags Starlight doesn't add itself: the page's OpenGraph image, its
 *   modified date, and `noindex` on the 404 page.
 */
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
// The same file @fontsource-variable/geist's CSS loads, so the preload is reused.
import geistLatin from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url';

import { getOgPages, OG_SIZE, ogImagePath, ogKey } from './lib/og';

const isReference = (path: string) => /^\/reference(\/|$)/.test(path);

export const onRequest = defineRouteMiddleware(async (context) => {
  const route = context.locals.starlightRoute;
  const { pagination, head, entry } = route;
  const here = isReference(context.url.pathname);
  if (
    pagination.prev &&
    isReference(new URL(pagination.prev.href, context.url).pathname) !== here
  ) {
    pagination.prev = undefined;
  }
  if (
    pagination.next &&
    isReference(new URL(pagination.next.href, context.url).pathname) !== here
  ) {
    pagination.next = undefined;
  }

  // Preload the body font (29 kB): without it, text first renders in the fallback font
  // and rewraps when Geist arrives, shifting everything below (CLS 0.15 on long intros).
  route.head.push({
    tag: 'link',
    attrs: { rel: 'preload', href: geistLatin, as: 'font', type: 'font/woff2', crossorigin: '' },
  });

  if (entry.id === '404') {
    // Not a real URL: keep it out of the index, and drop the canonical link to "/404/".
    route.head = head.filter((tag) => !(tag.tag === 'link' && tag.attrs?.['rel'] === 'canonical'));
    route.head.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex' } });
    return;
  }

  const key = ogKey(context.url.pathname);
  const page = (await getOgPages())[key];
  if (page && context.site) {
    const image = new URL(ogImagePath(key), context.site).href;
    const alt = `${page.title}, FDE Path`;
    head.push(
      { tag: 'meta', attrs: { property: 'og:image', content: image } },
      { tag: 'meta', attrs: { property: 'og:image:width', content: String(OG_SIZE.width) } },
      { tag: 'meta', attrs: { property: 'og:image:height', content: String(OG_SIZE.height) } },
      { tag: 'meta', attrs: { property: 'og:image:alt', content: alt } },
      { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
      { tag: 'meta', attrs: { name: 'twitter:image:alt', content: alt } },
    );
  }

  const updated = entry.data.lastUpdated;
  if (updated instanceof Date) {
    head.push({
      tag: 'meta',
      attrs: { property: 'article:modified_time', content: updated.toISOString() },
    });
  }
});
