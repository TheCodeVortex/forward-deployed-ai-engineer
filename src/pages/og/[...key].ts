/**
 * /og/<page>.png: a 1200×630 OpenGraph image per page, rendered at build time with
 * astro-og-canvas (CanvasKit). Dark theme colors from src/styles/global.css.
 */
import { OGImageRoute } from 'astro-og-canvas';

import { clamp, getOgPages } from '~/lib/og';

const GEIST = './node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2';

export const { getStaticPaths, GET } = await OGImageRoute({
  pages: await getOgPages(),
  getImageOptions: (_key, page: { title: string; description: string }) => ({
    title: page.title,
    description: clamp(page.description, 200),
    logo: { path: './src/assets/og-wordmark.png', size: [240] },
    bgGradient: [
      [11, 11, 15],
      [22, 22, 28],
    ],
    border: { color: [251, 146, 60], width: 14, side: 'inline-start' },
    padding: 72,
    fonts: [GEIST],
    font: {
      title: {
        families: ['Geist'],
        weight: 'SemiBold',
        size: 68,
        lineHeight: 1.15,
        color: [237, 237, 239],
      },
      description: { families: ['Geist'], size: 34, lineHeight: 1.4, color: [201, 201, 207] },
    },
  }),
});
