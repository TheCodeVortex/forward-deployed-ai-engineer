// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import starlightLinksValidator from 'starlight-links-validator';

import { satteri } from '@astrojs/markdown-satteri';
import { mermaidPlugin } from './src/lib/mermaid-plugin.ts';
import { SITE } from './src/lib/site.ts';
import { buildSidebar } from './src/lib/sidebar.ts';

export default defineConfig({
  site: SITE.url,
  trailingSlash: 'always',
  markdown: {
    // Renders ```mermaid blocks to light and dark SVGs at build time.
    processor: satteri({ mdastPlugins: [mermaidPlugin] }),
  },
  integrations: [
    starlight({
      title: SITE.name,
      description: SITE.description,
      favicon: '/favicon.svg',
      // No repo yet (PLAN.md §1, question 3): no edit links, no git-based dates,
      // no social links. lastUpdated comes from frontmatter.
      lastUpdated: false,
      credits: false,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      head: [
        {
          tag: 'link',
          attrs: {
            rel: 'alternate',
            type: 'application/rss+xml',
            title: `${SITE.name}: new lessons`,
            href: '/rss.xml',
          },
        },
      ],
      plugins: [
        // Fails the build on a broken link or #anchor in page content. Targets that
        // aren't Starlight pages (the landing page, roadmap, downloads, feed) are
        // checked after the build by scripts/check-links.mjs.
        starlightLinksValidator({
          components: [['LinkCard', 'href']],
          exclude: ['/', '/roadmap/', '/roadmap/#*', '/downloads/**', '/rss.xml'],
        }),
      ],
      customCss: [
        '@fontsource-variable/geist',
        '@fontsource-variable/geist-mono',
        './src/styles/global.css',
        './src/styles/components.css',
        './src/styles/progress.css',
      ],
      components: {
        Header: './src/components/overrides/Header.astro',
        SiteTitle: './src/components/overrides/SiteTitle.astro',
        ThemeSelect: './src/components/overrides/ThemeSelect.astro',
        PageTitle: './src/components/overrides/PageTitle.astro',
        Footer: './src/components/overrides/Footer.astro',
        Hero: './src/components/overrides/Hero.astro',
        PageSidebar: './src/components/overrides/PageSidebar.astro',
        MobileMenuFooter: './src/components/overrides/MobileMenuFooter.astro',
      },
      // Expressive Code options live in ec.config.mjs.
      sidebar: buildSidebar(),
      routeMiddleware: './src/route-data.ts',
    }),
    react(),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Sandpack (~620 kB) is its own chunk, fetched only when a reader clicks
      // "Run in playground". Everything that loads with a page stays far below this.
      chunkSizeWarningLimit: 700,
    },
  },
});
