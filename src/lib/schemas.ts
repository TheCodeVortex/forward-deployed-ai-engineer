/**
 * Zod schemas for the content collections (PLAN.md §4). They live here, not in
 * content.config.ts, so unit tests can import them without the Astro runtime.
 */
import { z } from 'astro/zod';

/**
 * Extra frontmatter for every page in the wiki.
 *
 * Fields that only lessons need (level, estimatedTime, objectives) are optional here
 * because Starlight's `extend` can't make them conditional. `assertPageFrontmatter`
 * in src/lib/curriculum.ts enforces them per `type` and fails the build otherwise.
 */
export const pageFields = z.object({
  type: z
    .enum(['track', 'module', 'lesson', 'case-study', 'capstone', 'reference'])
    .default('lesson'),
  level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  /** Minutes, including exercises. Reading time is computed separately. */
  estimatedTime: z.number().int().positive().optional(),
  /** Lesson IDs, e.g. "claude-api/api-essentials/messages-api". Checked at build time. */
  prerequisites: z.array(z.string()).default([]),
  objectives: z.array(z.string()).min(2).max(5).optional(),
  tags: z.array(z.string()).default([]),
  /** When fast-changing facts (models, pricing, SDK APIs) were last checked. */
  lastVerified: z.coerce.date().optional(),
  /** Official docs the page was checked against. */
  sources: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
  status: z.enum(['stub', 'draft', 'complete']).default('stub'),
});

/** One glossary term; its `id` is its URL anchor on /reference/glossary/. */
export const glossaryTerm = z.object({
  term: z.string(),
  /** Shown in the tooltip. Keep it to one or two sentences. */
  short: z.string().max(220),
  /** Longer explanation for the glossary page (Markdown not rendered; plain text). */
  long: z.string().optional(),
  related: z.array(z.string()).default([]),
});

/** One lesson's quiz: src/content/quizzes/<lesson-id>.yaml */
export const quiz = z.object({
  questions: z
    .array(
      z
        .object({
          prompt: z.string(),
          options: z.array(z.string()).min(2).max(6),
          /** Index of the correct option, starting at 0. */
          answer: z.number().int().nonnegative(),
          explanation: z.string(),
        })
        .refine((q) => q.answer < q.options.length, {
          message: '`answer` must be the index of one of the options',
        }),
    )
    .min(1),
});
