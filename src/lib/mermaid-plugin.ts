/**
 * Renders ```mermaid code blocks to inline SVG at build time, twice: once with a
 * light theme and once with a dark one. CSS shows the one that matches the site's
 * data-theme, so diagrams follow the theme toggle, not just the OS setting.
 *
 * It is a Sätteri mdast plugin (Astro 7's default Markdown processor), so it runs
 * before Expressive Code turns code blocks into code frames. Rendering uses
 * Playwright's Chromium via mermaid-isomorphic. A diagram with a syntax error fails
 * the build, naming the file.
 *
 * Optional caption: ```mermaid title="How a stream flows"
 */
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

import type { SatteriProcessorOptions } from '@astrojs/markdown-satteri';
import { createMermaidRenderer, type RenderOptions } from 'mermaid-isomorphic';

const require = createRequire(import.meta.url);
/** Load Geist in the headless browser so text is measured with the font readers see. */
const fontCss = pathToFileURL(require.resolve('@fontsource-variable/geist/index.css'));

const FONT = "'Geist Variable', ui-sans-serif, system-ui, sans-serif";

const light: RenderOptions['mermaidConfig'] = {
  theme: 'base',
  fontFamily: FONT,
  themeVariables: {
    fontFamily: FONT,
    fontSize: '15px',
    background: '#fafaf9',
    primaryColor: '#ffffff',
    primaryTextColor: '#18181b',
    primaryBorderColor: '#a1a1aa',
    secondaryColor: '#fff7ed',
    secondaryBorderColor: '#c2410c',
    tertiaryColor: '#f4f4f5',
    tertiaryBorderColor: '#d4d4d8',
    lineColor: '#71717a',
    textColor: '#3f3f46',
    noteBkgColor: '#fff7ed',
    noteBorderColor: '#c2410c',
    noteTextColor: '#18181b',
    actorBkg: '#ffffff',
    actorBorder: '#a1a1aa',
    actorTextColor: '#18181b',
    signalColor: '#3f3f46',
    signalTextColor: '#18181b',
    labelBoxBkgColor: '#ffffff',
    clusterBkg: '#f4f4f5',
    clusterBorder: '#d4d4d8',
    edgeLabelBackground: '#fafaf9',
  },
};

const dark: RenderOptions['mermaidConfig'] = {
  theme: 'base',
  fontFamily: FONT,
  themeVariables: {
    darkMode: true,
    fontFamily: FONT,
    fontSize: '15px',
    background: '#0b0b0f',
    primaryColor: '#16161c',
    primaryTextColor: '#ededef',
    primaryBorderColor: '#52525b',
    secondaryColor: '#2a1408',
    secondaryBorderColor: '#fb923c',
    tertiaryColor: '#1e1e26',
    tertiaryBorderColor: '#3f3f46',
    lineColor: '#a1a1aa',
    textColor: '#c9c9cf',
    noteBkgColor: '#2a1408',
    noteBorderColor: '#fb923c',
    noteTextColor: '#ededef',
    actorBkg: '#16161c',
    actorBorder: '#52525b',
    actorTextColor: '#ededef',
    signalColor: '#c9c9cf',
    signalTextColor: '#ededef',
    labelBoxBkgColor: '#16161c',
    clusterBkg: '#16161c',
    clusterBorder: '#3f3f46',
    edgeLabelBackground: '#0b0b0f',
  },
};

const render = createMermaidRenderer();

function parseTitle(meta: string | null | undefined): string | undefined {
  return meta
    ?.match(/title=(?:"([^"]*)"|'([^']*)')/)
    ?.slice(1)
    .find(Boolean);
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Unique id prefixes: several diagrams, each in two themes, share one document. */
let counter = 0;

/** The fields of an mdast `code` node this plugin reads. */
interface MermaidCode {
  lang?: string | null | undefined;
  meta?: string | null | undefined;
  value: string;
  position?: { start: { line: number } } | undefined;
}

type MdastPlugins = NonNullable<SatteriProcessorOptions['mdastPlugins']>;

export const mermaidPlugin = {
  name: 'fde-path-mermaid',
  async code(node: MermaidCode, ctx: { fileURL: URL | undefined }) {
    if (node.lang !== 'mermaid') return;
    const id = `mmd${(counter++).toString(36)}`;
    const [[l], [d]] = await Promise.all([
      render([node.value], { mermaidConfig: light, prefix: `${id}-l`, css: fontCss }),
      render([node.value], { mermaidConfig: dark, prefix: `${id}-d`, css: fontCss }),
    ]);
    if (!l || !d || l.status === 'rejected' || d.status === 'rejected') {
      const reason = l?.status === 'rejected' ? l.reason : d?.status === 'rejected' ? d.reason : '';
      const where = ctx.fileURL?.pathname ?? 'unknown file';
      const line = node.position?.start.line;
      throw new Error(
        `Mermaid diagram in ${where}${line ? `:${line}` : ''} failed to render: ${String(reason)}`,
      );
    }
    const title = parseTitle(node.meta);
    const html =
      '<figure class="fp-mermaid not-content">' +
      `<div class="fp-mermaid__svg fp-mermaid__light">${l.value.svg}</div>` +
      `<div class="fp-mermaid__svg fp-mermaid__dark">${d.value.svg}</div>` +
      (title ? `<figcaption>${escapeHtml(title)}</figcaption>` : '') +
      '</figure>';
    // Raw HTML, with MDX expression parsing off: SVG <style> blocks contain braces.
    return { raw: html, mdxExpressions: false };
  },
} satisfies MdastPlugins[number];
