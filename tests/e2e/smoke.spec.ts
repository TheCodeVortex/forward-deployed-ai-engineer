/**
 * Smoke tests: the main pages load, navigation, search, theme, progress, the quiz,
 * the 404 page, and the files crawlers and feed readers fetch.
 */
import { expect, test, type Page } from '@playwright/test';

const LESSON = '/claude-api/api-essentials/streaming/';

/** Fails the test on any console error or uncaught exception on the page. */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

/** Islands hydrate at idle; Astro drops the `ssr` attribute once one is interactive. */
async function hydrated(page: Page, component: string) {
  await page.locator(`astro-island[component-url*="${component}"]:not([ssr])`).first().waitFor();
}

test.describe('pages', () => {
  for (const path of [
    '/',
    '/roadmap/',
    '/about/',
    '/start-here/',
    '/claude-api/',
    '/claude-api/api-essentials/',
    LESSON,
    '/reference/glossary/',
    '/capstones/eval-harness/',
  ]) {
    test(`${path} loads without errors or sideways scrolling`, async ({ page }) => {
      const errors = watchErrors(page);
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('main')).toHaveCount(1);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }
});

test('landing "Start here" leads to Track 0', async ({ page }) => {
  await page.goto('/');
  await page.locator('.fp-hero a[data-fp-continue]').click();
  await expect(page).toHaveURL(/\/start-here\/$/);
  await expect(page.locator('h1')).toContainText('Start here');
});

test('a lesson has its parts: breadcrumbs, level, objectives, takeaways, quiz, pagination', async ({
  page,
}) => {
  await page.goto(LESSON);
  await expect(page.getByRole('navigation', { name: /breadcrumb/i })).toBeVisible();
  await expect(
    page
      .locator('main')
      .getByText(/beginner|intermediate|advanced/i)
      .first(),
  ).toBeVisible();
  await expect(page.getByRole('region', { name: 'Learning objectives' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Key takeaways' })).toBeVisible();
  await expect(page.locator('.fp-quiz')).toBeVisible();
  await expect(page.locator('.pagination-links a').first()).toBeVisible();
});

test('mark as complete persists and counts on the roadmap', async ({ page }) => {
  await page.goto(LESSON);
  await hydrated(page, 'MarkComplete');
  await page.getByRole('button', { name: 'Mark as complete' }).click();
  await expect(page.getByRole('button', { name: 'Completed' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Completed' })).toBeVisible();
  await page.goto('/roadmap/');
  await expect(page.locator('.fp-rm-summary__num')).toHaveText('1');
});

test('the quiz gives feedback and saves the score', async ({ page }) => {
  await page.goto(LESSON);
  await hydrated(page, 'Quiz');
  const quiz = page.locator('.fp-quiz').first();
  const questions = quiz.locator('.fp-quiz__question');
  const count = await questions.count();
  for (let i = 0; i < count; i++) {
    await questions.nth(i).getByRole('radio').first().click();
    await questions.nth(i).getByRole('button', { name: /check/i }).click();
  }
  await expect(quiz.locator('.fp-quiz__verdict')).toHaveCount(count);
  const stored = await page.evaluate(() => localStorage.getItem('fde-path:progress:v1'));
  expect(stored).toContain('"quizzes":{"claude-api/api-essentials/streaming"');
});

test('search finds lessons from the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones open search from the button; the shortcut is a desktop feature.');
  await page.goto('/');
  await page.keyboard.press('Control+k');
  const input = page.locator('dialog[open] input');
  await expect(input).toBeFocused();
  await input.fill('prompt caching');
  await expect(page.locator('dialog[open] .pagefind-ui__result').first()).toBeVisible();
});

test('the theme toggle switches, persists, and applies before paint', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  // One toggle shows at each width: in the header row, or in the header's mobile slot.
  const toggle = page
    .getByRole('button', { name: 'Switch to light theme' })
    .filter({ visible: true });
  await expect(toggle).toHaveCount(1);
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  // The saved choice is applied by an inline script before the page renders.
  const atFirstParse = page
    .waitForEvent('domcontentloaded')
    .then(() => page.evaluate(() => document.documentElement.dataset['theme']));
  await page.reload();
  expect(await atFirstParse).toBe('light');
});

test('the mobile menu opens and navigates', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The menu button only shows on small screens.');
  await page.goto(LESSON);
  await page.getByRole('button', { name: 'Menu' }).click();
  const sidebar = page.locator('#starlight__sidebar');
  await expect(sidebar).toBeVisible();
  // The menu also holds the main nav and the theme toggle.
  await expect(sidebar.getByRole('button', { name: /Switch to (light|dark) theme/ })).toBeVisible();
  await sidebar.locator('summary', { hasText: 'Reference' }).click();
  await sidebar.getByRole('link', { name: 'Glossary' }).click();
  await expect(page).toHaveURL(/\/reference\/glossary\/$/);
});

test('the footer credit leads to the about page and its contact links', async ({ page }) => {
  await page.goto(LESSON);
  const footer = page.locator('.site-footer');
  await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', /github\.com/);
  await footer.locator('.copy').getByRole('link').click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Get in touch' })).toBeVisible();
  // Starlight puts the footer inside <main>, so look in the page's own contact list.
  const contact = page.getByRole('region', { name: 'Get in touch' }).getByRole('list');
  await expect(contact.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute(
    'href',
    /linkedin\.com/,
  );
  await expect(contact.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
    'href',
    /github\.com/,
  );
  await expect(page.getByRole('link', { name: 'Start reading the wiki' })).toHaveAttribute(
    'href',
    /\/start-here\//,
  );
});

test('unknown pages get the designed 404', async ({ page }) => {
  const response = await page.goto('/no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('wrong turn');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});

test.describe('SEO files', () => {
  test('each page has a description, canonical URL, and OpenGraph image', async ({
    page,
    request,
  }) => {
    await page.goto(LESSON);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new RegExp(`${LESSON}$`),
    );
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    const png = await request.get(new URL(image!).pathname);
    expect(png.status()).toBe(200);
    expect(png.headers()['content-type']).toContain('image/png');
  });

  test('the feed, sitemap, and robots.txt are served', async ({ request }) => {
    const rss = await (await request.get('/rss.xml')).text();
    expect(rss).toContain('<rss');
    expect(rss.match(/<item>/g)).toHaveLength(50);
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    expect(sitemap).toContain('/claude-api/api-essentials/streaming/</loc>');
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toMatch(/^Sitemap: https:\/\/.+\/sitemap-index\.xml$/m);
  });
});
