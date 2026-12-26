/**
 * /rss.xml: the most recently updated lessons, case studies, and capstones. Dates come
 * from each page's `lastUpdated` frontmatter (there's no git history yet). Pages updated
 * on the same day are listed later-in-the-curriculum first, which matches the order the
 * tracks were written in.
 */
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';

import { getCurriculum, hrefFor, LEARNABLE_TYPES } from '~/lib/curriculum';
import { SITE, TRACKS } from '~/lib/site';

const FEED_LIMIT = 50;

export async function GET(context: APIContext) {
  const { order, entries } = await getCurriculum();
  const position = new Map(order.map((lesson, i) => [lesson.id, i]));
  const trackLabel = new Map<string, string>(TRACKS.map((t) => [t.slug, t.label]));

  const pages = [...entries.values()]
    .filter(
      (e) =>
        LEARNABLE_TYPES.has(e.data.type) &&
        e.data.status === 'complete' &&
        e.data.lastUpdated instanceof Date,
    )
    .map((entry) => ({ entry, date: entry.data.lastUpdated as Date }))
    .sort(
      (a, b) =>
        b.date.getTime() - a.date.getTime() ||
        (position.get(b.entry.id) ?? -1) - (position.get(a.entry.id) ?? -1),
    )
    .slice(0, FEED_LIMIT);

  const site = context.site ?? new URL(SITE.url);
  return rss({
    title: SITE.name,
    description: SITE.description,
    site,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: [
      '<language>en</language>',
      `<atom:link href="${new URL('/rss.xml', site).href}" rel="self" type="application/rss+xml"/>`,
    ].join(''),
    items: pages.map(({ entry, date }) => ({
      title: entry.data.title,
      link: hrefFor(entry.id),
      description: entry.data.description ?? '',
      pubDate: date,
      categories: [trackLabel.get(entry.id.split('/')[0] ?? '') ?? SITE.name],
    })),
  });
}
