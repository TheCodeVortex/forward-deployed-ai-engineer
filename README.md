# FDE Path

A wiki and tutorial site for becoming a Forward Deployed AI Engineer: 14 tracks and
131 lessons, from engineering foundations to customer-facing craft, each with runnable
code, an exercise, and a quiz. It's a static site with no accounts or backend. Reading
progress is kept in the browser's `localStorage`.

Built with [Astro](https://astro.build) 7 and [Starlight](https://starlight.astro.build)
0.43, MDX content collections validated with Zod, Tailwind CSS 4, and React islands only
where a page needs interactivity (quiz, mark as complete, code runners). `PROMPT.md` is
the brief and `PLAN.md` records the decisions made in each phase.

## Setup

Requirements: **Node 26.15.1** (see `.nvmrc`) and npm.

```sh
npm ci
npx playwright install chromium   # Mermaid diagrams render in Chromium at build time
npm run dev                       # http://localhost:4321
```

On Linux CI, use `npx playwright install --with-deps chromium` to get the system
libraries Chromium needs.

## Scripts

| Script                            | What it does                                                                      |
| --------------------------------- | --------------------------------------------------------------------------------- |
| `npm run dev`                     | Dev server with hot reload                                                        |
| `npm run build`                   | Static build into `dist/`: pages, OpenGraph images, sitemap, RSS, search index    |
| `npm run preview`                 | Serves `dist/` at http://localhost:4321                                           |
| `npm run check`                   | `astro check`: TypeScript and content schemas                                     |
| `npm run lint`                    | ESLint, including accessibility rules for `.astro` files                          |
| `npm run format` / `format:check` | Prettier (MDX lessons are excluded, see below)                                    |
| `npm test`                        | Vitest unit tests (`tests/unit`)                                                  |
| `npm run test:e2e`                | Playwright smoke and accessibility tests (`tests/e2e`), against the built site    |
| `npm run check:links`             | Internal links, assets, and `#anchors` in `dist/`                                 |
| `npm run check:links:external`    | The same, plus one request to each external URL                                   |
| `npm run verify`                  | check, lint, format check, unit tests, build, link check: run before every commit |

`npm run test:e2e` needs a build first. It starts `astro preview` itself, or reuses one
already running on port 4321. Set `A11Y_ALL=1` to run the axe scan on every page in the
sitemap instead of the key pages (a few minutes).

## Project layout

```
src/
  content/
    docs/          one MDX file per page; the folder path is the URL
    quizzes/       one YAML file per lesson, at the lesson's path
    glossary/      terms.yaml: tooltips and the glossary page
  components/
    mdx/           components lessons import from '~/components/mdx'
    islands/       React islands (Quiz, MarkComplete, Playground, PyRunner)
    overrides/     Starlight overrides (Header, PageTitle, Footer, ...)
  examples/        runnable code shown by <Playground> and <PyRunner>
  lib/
    site.ts        site name and URL, tracks, modules, planned lesson counts
    schemas.ts     Zod schemas for frontmatter, quizzes, and glossary terms
    curriculum.ts  the track → module → lesson tree
    og.ts          OpenGraph image keys
  pages/           landing page, roadmap, about, rss.xml, robots.txt, og/[...key].ts
  route-data.ts    Starlight middleware: SEO tags, prev/next rules
  scripts/         small browser scripts (progress, accessibility fixes)
public/
  downloads/       starter-kit zips that lessons link to
  _headers         response headers (Netlify, Cloudflare Pages)
scripts/check-links.mjs
tests/unit, tests/e2e
```

## Adding a lesson

1. **Pick the place.** Lessons live at `src/content/docs/<track>/<module>/<lesson>.mdx`
   (tracks without modules: `<track>/<lesson>.mdx`). Tracks and modules are defined in
   `src/lib/site.ts`; add a module there first if it's new. Slugs have no numbers:
   order comes from `sidebar.order`.
2. **Write the frontmatter** (schema below):

   ```yaml
   ---
   title: Streaming responses
   description: Stream Claude's output token by token and get the final message when the stream ends.
   type: lesson
   status: complete
   level: intermediate
   estimatedTime: 35
   prerequisites:
     - claude-api/api-essentials/messages-api
   objectives:
     - Explain when streaming helps and what it costs you
     - Stream text with the Python and TypeScript SDK helpers
   tags: [claude-api, streaming]
   lastUpdated: 2026-12-25
   lastVerified: 2026-12-25
   sources:
     - label: Streaming Messages (Claude docs)
       url: https://platform.claude.com/docs/en/build-with-claude/streaming
   sidebar:
     order: 4
   ---
   ```

3. **Write the page** in the standard order: explanation, runnable code, an
   `<Exercise>` with hint and solution, `<KeyTakeaways>`, then `<Quiz />`. Import
   components from one place:

   ```mdx
   import { Callout, Exercise, KeyTakeaways, Quiz, Tabs, TabItem } from '~/components/mdx';
   ```

   `/components/` on the running site shows every component with examples.

4. **Add the quiz** at `src/content/quizzes/<same path>.yaml`: four questions, each
   with `prompt`, `options` (2–6), `answer` (index from 0), and `explanation`.
   `<Quiz />` finds it by the page's ID; a missing file fails the build.
5. **Runnable in-browser code** goes in `src/examples/<lesson path>/` and is imported
   with `?raw` (see `src/examples/README.md`). Code readers run locally goes in the
   track's download zip under `public/downloads/`, with a `.env.example`; never put a
   key in code.
6. **Check it:** `npm run verify`, then `npm run test:e2e`.

Lesson MDX isn't formatted by Prettier (it reflows prose and code samples), so wrap
prose at about 90 columns by hand.

### Content rules

- Write for working developers: direct and practical.
- Code is complete and runnable, with its dependencies stated. Code that calls a paid
  API is type-checked and run against a mock, and the page says so.
- Anything that changes fast (model names, prices, SDK APIs) carries `lastVerified` and
  `sources` with links to the official docs.
- Customers, people, and data in examples are fictional ("Example Freight", names at
  `example.com`), and simulated numbers are labeled as simulated.

## Frontmatter schema

Starlight's fields (`title`, `description`, `sidebar`, `template`, `hero`, `pagefind`,
`tableOfContents`, `lastUpdated`, ...) plus these, defined in `src/lib/schemas.ts`:

| Field                  | Type                                                                         | Required                         | Notes                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------- |
| `title`, `description` | string                                                                       | yes                              | Also used for search, meta tags, OpenGraph images, and RSS                                     |
| `type`                 | `track` \| `module` \| `lesson` \| `case-study` \| `capstone` \| `reference` | default `lesson`                 | Decides which layout parts appear. Lessons, case studies, and capstones count toward progress. |
| `status`               | `stub` \| `draft` \| `complete`                                              | default `stub`                   | Stubs show a "Coming soon" badge and don't count toward progress                               |
| `level`                | `beginner` \| `intermediate` \| `advanced`                                   | lessons, case studies, capstones | Shown as a badge                                                                               |
| `estimatedTime`        | minutes (integer)                                                            | lessons, case studies, capstones | Includes exercises. 120 or more shows as hours.                                                |
| `objectives`           | 2–5 strings                                                                  | lessons                          | Shown at the top of the page                                                                   |
| `prerequisites`        | page IDs                                                                     | no                               | The build fails if an ID doesn't exist                                                         |
| `tags`                 | strings                                                                      | no                               |                                                                                                |
| `lastUpdated`          | date                                                                         | lessons                          | Set by hand until the site has a git repo. Feeds RSS and `article:modified_time`.              |
| `lastVerified`         | date                                                                         | when `sources` is set            | When fast-changing facts were last checked                                                     |
| `sources`              | `{ label, url }[]`                                                           | no                               | Official docs the page was checked against, shown at the end                                   |

Rules that depend on `type` and `status` are enforced in `assertPageFrontmatter`
(`src/lib/curriculum.ts`), which fails the build with the page ID and the missing field.

## SEO

- **Meta tags:** Starlight writes the title, description, canonical URL, and OpenGraph
  and Twitter tags. `src/route-data.ts` adds `og:image`, `article:modified_time`, and
  `noindex` on the 404 page.
- **OpenGraph images:** one 1200×630 PNG per page, rendered at build time by
  `src/pages/og/[...key].ts` (astro-og-canvas) from the page's title and description.
- **Sitemap** (`/sitemap-index.xml`), **RSS** (`/rss.xml`, the 50 most recently updated
  lessons), and **robots.txt** come from the build. All of them use the site URL in
  `src/lib/site.ts`.

## Deploy

The build is plain static files in `dist/`, so any static host works. Before the
first deploy:

1. Set the production URL in `src/lib/site.ts` (`SITE.url`; it's a placeholder now).
   Canonical URLs, OpenGraph images, the sitemap, RSS, and robots.txt all use it.
2. Run `npm run verify` and `npm run test:e2e`.

**Netlify** (configured in `netlify.toml`): connect the repository, or run
`npx netlify-cli deploy --prod --dir=dist` after a local build. The build command
installs Chromium, then builds. Headers come from `public/_headers`.

**Cloudflare Pages:** build command `npx playwright install chromium && npm run build`,
output directory `dist`, environment variable `NODE_VERSION=26.15.1`. Or upload a local
build with `npx wrangler pages deploy dist`. Cloudflare reads `public/_headers` too.

**Other hosts** (Vercel, S3 and a CDN, GitHub Pages): upload `dist/`, serve `404.html`
for unknown paths, and set the headers from `public/_headers` in the host's config.
If the host's build image can't run Chromium, build in CI (or locally) and upload
`dist/`.

Once the site has a git repository, set `editLink.baseUrl` in `astro.config.mjs` to
turn on "Edit this page" links.
