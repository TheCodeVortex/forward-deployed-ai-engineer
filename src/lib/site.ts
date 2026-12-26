/**
 * Site-wide constants shared by the Astro config, overrides, and pages.
 * The production URL is a placeholder (see PLAN.md §1, question 2).
 */
export const SITE = {
  name: 'FDE Path',
  tagline: 'Become a Forward Deployed AI Engineer.',
  description:
    'A hands-on wiki for becoming a Forward Deployed AI Engineer: build, ship, and run production AI systems with customers.',
  url: 'https://fde-path.example.com',
} as const;

/** The roadmap page's title and description, shared with its OpenGraph image. */
export const ROADMAP_META = {
  title: 'Roadmap',
  description:
    'The full FDE Path curriculum in order: 14 tracks from engineering foundations to customer-facing craft, with your progress.',
} as const;

/**
 * The site's author, shown on /about/ and credited in the footer. Links open in the same
 * tab; `icon` names a Starlight built-in icon.
 */
export const AUTHOR = {
  name: 'Ghassen Khabacha',
  initials: 'GK',
  role: 'Senior full-stack engineer building AI products with Node.js, React, and Next.js.',
  links: [
    {
      label: 'LinkedIn',
      note: 'Connect or send a message',
      href: 'https://www.linkedin.com/in/khabacha/',
      icon: 'linkedin',
    },
    {
      label: 'GitHub',
      note: 'Code and projects',
      href: 'https://github.com/TheCodeVortex',
      icon: 'github',
    },
  ],
} as const;

/** The about page's title and description, shared with its OpenGraph image. */
export const ABOUT_META = {
  title: AUTHOR.name,
  description: `Who writes ${SITE.name}, why it exists, and how to get in touch.`,
} as const;

/**
 * Primary header navigation. `match` is the path prefix that marks a link as current.
 * "Start here" is resolved by getNavLinks in curriculum.ts: Track 0's overview, with
 * fallbacks so it never points at a missing page.
 */
export const NAV_LINKS = [
  { label: 'Start here', href: '/start-here/', match: '/start-here/' },
  { label: 'Roadmap', href: '/roadmap/', match: '/roadmap/' },
  { label: 'Reference', href: '/reference/', match: '/reference/' },
] as const;

/** Roadmap filter groups, in display order. Start here belongs to none: it shows under "All". */
export const TRACK_GROUPS = [
  { slug: 'engineering', label: 'Engineering' },
  { slug: 'ai', label: 'AI' },
  { slug: 'customer', label: 'Customer' },
  { slug: 'career', label: 'Career' },
] as const;

export type TrackGroup = (typeof TRACK_GROUPS)[number]['slug'] | 'start';

/**
 * Curriculum tracks, in learning order. The sidebar, roadmap, and landing page are
 * generated from this list, so it's the single source of truth for track order and labels.
 * `planned` is the lesson count from PLAN.md §5 for tracks without modules; tracks with
 * modules add up their modules' counts. If a track or module gets more pages than
 * planned, the real page count takes over.
 */
export const TRACKS = [
  {
    slug: 'start-here',
    label: 'Start here',
    short: 'Start here',
    number: 0,
    group: 'start',
    planned: 6,
    summary: 'What an FDE does, how the role differs from its neighbors, and how to use this wiki.',
  },
  {
    slug: 'foundations',
    label: 'Engineering foundations',
    short: 'Foundations',
    number: 1,
    group: 'engineering',
    summary: 'Production Python and TypeScript, APIs and webhooks, auth, SQL, Docker, and Git.',
  },
  {
    slug: 'llm-fundamentals',
    label: 'LLM fundamentals',
    short: 'LLMs',
    number: 2,
    group: 'ai',
    summary: 'Tokens, context windows, sampling, and choosing a model for cost and latency.',
  },
  {
    slug: 'claude-api',
    label: 'Building with the Claude API',
    short: 'Claude API',
    number: 3,
    group: 'ai',
    summary: 'Messages, streaming, tool use, structured outputs, caching, and batching.',
  },
  {
    slug: 'prompt-engineering',
    label: 'Prompt and context engineering',
    short: 'Prompting',
    number: 4,
    group: 'ai',
    summary: 'Prompting patterns, few-shot examples, long context, and prompt versioning.',
  },
  {
    slug: 'rag',
    label: 'Retrieval and RAG',
    short: 'RAG',
    number: 5,
    group: 'ai',
    summary: 'Chunking, embeddings, pgvector, hybrid search, reranking, and evaluating retrieval.',
  },
  {
    slug: 'agents',
    label: 'Agents',
    short: 'Agents',
    number: 6,
    group: 'ai',
    summary: 'Agent loops, tool design, MCP servers and clients, and the Claude Agent SDK.',
  },
  {
    slug: 'evals',
    label: 'Evals and quality',
    short: 'Evals',
    number: 7,
    group: 'ai',
    summary: 'Eval sets, LLM-as-judge, regression tests in CI, and red-teaming.',
  },
  {
    slug: 'production',
    label: 'Production and LLMOps',
    short: 'Production',
    number: 8,
    group: 'engineering',
    summary: 'Deployment, tracing, cost monitoring, fallbacks, and CI/CD for AI apps.',
  },
  {
    slug: 'security',
    label: 'Security, privacy, and compliance',
    short: 'Security',
    number: 9,
    group: 'engineering',
    summary: 'Prompt injection, PII, access control, and enterprise requirements.',
  },
  {
    slug: 'customer-craft',
    label: 'Customer-facing craft',
    short: 'Customer craft',
    number: 10,
    group: 'customer',
    summary: 'Discovery calls, scoping, proposals, demos, and stakeholder management.',
  },
  {
    slug: 'case-studies',
    label: 'Case studies',
    short: 'Case studies',
    number: 11,
    group: 'customer',
    planned: 4,
    summary:
      'End-to-end builds: ticket triage, a knowledge assistant, extraction, a sales copilot.',
  },
  {
    slug: 'capstones',
    label: 'Capstone projects',
    short: 'Capstones',
    number: 12,
    group: 'career',
    planned: 5,
    summary: 'Portfolio projects with specs, milestones, rubrics, and stretch goals.',
  },
  {
    slug: 'career',
    label: 'Career',
    short: 'Career',
    number: 13,
    group: 'career',
    planned: 7,
    summary: 'Portfolio, resume, and interview prep, with a question bank.',
  },
] as const satisfies readonly {
  slug: string;
  label: string;
  short: string;
  number: number;
  group: TrackGroup;
  planned?: number;
  summary: string;
}[];

export type TrackSlug = (typeof TRACKS)[number]['slug'];

export interface ModuleSpec {
  slug: string;
  label: string;
  /** Lesson count from PLAN.md §5. */
  planned: number;
}

/**
 * Modules per track (PLAN.md §5), in order. Tracks without modules (Start here,
 * Case studies, Capstones, Career) hold their lessons directly.
 * Module folders live at src/content/docs/<track>/<module>/.
 */
export const MODULES: Partial<Record<TrackSlug, readonly ModuleSpec[]>> = {
  foundations: [
    { slug: 'production-python', label: 'Production Python', planned: 5 },
    { slug: 'production-typescript', label: 'Production TypeScript', planned: 4 },
    { slug: 'apis-and-integration', label: 'APIs and integration', planned: 5 },
    { slug: 'data-and-infrastructure', label: 'Data and infrastructure', planned: 5 },
  ],
  'llm-fundamentals': [
    { slug: 'how-llms-work', label: 'How LLMs work', planned: 5 },
    { slug: 'choosing-models', label: 'Choosing models', planned: 4 },
  ],
  'claude-api': [
    { slug: 'api-essentials', label: 'API essentials', planned: 5 },
    { slug: 'tool-use', label: 'Tool use', planned: 5 },
    { slug: 'optimizing', label: 'Optimizing', planned: 5 },
  ],
  'prompt-engineering': [
    { slug: 'prompting-patterns', label: 'Prompting patterns', planned: 5 },
    { slug: 'context-engineering', label: 'Context engineering', planned: 4 },
  ],
  rag: [
    { slug: 'retrieval-basics', label: 'Retrieval basics', planned: 4 },
    { slug: 'better-retrieval', label: 'Better retrieval', planned: 4 },
    { slug: 'evaluating-rag', label: 'Evaluating RAG', planned: 3 },
  ],
  agents: [
    { slug: 'agent-fundamentals', label: 'Agent fundamentals', planned: 4 },
    { slug: 'model-context-protocol', label: 'Model Context Protocol', planned: 4 },
    { slug: 'claude-agent-sdk', label: 'Claude Agent SDK', planned: 4 },
  ],
  evals: [
    { slug: 'eval-foundations', label: 'Eval foundations', planned: 4 },
    { slug: 'eval-operations', label: 'Eval operations', planned: 4 },
  ],
  production: [
    { slug: 'shipping', label: 'Shipping', planned: 4 },
    { slug: 'operating', label: 'Operating', planned: 4 },
  ],
  security: [
    { slug: 'threats', label: 'Threats', planned: 3 },
    { slug: 'data-and-compliance', label: 'Data and compliance', planned: 4 },
  ],
  'customer-craft': [
    { slug: 'discovery-and-scoping', label: 'Discovery and scoping', planned: 4 },
    { slug: 'proposing-and-building', label: 'Proposing and building', planned: 3 },
    { slug: 'working-with-stakeholders', label: 'Working with stakeholders', planned: 4 },
  ],
};
