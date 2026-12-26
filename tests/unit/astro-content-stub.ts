/**
 * Stand-in for `astro:content` in unit tests (aliased in vitest.config.ts).
 * Tests call setDocs() with fixture entries, then import the module under test.
 */
import type { DocEntry } from '~/lib/curriculum';

type Data = DocEntry['data'];

/** Kept on globalThis so fixtures survive vi.resetModules(), which re-imports this file. */
const state = globalThis as typeof globalThis & { __fixtureDocs?: DocEntry[] };

/** Builds a docs entry with the defaults Zod would apply. */
export function doc(id: string, data: Partial<Data> & { title: string }): DocEntry {
  return {
    id,
    collection: 'docs',
    data: {
      type: 'lesson',
      status: 'complete',
      prerequisites: [],
      tags: [],
      sources: [],
      sidebar: { hidden: false, attrs: {} },
      ...data,
    } as Data,
  } as DocEntry;
}

export function setDocs(entries: DocEntry[]): void {
  state.__fixtureDocs = entries;
}

export async function getCollection(
  name: string,
  filter?: (entry: DocEntry) => boolean,
): Promise<DocEntry[]> {
  if (name !== 'docs') throw new Error(`No fixtures for collection "${name}"`);
  const docs = state.__fixtureDocs ?? [];
  return filter ? docs.filter(filter) : [...docs];
}
