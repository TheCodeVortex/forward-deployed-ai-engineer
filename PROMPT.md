# Build "FDE Path": a wiki and tutorial site for becoming a Forward Deployed AI Engineer

## Goal
Build a production-quality wiki and learning platform that takes a developer from
solid software fundamentals to job-ready Forward Deployed AI Engineer (FDE). An FDE
works inside customer organizations to scope, build, and ship AI systems (LLM apps,
agents, RAG, integrations) in production, and is as strong with stakeholders as with code.

The site must feel like a premium developer product, on the level of the Stripe,
Linear, Vercel, and Tailwind docs. It is not a generic blog template.

## Tech stack
Before scaffolding, check and use the latest stable version of each of these.
Don't pin versions from memory.
- Framework: Astro with TypeScript in strict mode, static output (no SSR needed
  for v1)
- Docs engine: Starlight (Astro's official docs framework). Customize it with
  component overrides and a custom theme so it doesn't look like a stock Starlight
  site. Use plain Astro pages for the landing page and roadmap.
- Islands: React (via @astrojs/react) only for components that need interactivity
  (quiz, progress tracking, roadmap, code playground). Everything else ships as
  zero-JS Astro components.
- Styling: Tailwind CSS (latest major) via Starlight's Tailwind integration.
  Use shadcn/ui on Radix primitives inside React islands where it helps.
- Content: MDX in Astro content collections with Zod-validated frontmatter:
  title, description, level, estimatedTime, prerequisites, tags, lastUpdated,
  lastVerified
- Code blocks: Expressive Code (built into Starlight) with line highlighting,
  diffs, titles, copy button, and tabbed multi-language examples (Python / TypeScript)
- Diagrams: Mermaid, rendered at build time (e.g. rehype-mermaid) and theme-aware
- Interactive code: Sandpack (React island) for TS/JS snippets. Optionally Pyodide
  for small, safe Python snippets in the browser. Load both lazily (client:visible).
- Search: Pagefind (built into Starlight) behind a ⌘K command palette
- Motion: Astro View Transitions for page navigation, Motion (formerly Framer Motion)
  only inside islands. Use both sparingly and respect prefers-reduced-motion.
- Icons: Lucide. Fonts: Geist Sans and Geist Mono (or Inter / JetBrains Mono),
  self-hosted.
- SEO integrations: @astrojs/sitemap, @astrojs/rss, and build-time OpenGraph images
  (e.g. astro-og-canvas or Satori)
- Quality: ESLint, Prettier, `astro check`, Vitest, Playwright smoke tests, and a
  link checker (e.g. starlight-links-validator)
- Deployment: static build deployable to any static host (Vercel, Netlify,
  Cloudflare Pages). No backend.
- Progress tracking: localStorage only. No accounts in v1.
- Language: English only. Don't set up i18n or locale routing.

## UI/UX requirements
- Layout: a three-column docs layout (sidebar nav, content, "On this page" TOC)
  that collapses well on tablet and mobile
- Landing page: a clear value proposition, a visual roadmap of the learning path,
  a "start here" CTA, and skill tracks shown as cards
- Interactive roadmap: a visual skill tree or timeline of the curriculum. Each node
  links to its module and shows completion state.
- Theming: light and dark mode (system default plus a toggle), with no flash on load
- Lesson pages: breadcrumbs, level badge, reading time, prerequisites, learning
  objectives at the top, a "Key takeaways" box at the end, prev/next navigation,
  and a "mark as complete" toggle
- Callout components: Note, Tip, Warning, "In the field" (real customer scenarios),
  and "Interview angle"
- Components: Steps, Tabs, Accordion (FAQ), Cards, Quiz (multiple choice with
  explanations), Checklist, Glossary tooltips, and an Exercise/Solution reveal
- Accessibility: WCAG 2.2 AA. Full keyboard navigation, visible focus states,
  semantic landmarks, correct contrast in both themes, and alt text on all images.
- Performance: Lighthouse score of 95+ in every category, zero JS by default
  (islands only where needed), optimized fonts and images via astro:assets
- SEO: metadata per page, OpenGraph images generated per page, sitemap, RSS for new
  content
- Polish: good typography (max line width ~70ch, a clear type scale), subtle
  hover and transition states, a designed 404 page, and an "Edit this page" link

## Information architecture and curriculum
Organize the content into tracks. Each module holds 3–8 lessons. Each lesson includes
an explanation, runnable code, a hands-on exercise, and a short quiz.

0. Start here: what an FDE is, how it differs from SWE / solutions engineer /
   ML engineer, a day in the life, the skills matrix, and how to use this wiki
1. Engineering foundations: Python and TypeScript for production, async, HTTP/REST,
   webhooks, auth (OAuth, API keys), SQL and Postgres, Docker, Git workflows, cloud basics
2. LLM fundamentals: tokens, context windows, sampling, model selection,
   cost/latency trade-offs, and multimodal input
3. Building with the Claude API: Messages API, streaming, system prompts, tool use,
   structured outputs, prompt caching, batching, error handling, and rate limits. Use
   current model IDs (e.g. claude-opus-5-5, claude-sonnet-5-5, claude-haiku-5-5) and
   tell readers to check Anthropic's docs for the latest ones.
4. Prompt and context engineering: patterns, few-shot, long-context strategies,
   and prompt versioning
5. Retrieval and RAG: chunking, embeddings, vector databases (pgvector and others),
   hybrid search, reranking, and evaluating retrieval
6. Agents: agent loops, tool design, multi-agent patterns, Model Context Protocol
   (MCP) servers and clients, the Claude Agent SDK, guardrails, and human-in-the-loop
7. Evals and quality: building eval sets, LLM-as-judge, regression testing,
   red-teaming, and measuring business impact
8. Production and LLMOps: deployment, observability and tracing, cost monitoring,
   caching, fallbacks, and CI/CD for AI apps
9. Security, privacy, and compliance: prompt injection, data handling, PII,
   access control, enterprise requirements (SOC 2, GDPR), and responsible AI
10. Customer-facing craft: discovery calls, scoping and requirements, writing
    technical proposals, building demos and PoCs, managing stakeholders, handling
    ambiguity, and handoff and enablement
11. Case studies: end-to-end walkthroughs (support-ticket triage agent, internal
    knowledge assistant, document-extraction pipeline, sales-ops copilot)
12. Capstone projects: 3–4 portfolio projects with specs, milestones, rubrics,
    and "stretch goals"
13. Career: portfolio, resume, interview prep (system design for AI apps, live
    coding, customer role-play), with a question bank
- Reference: glossary, cheat sheets, a curated resource list, and a changelog

## Content standards
- Write for working developers: direct and practical, no filler
- Each code sample must be complete and runnable, with any dependencies stated
- Mark anything that changes fast (model names, pricing, SDK APIs) with a
  "lastVerified" date and a link to the official docs
- Never hardcode API keys. Use environment variables and show `.env.example`.

## Phased delivery
Build the site in the phases below, in order. Work on one phase at a time.

Rules for every phase:
- End the phase with a working build (`astro check` and `astro build` both pass).
- Finish with a short summary: what you built, what changed, any decisions or
  trade-offs, known issues, and how to preview it locally.
- Then **stop and wait for my approval** before starting the next phase. If I ask
  for changes, make them within the current phase.
- Don't start work that belongs to a later phase.

### Phase 1: Plan (no code)
- Final stack with the latest stable versions you checked, and why you chose each
  dependency
- Folder structure, content collection schema, and the full sidebar or navigation tree
  for every track and lesson
- Component inventory (Astro component or React island, and why)
- Design direction: color palette, type scale, spacing, and low-fidelity wireframes
  (ASCII or Markdown) for the landing page, roadmap, and lesson page
- I review: the plan

### Phase 2: Foundation
- Scaffold Astro, Starlight, Tailwind, the React integration, ESLint, and Prettier
- Design tokens, custom Starlight theme and component overrides, typography, the
  three-column layout, light and dark mode with no flash, the responsive sidebar,
  and the 404 page
- One sample lesson page using the real layout
- I review: the look and feel of the sample page

### Phase 3: Components
- Callouts (Note, Tip, Warning, In the field, Interview angle), Steps, Tabs,
  Accordion, Cards, Checklist, Glossary tooltip, Exercise/Solution reveal, and Quiz
- Expressive Code configuration, Mermaid diagrams, the Sandpack playground (and
  Pyodide, if included), and Pagefind search with a ⌘K palette
- Lesson page features: breadcrumbs, level badge, reading time, prerequisites,
  objectives, key takeaways, prev/next navigation, and "mark as complete"
- A `/components` showcase page that demonstrates every component in both themes
- I review: the component showcase

### Phase 4: Landing page and roadmap
- Landing page: value proposition, roadmap preview, track cards, and the "Start
  here" CTA
- Interactive roadmap page showing completion state from localStorage
- Progress tracking across the site (per lesson, module, and track)
- Astro View Transitions and motion details
- I review: the UX of both pages and the progress flow

### Phase 5: Reference content
- Write the "Start here" track (Track 0) in full
- Write one complete module from Track 3 (Claude API) as the reference for content
  quality and format
- Create stub pages (title, objectives, outline) for every other lesson so the
  navigation is complete
- Add the glossary and a first set of cheat sheets
- I review: content quality and format. This becomes the template for later batches.

### Phase 6: Content batches
- Write the remaining tracks in batches of 2–3, following the approved Phase 5 format:
  - Batch A: Tracks 1–2 (Engineering foundations, LLM fundamentals)
  - Batch B: rest of Track 3, plus Tracks 4–5 (Claude API, Prompt and context
    engineering, RAG)
  - Batch C: Tracks 6–7 (Agents, Evals)
  - Batch D: Tracks 8–9 (Production and LLMOps, Security)
  - Batch E: Tracks 10–11 (Customer-facing craft, Case studies)
  - Batch F: Tracks 12–13 and Reference (Capstones, Career, resources)
- Each batch is its own checkpoint. Verify all code samples run, and set the
  `lastVerified` dates.
- I review: each batch

### Phase 7: Launch polish
- SEO: per-page metadata, OpenGraph images, sitemap, and RSS
- Accessibility audit (WCAG 2.2 AA) with fixes, and Lighthouse runs on key pages
  (target 95+ in every category)
- Vitest unit tests, Playwright smoke tests, and a full link check
- README: setup, scripts, how to add a lesson, the frontmatter schema, and
  deployment steps
- Deployment configuration for a static host
- Report all results honestly, including anything that fails or misses its target
- I review: the final results, before deployment

## Constraints
- No user accounts, databases, or paid services in v1
- Keep dependencies lean and justify each one you add
- All content in English only, as MDX in Astro content collections
  (`src/content/docs/`)
