/**
 * Checks the curriculum definition (src/lib/site.ts) and the sidebar built from it
 * against the real content folder.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { buildSidebar } from '~/lib/sidebar';
import { MODULES, NAV_LINKS, TRACKS } from '~/lib/site';

const DOCS = join(process.cwd(), 'src', 'content', 'docs');

describe('TRACKS and MODULES', () => {
  it('numbers the 14 tracks 0–13 in order, with unique slugs', () => {
    expect(TRACKS.map((t) => t.number)).toEqual([...Array(14).keys()]);
    expect(new Set(TRACKS.map((t) => t.slug)).size).toBe(TRACKS.length);
  });

  it('plans 131 lessons in total (PLAN.md §5)', () => {
    const total = TRACKS.reduce((sum, track) => {
      const modules = MODULES[track.slug];
      if (modules) return sum + modules.reduce((s, m) => s + m.planned, 0);
      return sum + ('planned' in track ? track.planned : 0);
    }, 0);
    expect(total).toBe(131);
  });

  it('gives each track either modules or a planned count, not both', () => {
    for (const track of TRACKS) {
      expect(Boolean(MODULES[track.slug]) !== 'planned' in track, track.slug).toBe(true);
    }
  });

  it('has a folder for every track and module', () => {
    for (const track of TRACKS) {
      expect(existsSync(join(DOCS, track.slug)), track.slug).toBe(true);
      for (const mod of MODULES[track.slug] ?? []) {
        expect(existsSync(join(DOCS, track.slug, mod.slug)), `${track.slug}/${mod.slug}`).toBe(
          true,
        );
      }
    }
  });

  it('links the header to pages that exist', () => {
    for (const link of NAV_LINKS) {
      if (link.href === '/roadmap/') continue; // a plain Astro page, src/pages/roadmap.astro
      expect(existsSync(join(DOCS, link.href, 'index.mdx')), link.href).toBe(true);
    }
  });
});

describe('buildSidebar', () => {
  const sidebar = buildSidebar();

  it('lists every track in order, then Reference', () => {
    const labels = sidebar.map((group) => ('label' in group ? group.label : ''));
    expect(labels).toEqual([
      'Start here',
      ...TRACKS.slice(1).map((t) => `${t.number}. ${t.label}`),
      'Reference',
    ]);
  });

  it('opens only Start here by default', () => {
    const open = sidebar.filter((group) => 'collapsed' in group && !group.collapsed);
    expect(open.map((group) => ('label' in group ? group.label : ''))).toEqual(['Start here']);
  });

  it('puts the overview first in tracks with modules, then the modules by label', () => {
    const api = sidebar.find((g) => 'label' in g && g.label === '3. Building with the Claude API');
    expect(
      api && 'items' in api ? api.items.map((i) => ('label' in i ? i.label : '')) : [],
    ).toEqual(['Overview', 'API essentials', 'Tool use', 'Optimizing']);
  });
});
