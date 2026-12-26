#!/usr/bin/env node
/**
 * Link check for the built site (run `npm run build` first).
 *
 *   node scripts/check-links.mjs             internal links, assets, and #anchors in dist/
 *   node scripts/check-links.mjs --external  also requests every external link once
 *
 * Internal: every href/src that points into the site must resolve to a file in dist/,
 * page links must end in "/" (trailingSlash: 'always'), and every #fragment must match
 * an id on the target page. starlight-links-validator already checks links in page
 * content at build time; this also covers components, the landing page, the roadmap,
 * and assets.
 *
 * External: one request per unique URL (HEAD, then GET, since some hosts reject HEAD),
 * with a generic user agent, 6 at a time, 15 s timeout. Run it with `--use-system-ca`
 * (as `npm run check:links:external` does) so certificates trusted by the OS work.
 * Sites that block automated requests (401/403/429), and TLS or protocol errors, are
 * reported as "couldn't check", not as broken: check those by hand in a browser.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = 'dist';
const SITE = 'https://fde-path.example.com';
const external = process.argv.includes('--external');

if (!existsSync(DIST)) {
  console.error('dist/ not found: run `npm run build` first.');
  process.exit(2);
}

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

function htmlFiles(dir) {
  return readdirSync(dir, { recursive: true })
    .map((f) => join(dir, String(f)))
    .filter((f) => f.endsWith('.html') && statSync(f).isFile());
}

/** dist/a/b/index.html → /a/b/ ; dist/404.html → /404.html */
const urlOf = (file) => {
  const rel = '/' + relative(DIST, file).split(sep).join('/');
  return rel.endsWith('/index.html') ? rel.slice(0, -'index.html'.length) : rel;
};

const idCache = new Map();
function idsIn(file) {
  if (!idCache.has(file)) {
    const html = readFileSync(file, 'utf8');
    const ids = new Set([...html.matchAll(/\s(?:id|name)="([^"]+)"/g)].map((m) => decode(m[1])));
    idCache.set(file, ids);
  }
  return idCache.get(file);
}

/** The file a site path is served from, or undefined. */
function resolve(pathname) {
  const target = join(DIST, decodeURIComponent(pathname));
  if (pathname.endsWith('/')) {
    const index = join(target, 'index.html');
    return existsSync(index) ? index : undefined;
  }
  if (existsSync(target) && statSync(target).isFile()) return target;
  return undefined;
}

const problems = new Map(); // message → Set of pages
const note = (message, page) => {
  if (!problems.has(message)) problems.set(message, new Set());
  problems.get(message).add(page);
};
const externalLinks = new Map(); // url → Set of pages
let checked = 0;

for (const file of htmlFiles(DIST)) {
  const page = urlOf(file);
  const html = readFileSync(file, 'utf8');
  for (const match of html.matchAll(/<(a|link|img|script|source)\b[^>]*?\s(href|src)="([^"]*)"/g)) {
    const [, tag, , raw] = match;
    const value = decode(raw);
    if (!value || /^(mailto|tel|javascript|data):/.test(value)) continue;
    // Canonical and alternate links point at the production URL; check them as local paths.
    const url = new URL(value, SITE + page);
    if (url.origin !== SITE) {
      if (tag === 'a' && /^https?:$/.test(url.protocol)) {
        url.hash = '';
        if (!externalLinks.has(url.href)) externalLinks.set(url.href, new Set());
        externalLinks.get(url.href).add(page);
      }
      continue;
    }
    checked++;
    const target = resolve(url.pathname);
    if (!target) {
      const fixed = !url.pathname.endsWith('/') && resolve(url.pathname + '/');
      note(fixed ? `missing trailing slash: ${url.pathname}` : `not found: ${url.pathname}`, page);
      continue;
    }
    if (url.hash && url.hash !== '#' && target.endsWith('.html')) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (!idsIn(target).has(id)) note(`no #${id} on ${url.pathname}`, page);
    }
  }
}

console.log(`${checked} internal links checked: ${problems.size} problems`);
for (const [message, pages] of [...problems].sort()) {
  const list = [...pages].sort();
  console.log(
    `  ${message}  (on ${list.length} page${list.length > 1 ? 's' : ''}, e.g. ${list[0]})`,
  );
}

let externalBroken = 0;
if (external) {
  const results = await checkExternal([...externalLinks.keys()]);
  const broken = results.filter((r) => r.kind === 'broken');
  const blocked = results.filter((r) => r.kind === 'blocked');
  externalBroken = broken.length;
  console.log(
    `\n${results.length} external URLs: ${results.length - broken.length - blocked.length} OK, ${broken.length} broken, ${blocked.length} couldn't check`,
  );
  for (const r of broken)
    console.log(`  BROKEN ${r.status}  ${r.url}  (e.g. ${[...externalLinks.get(r.url)][0]})`);
  for (const r of blocked) console.log(`  BLOCKED ${r.status}  ${r.url}`);
} else {
  console.log(`(${externalLinks.size} external URLs not checked; pass --external)`);
}

process.exit(problems.size > 0 || externalBroken > 0 ? 1 : 0);

async function checkExternal(urls) {
  const headers = { 'user-agent': 'Mozilla/5.0 (compatible; site-link-check/1.0)', accept: '*/*' };
  // A dead host or an HTTP error is broken; anything else (bot blocking, rate limits,
  // TLS or protocol trouble on this machine, timeouts) is reported as "couldn't check".
  // 999 is LinkedIn's answer to any non-browser client.
  const DEAD = new Set(['ENOTFOUND', 'ECONNREFUSED', 'EAI_AGAIN']);
  const one = async (url) => {
    let status = 0;
    for (const method of ['HEAD', 'GET']) {
      try {
        const res = await fetch(url, {
          method,
          headers,
          redirect: 'follow',
          signal: AbortSignal.timeout(15_000),
        });
        status = res.status;
        await res.body?.cancel();
        if (res.ok) return { url, status, kind: 'ok' };
      } catch (error) {
        status = error.name === 'TimeoutError' ? 'timeout' : (error.cause?.code ?? error.name);
      }
    }
    const blocked =
      [401, 403, 429, 999].includes(status) || (typeof status === 'string' && !DEAD.has(status));
    return { url, status, kind: blocked ? 'blocked' : 'broken' };
  };
  const results = [];
  const queue = [...urls];
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (queue.length) results.push(await one(queue.shift()));
    }),
  );
  return results.sort((a, b) => a.url.localeCompare(b.url));
}
