/**
 * Builds the Starlight sidebar from TRACKS and MODULES (src/lib/site.ts).
 *
 * - Each track is a collapsible group. Module groups get their real labels
 *   (Starlight's autogenerate would show raw folder names like "api-essentials").
 * - A track's overview page (<track>/index.mdx) appears first as "Overview".
 * - Tracks and modules with no pages yet are left out, so readers never open an
 *   empty group. Every planned lesson has at least a stub page, so in practice every
 *   track and module appears.
 */
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { MODULES, TRACKS } from './site.ts';

const DOCS_DIR = join(process.cwd(), 'src', 'content', 'docs');

/** True if the folder contains at least one .md/.mdx page, at any depth. */
function hasPages(dir: string): boolean {
  if (!existsSync(dir)) return false;
  return readdirSync(dir).some((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return hasPages(path);
    return /\.mdx?$/.test(name) && !name.startsWith('_');
  });
}

const hasOverview = (dir: string) =>
  existsSync(join(dir, 'index.mdx')) || existsSync(join(dir, 'index.md'));

type SidebarItem =
  | { label: string; link: string }
  | { autogenerate: { directory: string } }
  | { label: string; collapsed: boolean; items: SidebarItem[] };

export function buildSidebar(): SidebarItem[] {
  const groups: SidebarItem[] = [];

  for (const track of TRACKS) {
    const trackDir = join(DOCS_DIR, track.slug);
    if (!hasPages(trackDir)) continue;

    const label = track.number === 0 ? track.label : `${track.number}. ${track.label}`;
    const modules = MODULES[track.slug];
    let items: SidebarItem[];

    if (modules) {
      items = [];
      if (hasOverview(trackDir)) items.push({ label: 'Overview', link: `/${track.slug}/` });
      for (const mod of modules) {
        if (!hasPages(join(trackDir, mod.slug))) continue;
        items.push({
          label: mod.label,
          collapsed: true,
          items: [{ autogenerate: { directory: `${track.slug}/${mod.slug}` } }],
        });
      }
    } else {
      items = [{ autogenerate: { directory: track.slug } }];
    }

    groups.push({ label, collapsed: track.slug !== 'start-here', items });
  }

  if (hasPages(join(DOCS_DIR, 'reference'))) {
    groups.push({
      label: 'Reference',
      collapsed: true,
      items: [{ autogenerate: { directory: 'reference' } }],
    });
  }

  return groups;
}
