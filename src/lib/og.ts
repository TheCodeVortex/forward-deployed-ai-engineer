/**
 * OpenGraph images: one 1200×630 PNG per page, rendered at build time by
 * src/pages/og/[...key].ts. The route middleware (src/route-data.ts) points each
 * page's og:image at its PNG, so both sides use ogKey() and getOgPages().
 */
import { getCollection } from 'astro:content';

import { ABOUT_META, ROADMAP_META, SITE } from './site';

export interface OgPage {
  title: string;
  description: string;
}

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** URL path → image key: "/claude-api/streaming/" → "claude-api/streaming", "/" → "index". */
export const ogKey = (pathname: string) => pathname.replace(/^\/+|\/+$/g, '') || 'index';

/** Where a key's image is served. */
export const ogImagePath = (key: string) => `/og/${key}.png`;

/** Shortens text to at most `max` characters at a word boundary, ending in "…". */
export function clamp(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.–—-]+$/, '')}…`;
}

let cached: Promise<Record<string, OgPage>> | undefined;

async function load(): Promise<Record<string, OgPage>> {
  const docs = await getCollection('docs', (entry) => entry.id !== '404');
  const pages: Record<string, OgPage> = {
    // Plain Astro pages that aren't in the docs collection.
    index: { title: SITE.tagline.replace(/\.$/, ''), description: SITE.description },
    roadmap: { title: ROADMAP_META.title, description: ROADMAP_META.description },
    about: { title: ABOUT_META.title, description: ABOUT_META.description },
  };
  for (const entry of docs) {
    pages[ogKey(entry.id)] = { title: entry.data.title, description: entry.data.description ?? '' };
  }
  return pages;
}

/** Every page that has an OpenGraph image, by key. */
export function getOgPages() {
  cached ??= load();
  return cached;
}
