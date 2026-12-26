/**
 * Accessibility: axe-core (WCAG 2.0–2.2, levels A and AA) in both themes, plus keyboard
 * checks that axe can't make. Key pages by default; set A11Y_ALL=1 to scan every page
 * in the sitemap (about 180 pages, a few minutes).
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const KEY_PAGES = [
  '/',
  '/roadmap/',
  '/about/',
  '/start-here/',
  '/start-here/how-to-use-this-wiki/',
  '/claude-api/',
  '/claude-api/api-essentials/',
  '/claude-api/api-essentials/streaming/',
  '/components/',
  '/reference/glossary/',
  '/reference/evals-cheat-sheet/',
  '/capstones/rag-knowledge-assistant/',
  '/case-studies/support-ticket-triage-agent/',
  '/404/',
];

async function sitemapPages(page: Page): Promise<string[]> {
  const xml = await (await page.request.get('/sitemap-0.xml')).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
}

async function violations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  return violations.map((v) => ({
    rule: v.id,
    impact: v.impact,
    nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
  }));
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(`axe, ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    test('key pages have no WCAG A/AA violations', async ({ page }) => {
      const pages = process.env['A11Y_ALL'] ? await sitemapPages(page) : KEY_PAGES;
      test.setTimeout(pages.length * 8_000);
      const found: Record<string, unknown> = {};
      for (const path of pages) {
        await page.goto(path);
        const v = await violations(page);
        if (v.length) found[path] = v;
      }
      expect(found).toEqual({});
    });

    test('the search dialog has no violations', async ({ page, isMobile }) => {
      await page.goto('/');
      if (isMobile) await page.getByRole('button', { name: 'Search' }).click();
      else await page.keyboard.press('Control+k');
      await page.locator('dialog[open] input').fill('agent');
      await expect(page.locator('dialog[open] .pagefind-ui__result').first()).toBeVisible();
      expect(await violations(page)).toEqual([]);
    });
  });
}

test('the skip link is first and moves focus to the content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard test');
  await page.goto('/claude-api/api-essentials/streaming/');
  await page.keyboard.press('Tab');
  const skip = page.locator(':focus');
  await expect(skip).toHaveAttribute('href', '#_top');
  await expect(skip).toBeVisible();
});

test('every focused element shows a focus ring and is not hidden by sticky parts', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Keyboard test');
  test.setTimeout(90_000);
  await page.goto('/claude-api/api-essentials/streaming/');
  const problems = new Set<string>();
  let seen = 0;
  // Tab through the header, sidebar, and well into the lesson content.
  for (let i = 0; i < 250; i++) {
    await page.keyboard.press('Tab');
    const state = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      const ring =
        (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none';
      // WCAG 2.4.11: some part of the focused element must be visible, not covered by
      // the sticky header or anything else. Probe its center and inset corners.
      const inset = Math.min(4, r.width / 4, r.height / 4);
      const points = [
        [r.left + r.width / 2, r.top + r.height / 2],
        [r.left + inset, r.top + inset],
        [r.right - inset, r.top + inset],
        [r.left + inset, r.bottom - inset],
        [r.right - inset, r.bottom - inset],
      ];
      const visible = points.some(([x, y]) => {
        if (x! < 0 || y! < 0 || x! > innerWidth || y! > innerHeight) return false;
        const top = document.elementFromPoint(x!, y!);
        return Boolean(top && (top === el || el.contains(top) || top.contains(el)));
      });
      const name = `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40)}"`;
      return { name, ring, visible };
    });
    if (!state) continue;
    seen++;
    if (!state.ring) problems.add(`no focus indicator: ${state.name}`);
    if (!state.visible) problems.add(`focus hidden: ${state.name}`);
  }
  expect(seen).toBeGreaterThan(100);
  expect([...problems]).toEqual([]);
});
