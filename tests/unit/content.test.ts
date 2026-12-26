/**
 * Content checks the build doesn't make: every written lesson has a quiz, every quiz
 * belongs to a page, and no page is left as a stub or draft.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(process.cwd(), 'src', 'content');

function files(dir: string, ext: RegExp): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && ext.test(d.name))
    .map((d) => join(d.parentPath, d.name));
}

const toId = (base: string, file: string) =>
  relative(base, file)
    .split(sep)
    .join('/')
    .replace(/(\/index)?\.(mdx?|ya?ml)$/, '');

/** Reads one top-level `key: value` line from a page's frontmatter. */
function field(source: string, key: string): string | undefined {
  const front = source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  return front.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1]?.trim();
}

const docsDir = join(ROOT, 'docs');
const pages = files(docsDir, /\.mdx?$/).map((file) => {
  const source = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  return {
    id: toId(docsDir, file),
    type: field(source, 'type') ?? 'lesson',
    status: field(source, 'status') ?? 'stub',
    usesQuiz: /<Quiz\b/.test(source),
  };
});
const quizIds = new Set(
  files(join(ROOT, 'quizzes'), /\.ya?ml$/).map((f) => toId(join(ROOT, 'quizzes'), f)),
);
const learnable = pages.filter((p) => ['lesson', 'case-study', 'capstone'].includes(p.type));

describe('content', () => {
  it('has all 131 learnable pages, and none is a stub or draft', () => {
    expect(learnable).toHaveLength(131);
    expect(learnable.filter((p) => p.status !== 'complete').map((p) => p.id)).toEqual([]);
  });

  it('has a quiz for every learnable page, and shows it', () => {
    for (const page of learnable) {
      expect(quizIds.has(page.id), `quiz file for ${page.id}`).toBe(true);
      expect(page.usesQuiz, `<Quiz /> on ${page.id}`).toBe(true);
    }
  });

  it('has no quiz without a page that shows it', () => {
    const shown = new Set(pages.filter((p) => p.usesQuiz).map((p) => p.id));
    expect([...quizIds].filter((id) => !shown.has(id))).toEqual([]);
  });
});
