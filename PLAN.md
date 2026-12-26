# FDE Path: Phase 1 plan

Status: **Phase 1 approved on 2026-12-25 (including D1–D6). Phase 2 built on
2026-12-25. Phase 3 (components) built on 2026-12-25. Phase 4 (landing, roadmap,
progress, motion) built on 2026-12-25. Phase 5 (first content) built on 2026-12-25.
Phase 6 started on 2026-12-25: Batch A (Tracks 1–2) built and accepted, the site moved
to Claude Opus 5.6, Batch B (rest of Track 3, Tracks 4–5) built on 2026-12-26 and accepted, and Batch C
(Tracks 6–7) built on 2026-12-26 and accepted, Batch D (Tracks 8–9) built on
2026-12-26 and accepted, Batch E (Tracks 10–11) built on 2026-12-26 and accepted, and
Batch F (Tracks 12–13 and Reference) built on 2026-12-26 and accepted (Phase 7 was
started on it). Phase 7 (launch polish) built on 2026-12-26 and approved on
2026-12-26. All seven phases are done. Nothing has been deployed yet: deployment waits
for the real domain and a host account.**

### Phase 7 notes (launch polish)
- **SEO:**
  - A 1200×630 OpenGraph image per page (183), rendered at build time by
    `src/pages/og/[...key].ts` with astro-og-canvas. It uses the dark theme, a
    Geist wordmark (`src/assets/og-wordmark.png`), the title, and the description cut at
    200 characters on a word boundary. I checked the longest title and description by eye.
  - `src/route-data.ts` adds `og:image` (with width, height and alt), `twitter:image`,
    `article:modified_time` from `lastUpdated`, `noindex` on the 404 page (whose
    canonical link to a nonexistent `/404/` is dropped), and a preload of the body font.
  - `/rss.xml`: the 50 most recently updated lessons, case studies and capstones, with
    `atom:link rel="self"`. It's linked from the head and the footer.
  - `/robots.txt` names the sitemap. Starlight's sitemap already covered all 183 pages.
    Everything uses `SITE.url`, so the real domain is a one-line change.
- **Accessibility audit (WCAG 2.2 AA):**
  - axe-core ran on every page in the sitemap plus the 404 page, at desktop and phone
    sizes, in both themes: 736 scans, **0 violations** after these fixes.
  - Contrast fixes, all in the light theme:
    - the Ctrl K search hint, 3.8:1 → about 6:1;
    - links in note callouts, 4.46:1 → the stronger accent;
    - code line numbers, 3.6:1 → 5.2:1;
    - bold text in a highlighted FileTree entry, 3.4:1 → inherits the accent's text color.
  - Keyboard: wide code blocks and tables that scroll sideways become focusable, but
    only when they actually overflow (WCAG 2.1.1). Pressing ⌘K before Pagefind has loaded
    now still puts focus in the search box, which was a Starlight race.
  - Label in Name (2.5.3): the search button's accessible name now includes its visible
    shortcut, "Search Ctrl K".
  - Landmarks: our header nav and the mobile-menu nav were both labeled "Main", like
    Starlight's sidebar. They're now "Site".
  - Found while testing: on phones, the landing page, roadmap and 404 have no sidebar,
    so the theme toggle was unreachable there. These pages now show it in the header
    on small screens.
  - The accessibility fixes live in `src/scripts/a11y.ts` (about 1 kB, loaded by the
    Header).
  - A keyboard test tabs 250 times through a lesson. Every stop has a focus ring, and
    none is hidden under the sticky header (WCAG 2.4.11).
- **Lighthouse 13.9.1:**
  - Run on 8 key pages, mobile and desktop, against `dist/` served like a static host
    (brotli, cache headers; scratch `static-server.mjs`). `astro preview` doesn't compress.
  - Every page scores **100** in all four categories on both form factors, with two
    exceptions:
    - The 404 page's SEO score is 63, by design: it's `noindex`.
    - One run of the mobile home page scored Performance 94 (280 ms of blocking time).
      Three reruns scored 100 with 0 ms, so it was machine noise.
  - The first full run also put `/components/` on desktop at 94 (CLS 0.149). Text was
    rewrapping when Geist replaced the fallback font. The font preload fixed it
    (CLS 0.012, 100).
- **Tests:**
  - Vitest, 43 tests in `tests/unit`:
    - the curriculum tree, Start-here fallbacks, breadcrumbs, and the frontmatter rules;
    - the progress store (storage failures, cross-tab sync, reset);
    - the Zod schemas, reading time, and the OpenGraph helpers;
    - the track and module definitions (131 planned lessons), and the sidebar;
    - content integrity: 131 learnable pages, none a stub, every one with a quiz that
      it shows.
  - `astro:content` is replaced with a small fixture module, so tests run in plain Node
    in under a second. The schemas moved to `src/lib/schemas.ts` for this, and
    `content.config.ts` imports them.
  - Playwright: 44 tests in `tests/e2e` (smoke and accessibility) at a desktop and a
    phone size, all passing. They cover pages loading with no console errors or sideways
    scroll, Start here, lesson parts, mark complete, the quiz, search, the theme (no
    flash), the mobile menu, the 404, the SEO files, axe in both themes on 13 key pages
    and in the search dialog, the skip link, and focus visibility. Set `A11Y_ALL=1` to
    scan every page.
- **Link check:**
  - starlight-links-validator now fails the build on a broken link or anchor in content.
  - `scripts/check-links.mjs` checks all of `dist/` (43,448 internal links, assets and
    anchors, 0 problems) and, with `--external`, each of the 239 external URLs once.
    236 returned OK.
  - Fixed: the MCP security lesson's fake attacker URL (`collector.example.net`) had
    been auto-linked. It's now inline code.
  - Couldn't check automatically, so checked by hand: `tsx.is` (fine with curl; Node's
    fetch fails on its certificate chain and an HTTP/2 error) and `dl.acm.org` (403 to
    bots; the DOI resolves to that URL in the DOI registry).
- **README.md:** setup, scripts, layout, how to add a lesson, the frontmatter schema,
  content rules, SEO, and deployment.
- **Deployment config:**
  - `netlify.toml`: installs Chromium for Mermaid, then builds, with Node 26.15.1.
    Chromium is cached in `node_modules`.
  - `public/_headers` (read by Netlify and Cloudflare Pages): nosniff, Referrer-Policy,
    X-Frame-Options, Permissions-Policy, HSTS, and long caching for `/_astro/*`.
  - The README covers Netlify, Cloudflare Pages, and any other static host.
- **Scripts:** `npm test`, `test:e2e`, `check:links`, `check:links:external`. `verify`
  now runs unit tests and the link check too.
- **Dependencies added** (versions checked on npm on 2026-12-26):
  - astro-og-canvas 0.13.3: OG images.
  - @astrojs/rss 4.0.20: the feed.
  - starlight-links-validator 0.27.2: links checked at build time.
  - vitest 5.1.2, @playwright/test 1.66.1 and @axe-core/playwright 4.14.1 (dev).
  - Lighthouse ran through `npx` and isn't a dependency.
- **Known issues:**
  - Not deployed, and the deployment config is untested on a real host. In particular,
    it's unverified that Netlify's build image can run Playwright's Chromium (needed for
    Mermaid at build time). If it can't, build in CI or locally and upload `dist/`.
  - `SITE.url` is still the placeholder `https://fde-path.example.com`. The canonical
    URLs, OG image URLs, sitemap, RSS, and robots.txt all point at it until it changes.
  - Lighthouse and axe ran locally in Chromium, not against the production host.
    The browser tests run only in Chromium: Firefox and WebKit aren't installed.
  - No screen reader pass yet. Automated checks and the keyboard tests don't replace
    testing with NVDA or VoiceOver.
  - Islands hydrate at idle, so a click on "Mark as complete" or a quiz option before
    hydration does nothing. It showed up only under heavy test load; the tests now wait
    for hydration.
  - No Content-Security-Policy: Starlight and Astro use inline scripts, so a CSP needs
    script hashes. Deferred.
  - The OG images add about 12 MB to `dist/`. Readers never download them, only link
    previews do.
  - The RSS dates come from frontmatter. All pages were written on 2026-12-25 or 26, so
    the first feed is simply the 50 latest pages in curriculum order.
  - `npm install` warns that es5-ext (pulled in by Sandpack) has an install script. It
    didn't run, and nothing needs it.
  - Carried over: the GDPR and ISO items from Batch D are still unverified.

### Phase 6, Batch F notes (Tracks 12–13 and Reference)
- **Written in full (status `complete`), 12 pages plus Reference:**
  - Track 12 *Capstones* (type `capstone`): the overview and rubric, then four
    projects: a RAG knowledge assistant, an MCP integration agent, an eval harness,
    and an end-to-end customer pilot.
  - Track 13 *Career*: portfolio, resume and applications, the interview process, AI
    system design, live coding, customer role-play, and a question bank.
  - Reference: the prompting, RAG and evals cheat sheets (the RAG sheet was a stub), a
    curated resources page, a changelog entry for the full curriculum, and the
    Reference index (8 cards; the "Coming with later tracks" section removed).
  - 12 new quizzes (132 quiz files in total). No page in the curriculum is a stub now.
- **Capstones are starter kits, not solutions.** Each comes with fictional starter data
  from a seeded simulator (Example Homeware docs, Example Freight cases and shipments,
  a helpdesk and billing system as SQLite) and a standard-library milestone checker
  that grades the learner's results: retrieval hit@5, MRR and citation precision; five
  policy rules on an agent's tool log; judge agreement (kappa) and a CI gate with
  McNemar; and section checks on the pilot's seven documents. The rubric scorer
  turns self-scores into a weighted readiness verdict with the highest-value fix.
  Each checker is shown passing on a good sample and failing on a deliberately flawed
  one, so learners see what a failure looks like.
- **Career scripts:** a project-page checker, a resume-bullet checker, a prep planner,
  a cost and latency estimator for system design, nine timed live-coding problems
  with tests, a customer role-play against Claude (three scenarios), and a drill
  picker over 50 questions collected from the curriculum's interview-angle callouts.
- **Display change:** `PageTitle.astro` shows "~N hours of project work" when
  `estimatedTime` is 120 minutes or more, and "~N min with exercises" otherwise, so
  capstones don't read as "~900 min".
- **Windows path length** (open question from Batch E): the note is now on
  *How to use this wiki*, so it covers every download: unzip to a short folder such as
  `C:\fde`, or turn on long paths. The career README says the same.
- **Two new downloads**, built by `make_batchF_zips.py` in the scratchpad:
  - `public/downloads/fde-capstones.zip` (26 kB, 23 files): no dependencies.
  - `public/downloads/fde-career.zip` (42 kB, 22 files): pins `anthropic`, with
    `.env.example` and a README.
  - Left out: `.env`, caches, and every file a simulator or seeder writes. The staged
    files were scanned for personal details and brands before zipping.
  - Both zips were extracted into new empty folders, `uv sync` ran, the exercise input
    was added as a learner would, and every local command on the pages ran there: 26
    commands, all with the expected exit codes and the outputs on the pages verbatim
    (`batchF/verify.py`). The role-play ran against the mock in all three scenarios.
- **Models and prices:** `roleplay.py` uses `claude-opus-5-6`. The system-design
  estimator compares it with `claude-sonnet-5-6` and `claude-haiku-5-5` per request and
  per month, and the page says when the cheaper model is the right call. Pages that
  name models, prices, MCP or tool behavior carry `lastVerified` and `sources`.
- **Checks:** ruff, pyright and ty pass on all Batch F code. `npm run verify` passes
  (0 errors, warnings or hints; 184 pages); 132 quiz files pass the quiz checker. The
  Phase 3 (42 PASS) and Phase 4 (54 PASS) browser scripts pass, and the mobile overflow
  check passes on all 19 new or changed pages. The link check found 0 broken internal
  links out of 39,738. All external links on the resources page returned 200 on
  2026-12-26. A brand and personal-data scan of the new pages and quizzes found none.
- **Known issues:**
  - `roleplay.py` was type-checked and run against a local mock, not the API. Its page
    shows "Expect output of this shape" and the "Not run against the API" callout.
  - All capstone and career data is simulated and labeled so; the scores, results and
    interview numbers are illustrative.
  - Prices in the estimator and cheat sheets are as of 2026-12-26.
  - The resources page notes that the Anthropic courses repository was archived in
    September 2026; its content is still readable.
  - Carried over: the GDPR and ISO items from Batch D are still unverified.

### Phase 6, Batch E notes (Tracks 10–11)
- **Written in full (status `complete`), 15 pages:**
  - Track 10 *Customer-facing craft*: discovery and scoping, proposing and building,
    and working with stakeholders (11 lessons).
  - Track 11 *Case studies*: four engagements (type `case-study`).
  - 15 new quizzes (120 quiz files in total). 119 of 131 pages are now complete; the
    12 left are Tracks 12–13.
- **One running example for Track 10:** a first-reply assistant for the home claims
  team at Example Insurance, a fictional insurer, followed from the discovery call to
  the handoff. Each lesson pairs a practice with a script that measures it: call-note
  coverage, a workflow map, scope checks with PERT estimates, a baseline and sample
  size, a cost model with payback, a PoC report with intervals and verdicts, a
  readiness gate, per-person adoption, a stakeholder map, options in the sponsor's
  units, an assumptions log with time-boxed defaults, and a handoff gap checker.
- **Case studies** use new fictional companies of the form "Example X": Example
  Homeware (ticket triage, matching its support inbox in earlier tracks), Example
  Manufacturing (knowledge assistant), Example Wholesale (document extraction) and
  Example Analytics (sales-ops copilot). Each opens with a note that it's a fictional
  composite with simulated numbers, and has one standard-library analysis script:
  a confusion matrix, an adoption funnel, an auto-post threshold, and per-field
  autonomy from approval rates. PayLater wasn't used: it isn't of the "Example X"
  form and wasn't on the site.
- **Two new downloads**, built by `make_craftcases_zips.py` in the scratchpad:
  - `public/downloads/fde-customer-craft.zip` (54 kB, 41 files): pins `anthropic` and
    `pydantic`, with `.env.example` and a README.
  - `public/downloads/fde-case-studies.zip` (9 kB, 11 files): no dependencies.
  - Left out: `.env`, caches, and every CSV a `simulate_*.py` script writes (fixed
    seeds). The staged files were scanned for personal details before zipping.
  - Both zips were extracted into a new empty folder, `uv sync` ran, the exercise
    inputs were added as a learner would, and every local command on the pages ran
    there: 39 commands, all with the expected exit codes and the outputs on the pages
    verbatim (`batchE/verify.py`). Both Claude scripts ran against the mock.
- **Models:** the two scripts that call Claude (`writeup.py`, `draft_replies.py`) use
  `claude-opus-5-6`. The trade-offs lesson and the triage case study compare it with
  `claude-sonnet-5-6` and `claude-haiku-5-5` and give the reasons a cheaper model is
  or isn't chosen. Pages that name model IDs carry `lastVerified` and the models
  overview link; the two pages with prices carry the pricing link.
- **Checks:** ruff, pyright and ty pass on all Batch E code. `npm run verify` passes
  (0 errors, warnings or hints; 184 pages); 120 quiz files pass the quiz checker. The
  Phase 3 (42 PASS) and Phase 4 (54 PASS) browser scripts pass, and the mobile overflow
  check passes on all 17 Track 10–11 pages. The link check found 0 broken internal
  links out of 39,561; the one new anchor link was checked by hand. A brand scan found
  "Outlook" in two workflow CSVs; it's now "Inbox".
- **Known issues:**
  - `writeup.py` and `draft_replies.py` were type-checked and run against a local mock,
    not the API. Their pages show "Expect output of this shape" with placeholders.
  - All numbers in the case studies, and the ratings, usage and eval results in Track
    10, are simulated and labeled so. Prices and token costs are real (December 2026).
  - Windows path length: in a deep folder, some files in the `anthropic` package pass
    the 260-character limit and `import anthropic` fails (seen in testing; it works from
    a short path). Lesson 1 and the craft README now say to unzip to a short folder or
    turn on long paths. The earlier downloads have the same exposure; a note on the
    setup page would cover all tracks.
  - Approval lead times in *From pilot to production* are typical ranges from general
    knowledge, and the page says to ask each reviewer.
  - Carried over: the RAG cheat sheet is still a stub (Batch F), and the GDPR and ISO
    items from Batch D are still unverified.

### Phase 6, Batch D notes (Tracks 8–9)
- **Written in full (status `complete`), 15 lessons:**
  - Track 8 *Production and LLMOps*: shipping and operating (8 lessons).
  - Track 9 *Security, privacy, and compliance*: threats and data and compliance (7
    lessons).
  - 15 new quizzes (104 lesson quizzes in total). 104 of 131 lessons are now complete.
- **Two new downloads**, built by `make_prodsec_zips.py` in the scratchpad, one folder
  per lesson, each with a clean `pyproject.toml` (Python 3.14), `uv.lock`, `.env.example`
  (the block shown on the track's first page) and a README:
  - `public/downloads/fde-production.zip` (71 kB, 47 files): pins `anthropic`,
    `fastapi`, `uvicorn`, `opentelemetry-sdk` and `pydantic`.
  - `public/downloads/fde-security.zip` (65 kB, 49 files): pins `anthropic` and
    `pydantic`; the enterprise lesson needs only the standard library.
  - Left out: `.env`, caches, the job database, and every log the lessons tell you to
    generate with a `simulate_*.py` script (fixed seeds). The staged files were scanned
    for personal details, mock settings and local paths before zipping.
  - Both zips were extracted into a new empty folder, `uv sync` ran, and every local
    command on the pages ran there: 39 commands, all with the expected exit codes
    (gates that should block exit non-zero) and the outputs on the pages.
- **Track 8** builds one support service through the track: a FastAPI service with a
  job queue and workers, a hardened container and one client per platform, a CI
  workflow with prompt-manifest, eval and cost gates, flags with canary and A/B checks,
  OpenTelemetry tracing with log redaction, cost attribution and caps, retries with a
  circuit breaker and fallbacks tested against a fault-injecting mock, and burn-rate
  alerts with a runbook. The Docker images were built locally to test the Dockerfile and
  compose stack, then removed.
- **Track 9** covers prompt injection, exfiltration and tool risks, jailbreaks and
  misuse, PII, access control, enterprise reviews, and responsible AI. Each lesson pairs a
  defence with a measurement, and the pages report the weak results as well as the
  good ones: the injection screen catches 0 of 3 held-out attacks, the PII detectors
  have 0% recall for names and addresses, and seeded audit cases show staff catching
  only 21 of 40 wrong recommendations.
- **Models:** agents and decisions use `claude-opus-5-6` (the document and email
  agents, the support agent, refund triage). `claude-sonnet-5-6` runs the support chat,
  the RAG app and the CI cost probe. `claude-haiku-5-5` runs the input screen and the
  ticket summariser, which run on every message. The code or the page gives the reason
  for each.
- **Every exercise solution was run** in its own scratch folder (`exp1`–`exp8`,
  `sx1`–`sx7`), and the pages quote those outputs.
- **Facts checked on 2026-12-26** and recorded in the scratchpad's `prod_facts.md`:
  retention and zero data retention, data residency, Bedrock profiles, pricing,
  errors and rate limits, user profiles, the Usage Policy (8 December 2026), the
  mitigate-jailbreaks guidance, the lethal trifecta, the OWASP 2025 list, the EU AI Act
  dates, GitHub environments and `paths` filters, and the SRE and feature-toggle
  sources.
- **Checks:** `npm run verify` passes (0 errors, warnings or hints; 184 pages); 105 quiz
  files pass the quiz checker. The Phase 3 and 4 browser scripts pass, and the mobile
  overflow check passes on all 17 Track 8–9 pages. A link check of the whole build found
  0 broken internal links out of 39,429; it doesn't check anchors, so the two new
  anchor links were checked by hand.
- **Known issues:**
  - Code that calls Claude was type-checked (ruff, pyright, ty) and run against a local
    mock, not the API. Those outputs are labeled "Expect output of this shape" with
    placeholders and need a real run with the user's credential. That includes the
    injection test runner and the counterfactual fairness test, so their real findings
    are unknown.
  - Some compliance facts couldn't be fetched: EUR-Lex returned an empty page, the ISO
    pages refused the fetch, and the AICPA page only names the five SOC 2 categories.
    The GDPR articles (minimisation, erasure, processors, the 72-hour breach notice,
    DPIAs), Article 50's content, the SOC 2 Type I/II distinction and the ISO
    descriptions are stated from general knowledge. The Trust Center details came
    through the web-fetch agent.
  - The OpenTelemetry GenAI conventions are at Development status, and have moved to
    their own repository; the page says so.
  - Bedrock: Opus 5.6 and Sonnet 5.6 are on `bedrock-runtime` only, with `global` and
    `us` profiles and no `eu` one. The mantle endpoint doesn't serve them.
  - Mid-conversation system messages: model support is verified; the precedence and
    "don't put tool output there" guidance came from a summary of the page.
  - The claim that GitHub withholds secrets from fork pull requests wasn't verified by
    a fetch.
  - The RAG cheat sheet is still a stub; it carries forward to Batch F.

### Phase 6, Batch C notes (Tracks 6–7)
- **Written in full (status `complete`), 20 lessons:**
  - Track 6 *Agents*: agent fundamentals, the Claude Agent SDK, and the Model Context
    Protocol (12 lessons).
  - Track 7 *Evals and quality*: eval foundations and eval operations (8 lessons).
  - 20 new quizzes (89 lesson quizzes in total). 89 of 131 lessons are now complete.
- **Two new downloads**, built by `make_agent_zips.py` in the scratchpad, one folder per
  lesson, each zip with a clean `pyproject.toml` (Python 3.14), `uv.lock`, `.env.example`
  and a README:
  - `public/downloads/fde-agents.zip` (93 kB, 64 files): pins `anthropic` 2.25.0,
    `claude-agent-sdk` 0.2.205, `mcp` 2.4.1 and `pydantic` 2.14.4. It includes the
    Example Homeware help centre as `docs/`, the TypeScript MCP server with its
    `package.json`, the sandbox `Dockerfile`, and a sample workspace with a decoy `.env`
    holding a fake key, for the guardrails lesson.
  - `public/downloads/fde-evals.zip` (64 kB, 34 files): pins `anthropic` and `pydantic`.
    Inspect is added per command with `uv run --with inspect-ai==0.3.298`; promptfoo runs
    with `npx promptfoo@0.128.0`.
  - Both zips were extracted to a clean folder and every local command on the pages was
    run there, with the pages' paths (`../docs`, `../building-an-mcp-server/...`,
    `uv run audit_server.py ... -- uv run ...`). The outputs matched the pages. The
    TypeScript server type-checks, the Docker image builds from the zip and its tests
    pass in the hardened container, and two scripts that call Claude ran against the
    mocks from the zip layout.
- **Agent SDK behaviour was tested on the real SDK**, claude-agent-sdk 0.2.205 with its
  bundled CLI 2.1.358, with the model replaced by a local mock that scripts tool calls.
  The CLI used an isolated config folder and never the user's Claude credentials. Hooks,
  permission denials, `tools` restrictions, `can_use_tool` approvals with changed input,
  sessions, structured output, MCP servers, and a full run inside a container with no
  privileges and a read-only file system were all observed, not assumed. The pages say
  "Tested with a scripted model" where that applies.
- **MCP code ran for real**: Python servers over stdio and Streamable HTTP, a
  token-protected server (401 with the protected-resource metadata, per-user results),
  the MCP Inspector CLI, `claude mcp add` (with an isolated config), a TypeScript server
  on `@modelcontextprotocol/server` 2.x, and a server auditor that flags hidden
  instructions, hidden Unicode and changes since a lock file.
- **Track 7 numbers are real runs on labeled example data**: interval widths for small
  samples, an eval-set checker (52 cases), code graders (12 outputs), judge agreement
  against human labels, a CI gate with repeated trials, red-team detectors, and a pilot
  analysis with bootstrap intervals and sample sizes. The pilot data (2,400 tickets) is
  simulated with a fixed seed, and the page says so. The example cases, outputs and labels
  were written by hand, and the pages say that too.
- **Models:** agents, orchestrators and the eval judge use `claude-opus-5-6`. The support
  assistant that Track 7 evaluates runs on `claude-sonnet-5-6`, as does the fact-checking
  subagent. Per-item work uses `claude-haiku-5-5`: the ticket classifier, the doc-search
  subagents, drafting eval cases, and per-email extraction. The code or the page gives
  the reason for each. SDK lessons
  say the SDK needs `ANTHROPIC_API_KEY` in `.env`; Messages API scripts also accept
  `ant auth login`.
- **Every exercise solution was run**, in its own scratch folder, and the pages quote
  those outputs. Where a run disagreed with the expected answer, the page was changed:
  the tool-linter exercise leaves one false positive, and the page says so.
- **Checks:** `npm run verify` passes (0 errors, warnings or hints; 184 pages); 90 quiz
  files pass the quiz checker. The Phase 3 and 4 browser scripts pass, the mobile
  overflow check passes on all 22 Track 6–7 pages, and no new page logs a console error.
  A link check of the whole build found 0 broken internal links out of 39,281.
- **Known issues:**
  - Code that calls Claude was type-checked (ruff, pyright, ty) and run against local
    mocks, not the API. Those outputs are labeled "Expect output of this shape" with
    placeholders, and need a real run with the user's credential.
  - Background subagents are only partly verified: the mock can't make a subagent finish
    the way a real model does, so the end-to-end result is untested. The page has a
    warning callout.
  - The MCP connector example (`mcp_connector.py`) needs a public HTTPS MCP server and
    wasn't run; it was type-checked only.
  - The tooling lesson doesn't claim a Claude Console eval tool, and leaves out W&B Weave,
    because neither could be verified.
  - Eval tooling changes fast (promptfoo joined OpenAI; Humanloop shut down in 2025). The
    page says so and carries `lastVerified`.
  - The RAG cheat sheet is still a stub; it carries forward to Batch F.

### Phase 6, Batch B notes (rest of Track 3, Tracks 4–5)
- **Written in full (status `complete`), 30 lessons:**
  - Track 3 *Building with the Claude API*: the tool use and optimizing modules (10
    lessons). With Phase 5's API essentials, Track 3's 15 lessons are all complete.
  - Track 4 *Prompt and context engineering*: prompting patterns and context engineering
    (9 lessons). As promised in the track overview, every lesson pairs a pattern with a
    way to measure whether it helped.
  - Track 5 *Retrieval and RAG*: retrieval basics, better retrieval, evaluating RAG (11
    lessons).
  - 30 new quizzes (69 lesson quizzes in total). 69 of 131 lessons are now complete.
- **Track 5 is one project, improved lesson by lesson.** It's search over the help centre
  of "Example Homeware", a fictional shop, with fictional brands throughout (CarryCo,
  PayLater, Example Plus):
  - 18 documents, 67 labeled questions in five kinds, 6 follow-up conversations, 5
    unanswerable and 5 multi-part questions.
  - Each question is labeled with the sentence that answers it, not with a chunk ID, so
    one set compares chunkers, indexes and retrievers.
  - **New download:** `public/downloads/fde-rag.zip` (110 kB, 61 files): the corpus, the
    question sets, and every script, with `pyproject.toml`, `uv.lock`, `.env.example` and
    a README.
  - Stack: Python 3.14, Postgres with pgvector 1.0.0 (Docker `pgvector/pgvector:pg19`),
    FastEmbed for local embeddings and rerankers, and FastAPI for the service exercise.
  - These dependencies belong to the downloadable project only. The site gains none.
- **Track 5 numbers are real measurements**, on a laptop CPU against the Docker
  database:
  - Chunking: five strategies compared, plus paragraph chunks in the exercise.
  - Five embedding models: Arctic's query prefix took R@1 from 70% to 86%.
  - Hybrid search (R@1 81% → 87%), three rerankers (91–93% R@1, at 0.3 to 1.9 s per
    query), and held-out tuning.
  - Paired sign tests: vector to hybrid 7–1, p = 0.07; hybrid to reranking 6–4,
    p = 0.75.
  - Incremental re-indexing, and a permissions check: 0 leaks across 70 queries and 4
    retrievers.
  - Each lesson shows per-question wins and losses, not only averages.
- **Findings from testing changed the code:**
  - Postgres `ts_rank` beat `ts_rank_cd` (the function in pgvector's README example)
    for OR-joined keyword queries: keyword R@1 rose from 48% to 70%, and hybrid R@1 from
    85% to 87%. The project uses `ts_rank`, and the hybrid lesson's exercise compares the
    two.
  - Three plausible fixes measured no better or worse and were dropped: normalizing
    product codes (worse, because Postgres tokenizes `KT-200` as `kt` and `-200`), an
    exact-code third ranking (no change), and synonym expansion (no change).
  - The question every retriever misses, q05, turned out to be a vocabulary gap in the
    document. One added sentence moves its answer from rank 16 to 4. That's the metrics
    lesson's exercise.
- **Code that calls Claude is checked, not run live**, as in earlier phases. This covers
  contextualizing, query rewriting, LLM reranking, answering with search-result
  citations, grading, and drafting questions. It type-checks with pyright and ty, and it
  ran against the local mock, which now supports `search_result` blocks. The lessons label
  those rows "Expect output of this shape" and give cost estimates before each run.
  `voyage_embeddings.py` ran against a mock of the Voyage embeddings endpoint (voyageai
  0.6.1).
- **Models:** answering and grading use `claude-opus-5-6`. Bulk and per-query work
  (contextualizing, rewriting, LLM reranking) uses `claude-haiku-5-5`, and the code
  comments say why. The search-result citation format, and which models support it, were
  checked on the docs page on 2026-12-26.
- **Display fix:** column-aligned output blocks in Track 5 use Expressive Code's
  `wrap=false`, so tables scroll instead of wrapping mid-row. The site default (wrap for
  `txt` and shell blocks) is unchanged.
- **Checks:** `npm run verify` passes (0 errors, warnings or hints; 184 pages); 70 quiz
  files pass the quiz checker. The Phase 3 and 4 browser scripts pass (96 checks), and
  the mobile overflow check passes on every Track 5 page. All internal links in Track 5
  resolve. The zip was extracted to a clean folder and run there (`uv sync`, index,
  evaluate, permissions check), and it reproduced every number in the lessons.
- **Known issues:**
  - Fixed after review: the start pages now ask for Python 3.14 (installed by uv) and
    Node.js 24 or later (26 recommended), instead of 3.10 and Node 20.
  - The RAG cheat sheet is still a stub, and its note says it's written with Track 5.
    Reference pages are scheduled for Batch F; it could be pulled forward.
  - The Claude-dependent rows in the Track 5 tables need a real run to fill in. With the
    user's credential they cost cents to a few dollars, as each lesson estimates.
  - Measured latencies come from one laptop CPU. The lessons say so, and readers'
    numbers will differ.

### Phase 6: move to Claude Opus 5.6 (2026-12-25, approved before Batch B)
- **Every example** now uses `claude-opus-5-6`; comparisons use `claude-sonnet-5-6`.
  Mentions of 5.5 remain only where a lesson compares versions, or where only 5.5 has a
  feature (fast mode on the Claude API).
- **Lessons updated for 5.6 behavior:**
  - 30-day data retention note in the Messages API lesson.
  - `model_context_window_exceeded` and `schema_enforcement_failed` added to the
    stop-reason tables (lesson and cheat sheet).
  - The thinking-summary timing note in the streaming and reasoning lessons.
  - Fast mode availability in the cost lesson.
  - A changelog entry.
- **Structured outputs:** `parse()` can raise a validation error when output doesn't match
  the schema. Track 2 scripts that loop now retry once, then record the failure instead of
  crashing. Track 1 explains it in a sentence; Track 3's structured-outputs lesson covers it.
- **Verified:** all 39 Track 3 and cheat-sheet blocks type-check and run against the mock;
  the Track 1 suites pass (pytest 20, Vitest 19); all Track 2 scripts type-check and run,
  including the new failure paths. SDKs stay at `anthropic` 2.25.0 and
  `@anthropic-ai/sdk` 1.25.0, still the latest releases.

### Phase 6, Batch A notes (Tracks 1–2)
- **Written in full (status `complete`):** Track 1 *Engineering foundations* (19 lessons
  in 4 modules) and Track 2 *LLM fundamentals* (9 lessons in 2 modules). Each follows the
  Phase 5 format: objectives, prerequisites, sources, `lastVerified: 2026-12-25`, an
  exercise with hint and solution, a 4-question quiz, and key takeaways. 28 new quizzes
  (40 in total).
- **How code was verified.** Every code block was extracted from the lessons and run:
  - Python with uv 0.14, ruff 0.17, ty 1.5 and pytest 9.2; pyright 1.1.414 for the LLM code.
  - TypeScript with `tsc --strict`, Node 26 and Vitest.
  - SQL on PostgreSQL 19 in Docker. The Docker lesson's Compose stack was run end to end.
  - Git outputs are real, from a script with fixed dates so commit hashes are stable.
  - AWS code ran against moto, and the IAM policy was validated there.
  - Shown outputs are real runs, except where the lesson labels them as examples.
- **LLM code was checked, not run live** (as in Phase 5). It type-checks against
  `anthropic` 2.25.0 and `@anthropic-ai/sdk` 1.25.0 and ran against a local mock of the
  Messages, token counting and Models APIs. No lesson shows a real model output. Offline
  scripts (cost model, sign test, failure tally, quote checker) show real output.
- **New models found while writing (decision for you, below).** The docs list Claude
  Opus 5.6 (`claude-opus-5-6`) and Claude Sonnet 5.6 (`claude-sonnet-5-6`) as the current
  Opus and Sonnet, released around 2026-12-21, at the same prices as 5.5. Opus 5.5 and
  Sonnet 5.5 are still active, so every example works. Batch A keeps `claude-opus-5-5` in
  code, matching Phase 5, but its descriptive content is current: the model landscape table,
  the effort-defaults table (Sonnet 5.6 can't turn thinking off; default effort `medium`),
  the context-window list, and a bake-off framed as "should we upgrade to 5.6?".
- **Pins and choices.**
  - Lessons install `typescript@6`, because typescript-eslint doesn't support TypeScript 7
    yet; the lesson explains why.
  - The webhooks lesson uses `httpx2`, Pydantic's continuation of httpx, which FastAPI's
    test client now uses; the async lesson notes that `httpx` code works unchanged.
- **Real bug found by testing:** an empty `HELPDESK_TOKEN=` in `.env` passed
  pydantic-settings validation. The secrets lesson now sets `env_ignore_empty=True` and
  explains why.
- **Fixes outside the lessons:**
  - Footer sources list: a footer-wide `ul { display: flex }` rule made it one row that
    overflowed at 390px on lessons with 5–6 sources. It now wraps; the desktop look is
    unchanged. All 141 lesson pages pass the mobile overflow check.
  - Prettier `--write` on `.prettierrc.json` and 3 Phase 5 quizzes (formatting and line
    endings only).
- **Checks:** `npm run verify` passes (0 errors, warnings or hints; 184 pages). All 40
  quizzes pass the quiz checker. The Phase 3 and 4 browser scripts pass.
- **Environment note:** testing started Docker Desktop, which auto-started unrelated
  `supabase_*` containers already on this machine. They were left alone. Every container
  and image created for testing was removed.

### Phase 5 notes (changes from this plan)
- **Written in full (status `complete`):** Track 0 *Start here* (overview plus 6 lessons)
  and the API essentials module (5 lessons). Each lesson has objectives, an exercise with
  a hint and solution, a 4-question quiz and key takeaways. These 11 lessons are the
  template for Phase 6 batches.
- **Track 0 has only small runnable examples** (two in-browser Python scripts: a study
  planner and a skills-gap ranker), because it's orientation, not code.
- **API code was checked, not run live.** All 35 Python and TypeScript blocks type-check
  (pyright, `tsc --strict`) against `anthropic` 2.25.0 and `@anthropic-ai/sdk` 1.25.0, and
  ran against a local mock of the Messages API. None ran against the real API, which
  costs credits. Model prices, the effort default and fallbacks carry `lastVerified:
  2026-12-25` and source links.
- **Credentials:** `ant auth login` first, then an `ANTHROPIC_API_KEY` from `.env`
  (with `.env.example`). Keys never appear in code. The setup lesson warns about Claude
  Code's `/login` switching to the Console sign-in.
- **Refusal fallbacks** (`fallbacks: "default"`, beta `server-side-fallback-2026-07-01`)
  are taught in the errors lesson. The earlier lessons leave them out to keep the first
  examples short.
- **Stubs:** 120 lesson stubs plus 37 overviews (12 tracks, 25 modules), generated from the
  curriculum, with title, objectives and an outline. Every planned lesson now has a page,
  so the sidebar shows all 14 tracks and `getStartHref()` goes to `/start-here/`.
- **Glossary:** 55 terms. The build now fails if a `related` id doesn't exist.
- **Reference:** a new index page. Written: Claude API cheat sheet, discovery questions,
  changelog. Stubs: prompting, RAG and evals cheat sheets, resources. Each is written with
  its track.
- **Fixes:** tables scroll inside their border on narrow screens, and their last (prose)
  column keeps 12rem. Expressive Code aliases Shiki's `elixir-heex` to `heex`, which removes
  a build warning on `md` blocks. The streaming lesson moved from `draft` to `complete`.

### Phase 4 notes (changes from this plan)
- **D3 decided: no Motion library.** Everything that moves is CSS: progress bars fill
  with a 600ms `scaleX` transition, cards lift on hover, and page changes use the native
  transitions from D1. Nothing needed spring physics or layout animation, so Motion
  (~30 kB) would only add weight. All motion turns off under `prefers-reduced-motion`.
- **D1 as planned.** `@view-transition { navigation: auto }` with three named groups:
  the header and sidebar stay put, and the main column fades out and rises in (220ms).
  Works in Chromium and Safari 18.2+. Firefox navigates without the animation.
- **Roadmap and landing don't use React.** The plan listed the Roadmap as a `client:load`
  island and progress rings as islands. Instead, both pages are rendered as static
  HTML, and one small script (`src/scripts/progress-dom.ts`, about 3 kB) reads the store
  and fills in counts, bars, rings and checks through `data-fp-*` attributes. Neither
  page loads React. The same script fills the sidebar checks, the right-rail module box,
  and the track and module overviews. `MarkComplete` and `Quiz` are still islands and
  write to the same store, which raises a `fde-path:progress` window event.
- **Roadmap filters are CSS only** (radio chips plus `:has()`), so they work without JS
  and with the keyboard. Module lists stay expanded on mobile because each one is short.
- **Reset progress** on the roadmap opens a native `<dialog>`, with Cancel first. It
  clears lesson ticks, quiz scores and checklist ticks, and other tabs update.
- **"Start here" uses a fallback until Track 0 exists** (`getStartHref()`): it goes to the
  first written lesson, or the roadmap if there is none. When you have progress, the
  landing CTA changes to "Continue: <next lesson>".
- **Planned lesson counts live in `src/lib/site.ts`**, so totals show 131 now and not
  only the pages that exist. Starlight's Hero, PageSidebar and Footer are overridden.
- Created early as fixtures: the `claude-api` track overview and the `api-essentials`
  module overview (`<TrackOverview />`, `<ModuleOverview />`). The temporary Phase 2
  home page `src/content/docs/index.mdx` was replaced by `src/pages/index.astro`.
- `[hidden]` gets `display: none !important` because component display rules were
  overriding it. ESLint allows `role="list"` on `ul`/`ol`, which Safari and VoiceOver
  need when list styling is removed.
- **JS weight:** every page preloads Starlight's Pagefind search UI (~95 kB) at idle;
  that's Starlight's default. Our own JS on `/` and `/roadmap/` is about 7 kB.

### Phase 3 notes (changes from this plan)
- **Markdown processor.** Astro 7 now uses Sätteri, not unified/remark, by default.
  The project keeps Sätteri (it's the default, and Starlight and Expressive Code support it). It adds
  `@astrojs/markdown-satteri` 0.5.1 (already installed under Astro) so it can register one plugin.
- **Mermaid** doesn't use `rehype-mermaid`: its inline-SVG output can't follow a theme
  toggle. `src/lib/mermaid-plugin.ts` is a small Sätteri plugin on `mermaid-isomorphic`
  3.1.0 (bundles mermaid 11.17.2, renders with Playwright's Chromium at build time). It writes a
  light and a dark SVG per diagram, and CSS shows the one for the current theme. A broken
  diagram fails the build and names the file and line.
- **Runnable examples live in files** under `src/examples/` and are imported with `?raw`.
  Sätteri removes two spaces of indentation from each continuation line of a multi-line
  JSX attribute, which breaks Python. Files also get type-checked and linted.
- **Islands hydrate on `client:idle`** (quiz, runners), not `client:visible`, so a click
  right after scrolling isn't lost before hydration. Heavy code still waits for a click:
  Sandpack (~620 kB) and Pyodide (~10 MB, jsDelivr CDN) load only on "Run".
- **Prev/next stays within a section**: `src/route-data.ts` (Starlight route middleware)
  stops lessons from linking into Reference and the other way round.
- **Contrast:** callout titles are blended 20% toward the strong text color (≥ 5.7:1 on
  their tint in both themes). Light-mode warning is now yellow-700 `#a16207` (4.71:1) so it
  reads apart from the orange accent.
- Created early as fixtures: `reference/glossary` (renders the glossary collection) and the
  `claude-api/api-essentials/messages-api` stub (target of the sample lesson's prerequisite).

### Phase 2 notes (changes from this plan)
- `eslint-plugin-jsx-a11y` doesn't support ESLint 10 yet, so the project uses its
  maintained fork **`eslint-plugin-jsx-a11y-x` 0.2.1**, which eslint-plugin-astro supports.
- **Sidebar** is built from `TRACKS` and `MODULES` in `src/lib/site.ts` so module groups
  get real labels. Tracks and modules with no pages are hidden until their stubs exist (Phase 5).
- **Theme toggle** is a light/dark button. It follows the OS until clicked; after a click
  the choice is saved (Starlight's `starlight-theme` key, so there's still no flash).
- Node is now 26.15.1 (installed with winget).
Versions checked on npm on 2026-12-25.

---

## 1. Blockers and decisions for you

### Blocker
- **Node.js upgrade needed.** This machine runs Node 22.23.2. Astro 7.5 and
  @astrojs/react need **≥ 22.23.4**. I recommend installing the current LTS,
  **Node 26.15.1**, and pinning it in `.nvmrc` and `package.json#engines`.
  This has to happen before Phase 2.

### Changes from PROMPT.md that need your approval
| # | PROMPT.md says | I propose | Why |
|---|---|---|---|
| D1 | Astro View Transitions | Native **cross-document View Transitions** (CSS `@view-transition`), no Astro `<ClientRouter />` | Starlight's scripts (sidebar, search, theme) expect full page loads. The native API animates page changes with zero JS. Browsers without support just navigate normally. |
| D2 | ⌘K command palette | **Restyle Starlight's built-in Pagefind search dialog**, which already opens with ⌘K / Ctrl+K | Same result with no extra dependency and a dialog that's already accessible |
| D3 | Motion for animation | **CSS transitions only for now.** Decide on Motion in Phase 4, only if the roadmap needs it. | Keeps the JS bundle small. Most motion here is hover, reveal, and page transitions. |
| D4 | Latest TypeScript | **TypeScript 6.0.3**, not 7.1 | `@astrojs/check` supports only TS ^5 or ^6 |
| D5 | List @astrojs/mdx and @astrojs/sitemap | **Don't install them separately** | Starlight already bundles MDX and sitemap support |
| D6 | Pyodide (optional) | **Include it.** Load it from the jsDelivr CDN at a pinned version, only after the first "Run" click. | Python is the main language of the curriculum. Pyodide is ~10 MB, so it must not load with the page. |

### Questions
1. **Site name.** ✅ Decided 2026-12-25: **FDE Path**.
2. **Production URL.** ✅ Decided 2026-12-25: use the placeholder
   **`https://fde-path.example.com`** (`example.com` is a reserved domain). It's set
   once in `astro.config.mjs` (`site`), so the real URL is a one-line change later.
3. **GitHub repo.** ✅ Decided 2026-12-25: skip it for now. What that means:
   - "Edit this page" links stay off (no `editLink` in the Starlight config) until a repo exists.
   - `lastUpdated` can't come from git, so it comes from frontmatter dates instead.
   - The footer leaves out the GitHub link.
   - Adding a repo later just means setting `editLink.baseUrl` and turning on git-based `lastUpdated`.
   - **2026-12-26:** a local git repository was created (branch `main`, no remote yet).
     `.gitattributes` keeps LF line endings. Edit links wait for a hosted remote, and
     dates stay in frontmatter until the history is worth using.
4. **Content volume.** ✅ Decided 2026-12-25: keep the full scope, **131 lessons and 9 reference pages**.
5. **Default model in code.** ✅ Decided 2026-12-25: move the site to **Claude Opus 5.6**
   (`claude-opus-5-6`), with Claude Sonnet 5.6 as the mid-tier comparison. See the
   migration notes under Phase 6.

---

## 2. Stack (latest stable, checked 2026-12-25)

Package manager: **npm 10** (already installed, so no extra tooling).

### Runtime and framework
| Package | Version | Why |
|---|---|---|
| astro | 7.5.3 | Framework, static output |
| @astrojs/starlight | 0.43.4 | Docs engine: sidebar, TOC, search, i18n-free English config, Expressive Code, sitemap. It's pre-1.0, so pin the exact version. |
| @astrojs/react | 7.1.11 | React islands only |
| react / react-dom | 19.3.1 | Island runtime |
| @astrojs/starlight-tailwind | 5.0.0 | Maps Tailwind tokens to Starlight's theme |
| tailwindcss / @tailwindcss/vite | 4.3.5 | Styling |
| @fontsource-variable/geist / geist-mono | 5.3.1 | Self-hosted variable fonts |
| lucide-react | 1.96.0 | Icons in islands. Astro components use inline SVG from the same set. |

### Content and rendering
| Package | Version | Why |
|---|---|---|
| zod | 4.6.7 | Frontmatter and data schemas. Comes through `astro/zod`, so it isn't a direct dependency. |
| @expressive-code/plugin-collapsible-sections | 0.44.4 | Folds long code samples |
| @expressive-code/plugin-line-numbers | 0.44.4 | Line numbers, used on demand per block |
| mermaid-isomorphic | 3.1.0 | Renders Mermaid to SVG at build time through a small Sätteri plugin (Phase 3: replaced rehype-mermaid, which can't follow the theme toggle). Needs **playwright** (1.66.1) with Chromium at build time. |
| astro-og-canvas | 0.13.3 | Builds an OpenGraph image for each page at build time |
| @astrojs/rss | 4.0.20 | RSS feed of new lessons |
| starlight-links-validator | 0.27.2 | Fails the build on broken internal links |

### Interactive islands
| Package | Version | Why |
|---|---|---|
| @codesandbox/sandpack-react | 2.20.0 | TS/JS playground |
| pyodide | 314.0.8 (via CDN) | In-browser Python runner. Not bundled. |
| radix-ui | 1.9.1 | Accessible primitives for the shadcn/ui components |
| shadcn (CLI) | 4.24.1 | Copies in only Button, Progress, RadioGroup, Tooltip, and Popover |
| class-variance-authority / clsx / tailwind-merge | 0.7.1 / 2.1.1 / 3.7.3 | Required by the shadcn components |

### Quality
| Package | Version |
|---|---|
| typescript | 6.0.3 (see D4) |
| @astrojs/check | 0.9.12 |
| eslint | 10.17.0 |
| eslint-plugin-astro | 3.2.3 |
| typescript-eslint | 8.77.0 |
| eslint-plugin-jsx-a11y | 6.10.2 |
| prettier / prettier-plugin-astro | 3.10.3 / 1.1.2 |
| vitest | 5.1.2 |
| @playwright/test | 1.66.1 (also provides Chromium for Mermaid) |
| @axe-core/playwright | 4.14.1 (added in Phase 7, checked on npm 2026-12-26) |
| lighthouse | 13.9.1, run with `npx` for the Phase 7 audit; not a project dependency |

Deployment: `astro build` outputs a static `dist/` for Vercel, Netlify, or
Cloudflare Pages. No adapter is needed.

---

## 3. Folder structure

```
forward-deployed-ai-engineer/
├─ astro.config.mjs          # Starlight config: sidebar, Sätteri + Mermaid plugin, integrations
├─ src/
│  ├─ content.config.ts      # docs, glossary, and quizzes collections (Zod schemas)
│  ├─ content/
│  │  ├─ docs/               # all MDX pages; folder structure = URL structure
│  │  │  ├─ start-here/
│  │  │  ├─ foundations/<module>/<lesson>.mdx
│  │  │  ├─ …one folder per track…
│  │  │  └─ reference/
│  │  ├─ glossary/terms.yaml # one source for GlossaryTerm tooltips and the glossary page
│  │  └─ quizzes/<lesson-id>.yaml
│  ├─ components/
│  │  ├─ mdx/                # zero-JS Astro components used in lessons
│  │  ├─ islands/            # React islands (Quiz, MarkComplete, Roadmap, Playground, PyRunner…)
│  │  ├─ overrides/          # Starlight overrides (PageTitle, Header, Footer, Pagination, Head)
│  │  ├─ landing/            # landing page sections
│  │  └─ ui/                 # shadcn/ui components (islands only)
│  ├─ lib/
│  │  ├─ curriculum.ts       # builds the track → module → lesson tree from the collection
│  │  ├─ progress.ts         # localStorage store shared across islands
│  │  └─ remark-reading-time.ts
│  ├─ pages/
│  │  ├─ index.astro         # landing page (plain Astro page, not Starlight)
│  │  ├─ roadmap.astro
│  │  ├─ rss.xml.ts
│  │  └─ og/[...slug].ts     # OpenGraph images
│  ├─ styles/
│  │  ├─ tokens.css          # design tokens (colors, type, spacing, radius)
│  │  └─ global.css          # Tailwind entry and Starlight theme mapping
│  └─ assets/                # images processed by astro:assets
├─ public/                   # favicon, robots.txt
├─ tests/
│  ├─ unit/                  # Vitest: curriculum, progress store, schemas
│  └─ e2e/                   # Playwright: smoke, navigation, search, progress, a11y
├─ .nvmrc
├─ PROMPT.md
├─ PLAN.md
└─ README.md
```

**URL scheme:** `/<track>/<module>/<lesson>/`, with no numbers in slugs.
For example, `/claude-api/api-essentials/streaming/`. Order comes from
`sidebar.order` in frontmatter, so lessons can be reordered without breaking URLs.
Tracks 0, 11, 12, and 13 have no modules: `/start-here/what-is-an-fde/`.

---

## 4. Content schema

### `docs` collection (extends Starlight's `docsSchema`)
| Field | Type | Required | Notes |
|---|---|---|---|
| title, description | string | yes | Starlight built-ins. Also used for SEO and OpenGraph images. |
| type | `track` \| `module` \| `lesson` \| `case-study` \| `capstone` \| `reference` | yes (default `lesson`) | Controls which layout parts appear |
| level | `beginner` \| `intermediate` \| `advanced` | lessons | Shown as a badge with 1–3 dots, so it doesn't rely on color |
| estimatedTime | number (minutes) | lessons | Time including exercises. Reading time is computed separately. |
| prerequisites | lesson IDs[] | no | Build fails if an ID doesn't exist |
| objectives | string[] (2–5) | lessons | Shown at the top of the lesson |
| tags | string[] | no | |
| lastUpdated | date | lessons | Set in frontmatter for now, since there's no repo. Switches to git-based dates once a repo exists. |
| lastVerified | date | if `sources` is set | For fast-changing content (models, pricing, SDKs) |
| sources | `{label, url}[]` | no | Links to official docs, shown with `lastVerified` |
| status | `stub` \| `draft` \| `complete` | yes (default `stub`) | Stubs get a "Coming soon" badge and don't count toward progress |
| track / module | derived | — | From the folder path, so it isn't written by hand |

### `glossary` collection (YAML)
`term`, `slug`, `short` (≤ 160 chars, used in the tooltip), `long` (Markdown),
`related` (slugs).

### `quizzes` collection (YAML, one file per lesson)
`questions[]`: `prompt`, `options[]`, `answer` (index), `explanation`.
Storing quizzes as data means Zod validates them. MDX props wouldn't be validated.

### Progress (localStorage)
Key `fde-path:progress:v1` → `{ lessons: { [id]: completedAtISO }, quizzes: { [id]: bestScore } }`.
The key is versioned so it can be migrated later. Tabs stay in sync through the
`storage` event. Module and track percentages are computed from the lesson list
generated at build time.

---

## 5. Navigation tree (131 lessons and 9 reference pages)

Every track and module also has an overview page (`type: track` or `type: module`).

**0. Start here** `/start-here/`: 6 lessons
- How to use this wiki
- What is a Forward Deployed AI Engineer?
- FDE vs SWE, solutions engineer, and ML engineer
- A day in the life
- The FDE skills matrix
- Choose your learning path (from SWE / data / solutions roles)

**1. Engineering foundations** `/foundations/`: 19 lessons
- *Production Python*: project setup and tooling · typing and Pydantic · async Python · testing with pytest · packaging and CLIs
- *Production TypeScript*: Node and TS setup · types and Zod · async and streams · testing with Vitest
- *APIs and integration*: HTTP and REST · webhooks · auth: OAuth and API keys · retries, rate limits, and idempotency · integrating with SaaS systems
- *Data and infrastructure*: SQL and Postgres · Docker basics · Git workflows · cloud basics · secrets and configuration

**2. LLM fundamentals** `/llm-fundamentals/`: 9 lessons
- *How LLMs work*: tokens and tokenization · context windows · sampling and temperature · reasoning and extended thinking · limits and failure modes
- *Choosing models*: the model landscape · cost and latency trade-offs · benchmarks vs your own data · multimodal inputs

**3. Building with the Claude API** `/claude-api/`: 15 lessons
- *API essentials* ← **Phase 5 reference module**: setup and authentication · the Messages API · system prompts · streaming · errors and rate limits
- *Tool use*: defining tools · the tool-use loop · parallel tool calls · structured outputs · Anthropic-hosted tools
- *Optimizing*: prompt caching · batch processing · token counting and cost · vision and PDFs · choosing between Opus, Sonnet, and Haiku

**4. Prompt and context engineering** `/prompt-engineering/`: 9 lessons
- *Prompting patterns*: clear instructions · examples and few-shot · structuring with XML tags · letting the model think · prompt templates
- *Context engineering*: what goes in the context · long-context strategies · memory and summarization · prompt versioning

**5. Retrieval and RAG** `/rag/`: 11 lessons
- *Retrieval basics*: when to use RAG · chunking · embeddings · vector databases with pgvector
- *Better retrieval*: hybrid search · reranking · contextual retrieval · query rewriting
- *Evaluating RAG*: retrieval metrics · answer quality · RAG in production

**6. Agents** `/agents/`: 12 lessons
- *Agent fundamentals*: workflows vs agents · the agent loop · tool design · planning and reflection
- *Model Context Protocol*: MCP concepts · building an MCP server · connecting MCP clients · MCP security
- *Claude Agent SDK*: introduction · subagents and multi-agent patterns · guardrails and permissions · human-in-the-loop

**7. Evals and quality** `/evals/`: 8 lessons
- *Eval foundations*: why evals matter · building eval sets · code-graded evals · LLM-as-judge
- *Eval operations*: regression testing in CI · red-teaming · measuring business impact · the eval tooling landscape

**8. Production and LLMOps** `/production/`: 8 lessons
- *Shipping*: architecture patterns · deployment options · CI/CD for AI apps · feature flags and rollouts
- *Operating*: observability and tracing · cost monitoring · caching and fallbacks · incident response

**9. Security, privacy, and compliance** `/security/`: 7 lessons
- *Threats*: prompt injection · data exfiltration and tool risks · jailbreaks and misuse
- *Data and compliance*: handling PII · access control · enterprise requirements (SOC 2, GDPR, data residency) · responsible AI

**10. Customer-facing craft** `/customer-craft/`: 11 lessons
- *Discovery and scoping*: running discovery calls · mapping workflows · scoping and requirements · defining success metrics
- *Proposing and building*: writing technical proposals · demos and PoCs · from pilot to production
- *Working with stakeholders*: stakeholder mapping · communicating trade-offs · handling ambiguity · handoff and enablement

**11. Case studies** `/case-studies/`: 4 pages
- Support-ticket triage agent · internal knowledge assistant · document-extraction pipeline · sales-ops copilot

**12. Capstone projects** `/capstones/`: 5 pages
- Overview and rubric · RAG knowledge assistant · MCP integration agent · eval harness · end-to-end customer pilot (simulated engagement)

**13. Career** `/career/`: 7 lessons
- Building an FDE portfolio · resume and applications · the interview process · AI system design · live coding · customer role-play · question bank

**Reference** `/reference/`: 9 pages
- Glossary · cheat sheets (Claude API, prompting, RAG, evals, discovery questions) · curated resources · changelog

**Other pages:** `/` landing page · `/roadmap/` · `/components/` showcase
(Phase 3, not shown in the sidebar) · 404.

---

## 6. Component inventory

Default to zero-JS Astro components. A React island is used only when the
component needs state.

### Starlight built-ins (restyled, not rebuilt)
| Component | Use |
|---|---|
| Tabs / TabItem | Python and TypeScript tabs. `syncKey="lang"` keeps the chosen language across the whole site. |
| Steps | Numbered procedures |
| Card / CardGrid / LinkCard | Track and module overviews |
| Badge, FileTree, Icon | Inline metadata, project layouts |
| Search dialog | ⌘K search (D2) |
| Pagination | Prev/next links (restyled with an override) |

### Custom Astro components (zero JS unless noted)
| Component | Notes |
|---|---|
| Callout | Variants: `note`, `tip`, `warning`, `in-the-field`, `interview-angle`. Each has an icon and a label, not just a color. |
| Accordion | Native `<details>`/`<summary>` |
| Exercise | Task, optional hints, and a solution reveal using `<details>` |
| KeyTakeaways | Summary box at the end of a lesson |
| GlossaryTerm | Tooltip using the HTML Popover API and CSS anchor positioning, with a fallback. Reads from the `glossary` collection. |
| Checklist | Native checkboxes with a small inline `<script>` that saves their state. No React. |
| LessonHeader (PageTitle override) | Breadcrumbs, level badge, reading time, estimated time, prerequisites, objectives, status badge |
| LessonFooter | "Mark as complete" (island), sources and `lastVerified`, prev/next |
| Mermaid | No component: ` ```mermaid ` blocks are rendered at build time. Light and dark SVGs are both generated and swapped with CSS. |

### React islands
| Island | Loaded | Notes |
|---|---|---|
| Quiz | `client:visible` | Multiple choice with per-question explanations. Saves the best score. Uses RadioGroup and Button. |
| MarkComplete | `client:idle` | Toggle that writes to the progress store |
| ProgressRing / TrackProgress | `client:idle` | Shown on the landing page, track pages, and module pages |
| Roadmap | `client:load` (roadmap page only) | Rendered on the server for no-JS readers and SEO. Hydrates to show completion state. |
| Playground | `client:visible` | Sandpack. The editor and preview start only after the reader clicks "Run". |
| PyRunner | `client:visible` | Pyodide from the CDN, loaded on the first "Run". Shows stdout and errors. |

---

## 7. Design direction

**Personality:** a field manual. Precise and calm, high signal, with one warm
accent. Inspired by the Linear and Stripe docs, without copying either.

### Color tokens (WCAG contrast checked)
| Token | Light | Dark | Contrast on background |
|---|---|---|---|
| bg | `#FAFAF9` | `#0B0B0F` | — |
| surface | `#FFFFFF` | `#16161C` | — |
| text | `#18181B` | `#EDEDEF` | 16.96 / 16.80 ✓ AAA |
| text-muted | `#52525B` | `#A1A1AA` | 7.40 / 7.66 ✓ AAA |
| accent (links, focus, CTA) | `#C2410C` | `#FB923C` | 4.96 / 8.68 ✓ AA |
| on-accent (button text) | `#FFFFFF` | `#0B0B0F` | 5.18 / 8.68 ✓ AA |
| border (decorative) | `#E4E4E7` | `#27272A` | Decorative only |
| border-control (inputs) | ≥ 3:1 against bg | ≥ 3:1 against bg | Exact value set in Phase 2 |

Callouts: note = blue, tip = green, warning = amber, in-the-field = accent,
interview-angle = violet. Each also has its own icon and label. Final shades get
checked for contrast in Phase 2.

### Typography
- Geist Sans for UI and body text, Geist Mono for code
- Scale (1.25 ratio): 13 · 14 · **17 (body)** · 21 · 26 · 33 · 41 · 52 (hero)
- Body line height 1.7, headings 1.2. Content max width 70ch. Code 14.5px.

### Spacing, shape, motion
- 4px base: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96
- Radius: 6px for controls, 10px for cards. Borders define surfaces, with almost no shadows.
- Motion: 150–200ms ease-out for hover and reveal, plus native page transitions (D1).
  All of it is turned off under `prefers-reduced-motion`.

### Wireframes

**Landing page `/`**
```
┌──────────────────────────────────────────────────────────────┐
│ ◆ FDE Path     Tracks  Roadmap  Reference      [⌘K Search] ☾ │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│   Become a Forward Deployed AI Engineer.                     │
│   Ship production AI with customers, from discovery          │
│   to deployment. Free, hands-on, and up to date.             │
│                                                              │
│   [ Start here → ]   [ View the roadmap ]                    │
│                                                              │
│   ○───○───○───●───○───○───○  (mini roadmap, your progress)   │
├──────────────────────────────────────────────────────────────┤
│  What you'll be able to do                                   │
│  [Build agents] [Ship RAG] [Run evals] [Lead discovery]      │
├──────────────────────────────────────────────────────────────┤
│  Tracks                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐         │
│  │ 01 Found.│ │ 02 LLMs  │ │ 03 Claude│ │ 04 Prompt│  …      │
│  │ 19 lessons│ │ 9 lessons│ │ API  15  │ │ 9 lessons│         │
│  │ ▓▓▓░░ 40%│ │ ░░░░░ 0% │ │ ░░░░░ 0% │ │ ░░░░░ 0% │         │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘         │
├──────────────────────────────────────────────────────────────┤
│  How each lesson works: Learn → Code → Practice → Quiz       │
├──────────────────────────────────────────────────────────────┤
│  Footer: tracks · reference · RSS                            │
└──────────────────────────────────────────────────────────────┘
```

**Roadmap `/roadmap/`**
```
┌──────────────────────────────────────────────────────────────┐
│ Header                                                       │
├──────────────────────────────────────────────────────────────┤
│ Roadmap                       Overall: ▓▓▓░░░░░░░ 27%        │
│ Filter: [All] [Engineering] [AI] [Customer] [Career]         │
│                                                              │
│  ● Start here ✓                                              │
│  │                                                           │
│  ● Foundations ──┬─ ✓ Production Python                      │
│  │               ├─ ◐ Production TypeScript (2/4)            │
│  │               ├─ ○ APIs and integration                   │
│  │               └─ ○ Data and infrastructure                │
│  ● LLM fundamentals ─┬─ ○ How LLMs work                      │
│  │                   └─ ○ Choosing models                    │
│  ○ Claude API …                                              │
│  ⋮                                                           │
│  ○ Capstones → ○ Career                                      │
│                                                              │
│ Legend: ✓ done   ◐ in progress   ○ not started   ◌ coming soon │
└──────────────────────────────────────────────────────────────┘
```
On mobile it becomes one vertical timeline, and module lists collapse.

**Lesson page (desktop)**
```
┌──────────────────────────────────────────────────────────────────────┐
│ Header: logo · tracks · roadmap · reference · ⌘K · theme             │
├────────────────┬───────────────────────────────────┬─────────────────┤
│ Sidebar        │ Claude API › API essentials        │ On this page    │
│ ▸ Start here   │                                   │  Overview       │
│ ▸ Foundations  │ Streaming                         │  How it works   │
│ ▾ Claude API   │ [Intermediate ●●○] 9 min read ·   │  Python         │
│   ▾ API ess.   │ ~35 min with exercises            │  TypeScript     │
│     ✓ Setup    │ Prereqs: The Messages API         │  Exercise       │
│     ✓ Messages │ ┌───────────────────────────────┐ │  Quiz           │
│     ● Streaming│ │ You'll learn to: …            │ │                 │
│     ○ Errors   │ └───────────────────────────────┘ │ Module progress │
│   ▸ Tool use   │                                   │ ▓▓▓░░ 3/5       │
│ ▸ Prompting    │ Body text, 70ch …                 │                 │
│ …              │ [Python | TypeScript]  code block │                 │
│                │ ┌ In the field ─────────────────┐ │                 │
│                │ └───────────────────────────────┘ │                 │
│                │ Exercise ▸ Show solution          │                 │
│                │ Quiz (3 questions)                │                 │
│                │ ┌ Key takeaways ────────────────┐ │                 │
│                │ └───────────────────────────────┘ │                 │
│                │ Sources · last verified 2026-12   │                 │
│                │ [✓ Mark as complete]              │                 │
│                │ ← Messages API     Errors →       │                 │
└────────────────┴───────────────────────────────────┴─────────────────┘
```
Tablet: the TOC folds into an "On this page" dropdown above the content.
Mobile: the sidebar moves into a menu drawer, the TOC is a dropdown, and code
blocks scroll horizontally.

---

## 8. Risks

| Risk | Mitigation |
|---|---|
| Starlight is pre-1.0 (0.43). Upgrades can break component overrides. | Pin exact versions, keep overrides small, and cover them with Playwright smoke tests |
| Mermaid rendering needs Chromium at build time, which slows builds | Reuse Playwright's Chromium. Document `npx playwright install chromium` for CI. |
| Expressive Code may handle ` ```mermaid ` blocks before the Mermaid plugin does | Resolved in Phase 3: the plugin runs on mdast, before Expressive Code sees code blocks. |
| 131 lessons is a lot of content to write and verify | Phase 6 batches. Stubs keep navigation complete in the meantime. Trimming is possible (question 4). |
| Model names, pricing, and SDK APIs change fast | `sources` and `lastVerified` fields, plus a changelog page |
| Pyodide is a ~10 MB download | Load it only on the first "Run" click, and say how big it is in the button |

---

## Phase 1 summary
- **Built:** this plan. No code.
- **Decisions:** stack above, D1–D6.
- **Known issues:** Node needs upgrading (≥ 22.23.4, ideally 26 LTS).
- **Next:** once you approve (and answer the questions in §1), Phase 2 starts:
  Foundation.
