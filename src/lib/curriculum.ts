/**
 * The curriculum tree (track → module → lesson), built from the docs collection plus
 * TRACKS and MODULES in site.ts. Used for breadcrumbs, prerequisites, progress, the
 * roadmap, and the landing page.
 */
import { getCollection, type CollectionEntry } from 'astro:content';

import { MODULES, NAV_LINKS, TRACKS, type TrackGroup, type TrackSlug } from './site';

export type DocEntry = CollectionEntry<'docs'>;

export interface LessonRef {
  id: string;
  title: string;
  href: string;
  type: DocEntry['data']['type'];
  status: DocEntry['data']['status'];
}

interface Progressable {
  /** Learnable pages that exist (stubs included), in order. */
  lessons: LessonRef[];
  /** Lessons planned for this part of the curriculum, or the page count if higher. */
  total: number;
  /** Lessons that are written (not stubs), so a reader can finish them. */
  available: number;
  /** Overview page if there is one, else the first lesson, else nothing yet. */
  entryHref?: string;
}

export interface ModuleNode extends Progressable {
  slug: string;
  label: string;
  /** Set when the module has an overview page (<track>/<module>/index.mdx). */
  href?: string;
}

export interface TrackNode extends Progressable {
  slug: TrackSlug;
  label: string;
  short: string;
  number: number;
  group: TrackGroup;
  summary: string;
  href?: string;
  /** Lessons that sit directly in the track (tracks without modules). */
  direct: LessonRef[];
  modules: ModuleNode[];
}

/** Page types a reader works through and can mark complete. */
export const LEARNABLE_TYPES = new Set<DocEntry['data']['type']>([
  'lesson',
  'case-study',
  'capstone',
]);

export const hrefFor = (id: string) => `/${id}/`;

/** "Building with the Claude API" → "3. Building with the Claude API" (Track 0 has no number). */
export const trackTitle = (track: { number: number; label: string }) =>
  track.number === 0 ? track.label : `${track.number}. ${track.label}`;

const toRef = (entry: DocEntry): LessonRef => ({
  id: entry.id,
  title: entry.data.title,
  href: hrefFor(entry.id),
  type: entry.data.type,
  status: entry.data.status,
});

const byOrder = (a: DocEntry, b: DocEntry) =>
  (a.data.sidebar.order ?? Number.MAX_SAFE_INTEGER) -
    (b.data.sidebar.order ?? Number.MAX_SAFE_INTEGER) || a.data.title.localeCompare(b.data.title);

const isLearnable = (e: DocEntry) => LEARNABLE_TYPES.has(e.data.type);
const countAvailable = (lessons: LessonRef[]) => lessons.filter((l) => l.status !== 'stub').length;

interface Curriculum {
  tracks: TrackNode[];
  entries: Map<string, DocEntry>;
  /** Every learnable page, in curriculum order. */
  order: LessonRef[];
}

let cached: Promise<Curriculum> | undefined;

async function build(): Promise<Curriculum> {
  const all = await getCollection('docs');
  const entries = new Map(all.map((e) => [e.id, e]));

  const tracks: TrackNode[] = TRACKS.map((track) => {
    const inTrack = all.filter((e) => e.id.startsWith(`${track.slug}/`)).sort(byOrder);
    const modules = (MODULES[track.slug] ?? []).map((mod): ModuleNode => {
      const prefix = `${track.slug}/${mod.slug}`;
      const lessons = inTrack
        .filter((e) => e.id.startsWith(`${prefix}/`) && isLearnable(e))
        .map(toRef);
      const node: ModuleNode = {
        slug: mod.slug,
        label: mod.label,
        lessons,
        total: Math.max(mod.planned, lessons.length),
        available: countAvailable(lessons),
      };
      if (entries.has(prefix)) node.href = hrefFor(prefix);
      const entryHref = node.href ?? lessons[0]?.href;
      if (entryHref) node.entryHref = entryHref;
      return node;
    });
    const direct = MODULES[track.slug] ? [] : inTrack.filter(isLearnable).map(toRef);
    const lessons = modules.length > 0 ? modules.flatMap((m) => m.lessons) : direct;
    const planned =
      'planned' in track ? track.planned : modules.reduce((sum, m) => sum + m.total, 0);
    const node: TrackNode = {
      slug: track.slug,
      label: track.label,
      short: track.short,
      number: track.number,
      group: track.group,
      summary: track.summary,
      direct,
      modules,
      lessons,
      total: Math.max(planned, lessons.length),
      available: countAvailable(lessons),
    };
    if (entries.has(track.slug)) node.href = hrefFor(track.slug);
    const entryHref = node.href ?? modules.find((m) => m.entryHref)?.entryHref ?? direct[0]?.href;
    if (entryHref) node.entryHref = entryHref;
    return node;
  });

  return { tracks, entries, order: tracks.flatMap((t) => t.lessons) };
}

export function getCurriculum() {
  cached ??= build();
  return cached;
}

/**
 * Where "Start here" goes: the Track 0 overview, else its first lesson, else the first
 * written lesson anywhere. The fallbacks keep the call to action from ever leading to
 * a 404 if Track 0's pages move or are renamed.
 */
export async function getStartHref(): Promise<string> {
  const { tracks, order } = await getCurriculum();
  return tracks[0]?.entryHref ?? order.find((l) => l.status !== 'stub')?.href ?? '/roadmap/';
}

/** NAV_LINKS with "Start here" resolved by getStartHref. */
export async function getNavLinks() {
  const start = await getStartHref();
  return NAV_LINKS.map((link) =>
    link.href === '/start-here/' ? { ...link, href: start } : { ...link },
  );
}

/** Where a page sits in the curriculum, for breadcrumbs. */
export async function locate(id: string): Promise<{ track?: TrackNode; module?: ModuleNode }> {
  const { tracks } = await getCurriculum();
  const parts = id.split('/');
  const result: { track?: TrackNode; module?: ModuleNode } = {};
  const track = tracks.find((t) => t.slug === parts[0]);
  if (!track || parts.length < 2) return result; // the track overview has no crumbs
  result.track = track;
  // Lessons inside a module (track/module/lesson) also get the module crumb.
  const mod = parts.length >= 3 ? track.modules.find((m) => m.slug === parts[1]) : undefined;
  if (mod) result.module = mod;
  return result;
}

/**
 * Enforces per-type frontmatter rules that Zod can't express inside Starlight's schema.
 * Throws (failing the build) with a message that names the page and the fix.
 */
export async function assertPageFrontmatter(entry: DocEntry): Promise<void> {
  const { entries } = await getCurriculum();
  const { data } = entry;
  const problems: string[] = [];

  for (const prereq of data.prerequisites) {
    if (!entries.has(prereq)) problems.push(`prerequisite "${prereq}" is not a page ID`);
  }
  if (LEARNABLE_TYPES.has(data.type) && data.status !== 'stub') {
    if (!data.level) problems.push('`level` is required');
    if (!data.estimatedTime) problems.push('`estimatedTime` is required');
    if (data.type === 'lesson' && !data.objectives) problems.push('`objectives` is required');
  }
  if (data.sources.length > 0 && !data.lastVerified) {
    problems.push('`lastVerified` is required when `sources` is set');
  }

  if (problems.length > 0) {
    throw new Error(`Invalid frontmatter in "${entry.id}": ${problems.join('; ')}.`);
  }
}
