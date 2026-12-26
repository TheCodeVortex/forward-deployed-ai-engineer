import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

import { glossaryTerm, pageFields, quiz } from './lib/schemas';

/** The schemas themselves are in src/lib/schemas.ts (PLAN.md §4). */
export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({ extend: pageFields }),
  }),
  /** One glossary file; each term's `id` is its URL anchor on /reference/glossary/. */
  glossary: defineCollection({
    loader: file('src/content/glossary/terms.yaml'),
    schema: glossaryTerm,
  }),
  /** One YAML file per lesson, at the lesson's path: quizzes/<lesson-id>.yaml */
  quizzes: defineCollection({
    loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/quizzes' }),
    schema: quiz,
  }),
};
