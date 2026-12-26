/**
 * Unit tests (tests/unit). They run in plain Node without booting Astro: `astro:content`
 * is swapped for a small in-memory stand-in that each test fills with fixture entries.
 * Browser tests are in tests/e2e and run with Playwright (playwright.config.ts).
 */
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./src', import.meta.url)),
      'astro:content': fileURLToPath(
        new URL('./tests/unit/astro-content-stub.ts', import.meta.url),
      ),
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
