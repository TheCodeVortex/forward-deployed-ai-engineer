import { beforeEach, describe, expect, it, vi } from 'vitest';

import { doc, setDocs } from './astro-content-stub';

/** curriculum.ts caches its tree, so each test imports a fresh copy. */
async function load() {
  vi.resetModules();
  return import('~/lib/curriculum');
}

const fixtures = () => [
  doc('claude-api', { title: 'Building with the Claude API', type: 'track' }),
  doc('claude-api/api-essentials', { title: 'API essentials', type: 'module' }),
  doc('claude-api/api-essentials/streaming', {
    title: 'Streaming responses',
    status: 'stub',
    sidebar: { order: 2, hidden: false, attrs: {} },
  }),
  doc('claude-api/api-essentials/messages-api', {
    title: 'The Messages API',
    level: 'beginner',
    estimatedTime: 30,
    objectives: ['a', 'b'],
    sidebar: { order: 1, hidden: false, attrs: {} },
  }),
  doc('capstones/eval-harness', { title: 'Eval harness', type: 'capstone' }),
  doc('reference/glossary', { title: 'Glossary', type: 'reference' }),
];

describe('getCurriculum', () => {
  beforeEach(() => setDocs(fixtures()));

  it('orders lessons by sidebar.order and leaves overviews and reference out', async () => {
    const { getCurriculum } = await load();
    const { order } = await getCurriculum();
    expect(order.map((l) => l.id)).toEqual([
      'claude-api/api-essentials/messages-api',
      'claude-api/api-essentials/streaming',
      'capstones/eval-harness',
    ]);
  });

  it('counts planned, existing, and written lessons per module and track', async () => {
    const { getCurriculum } = await load();
    const { tracks } = await getCurriculum();
    const api = tracks.find((t) => t.slug === 'claude-api')!;
    const essentials = api.modules.find((m) => m.slug === 'api-essentials')!;

    expect(essentials).toMatchObject({
      total: 5,
      available: 1,
      href: '/claude-api/api-essentials/',
    });
    expect(essentials.lessons).toHaveLength(2);
    // Modules with no pages keep their planned count and get no link.
    const toolUse = api.modules.find((m) => m.slug === 'tool-use')!;
    expect(toolUse).toMatchObject({ total: 5, available: 0 });
    expect(toolUse.entryHref).toBeUndefined();
    // A track with modules adds up the modules' planned counts.
    expect(api).toMatchObject({ total: 15, available: 1, href: '/claude-api/' });
  });

  it('uses the planned count for tracks without modules', async () => {
    const { getCurriculum } = await load();
    const { tracks } = await getCurriculum();
    const capstones = tracks.find((t) => t.slug === 'capstones')!;
    expect(capstones).toMatchObject({ total: 5, available: 1 });
    expect(capstones.entryHref).toBe('/capstones/eval-harness/');
  });

  it('sends "Start here" to the first written lesson when Track 0 has no pages', async () => {
    const { getStartHref, getNavLinks } = await load();
    expect(await getStartHref()).toBe('/claude-api/api-essentials/messages-api/');
    const links = await getNavLinks();
    expect(links[0]).toMatchObject({
      label: 'Start here',
      href: '/claude-api/api-essentials/messages-api/',
    });
  });

  it('falls back to the roadmap when nothing is written yet', async () => {
    setDocs([doc('claude-api/api-essentials/streaming', { title: 'Streaming', status: 'stub' })]);
    const { getStartHref } = await load();
    expect(await getStartHref()).toBe('/roadmap/');
  });
});

describe('locate', () => {
  beforeEach(() => setDocs(fixtures()));

  it('finds the track and module of a lesson', async () => {
    const { locate } = await load();
    const where = await locate('claude-api/api-essentials/streaming');
    expect(where.track?.slug).toBe('claude-api');
    expect(where.module?.slug).toBe('api-essentials');
  });

  it('gives lessons in tracks without modules only a track crumb', async () => {
    const { locate } = await load();
    const where = await locate('capstones/eval-harness');
    expect(where.track?.slug).toBe('capstones');
    expect(where.module).toBeUndefined();
  });

  it('gives a track overview no crumbs', async () => {
    const { locate } = await load();
    expect(await locate('claude-api')).toEqual({});
  });
});

describe('assertPageFrontmatter', () => {
  beforeEach(() => setDocs(fixtures()));

  it('accepts a complete lesson', async () => {
    const { assertPageFrontmatter, getCurriculum } = await load();
    const { entries } = await getCurriculum();
    await expect(
      assertPageFrontmatter(entries.get('claude-api/api-essentials/messages-api')!),
    ).resolves.toBeUndefined();
  });

  it('names every missing field and the page', async () => {
    const { assertPageFrontmatter } = await load();
    const bad = doc('claude-api/api-essentials/broken', {
      title: 'Broken',
      prerequisites: ['claude-api/nope'],
      sources: [{ label: 'Docs', url: 'https://example.com' }],
    });
    await expect(assertPageFrontmatter(bad)).rejects.toThrow(
      'Invalid frontmatter in "claude-api/api-essentials/broken": prerequisite "claude-api/nope" is not a page ID; `level` is required; `estimatedTime` is required; `objectives` is required; `lastVerified` is required when `sources` is set.',
    );
  });

  it("doesn't require lesson fields on stubs", async () => {
    const { assertPageFrontmatter } = await load();
    const stub = doc('claude-api/api-essentials/later', { title: 'Later', status: 'stub' });
    await expect(assertPageFrontmatter(stub)).resolves.toBeUndefined();
  });
});

describe('helpers', () => {
  it('builds hrefs and track titles', async () => {
    const { hrefFor, trackTitle } = await load();
    expect(hrefFor('rag/retrieval-basics')).toBe('/rag/retrieval-basics/');
    expect(trackTitle({ number: 0, label: 'Start here' })).toBe('Start here');
    expect(trackTitle({ number: 3, label: 'Building with the Claude API' })).toBe(
      '3. Building with the Claude API',
    );
  });
});
