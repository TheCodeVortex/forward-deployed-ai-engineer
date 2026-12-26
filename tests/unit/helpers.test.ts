import { describe, expect, it } from 'vitest';

import { clamp, ogImagePath, ogKey } from '~/lib/og';
import { readingTime } from '~/lib/reading-time';

describe('readingTime', () => {
  it('is at least one minute', () => {
    expect(readingTime(undefined)).toBe(1);
    expect(readingTime('Short page.')).toBe(1);
  });

  it('reads prose at about 230 words a minute', () => {
    expect(readingTime('word '.repeat(2300))).toBe(10);
  });

  it('counts code by lines and ignores imports and tags', () => {
    const code = Array.from({ length: 80 }, (_, i) => `print(${i})`).join('\n');
    const body = [
      "import { Callout } from '~/components/mdx';",
      '<Callout type="tip">',
      '```python',
      code,
      '```',
      '</Callout>',
    ].join('\n');
    // 80 code lines at 40 a minute; the import and tags add no words.
    expect(readingTime(body)).toBe(2);
  });
});

describe('OpenGraph helpers', () => {
  it('maps URL paths to image keys', () => {
    expect(ogKey('/')).toBe('index');
    expect(ogKey('/claude-api/api-essentials/streaming/')).toBe(
      'claude-api/api-essentials/streaming',
    );
    expect(ogImagePath('roadmap')).toBe('/og/roadmap.png');
  });

  it('shortens long text at a word boundary', () => {
    expect(clamp('short', 10)).toBe('short');
    const out = clamp('Read-only tools through MCP, one write that only proposes changes.', 40);
    expect(out).toBe('Read-only tools through MCP, one write…');
    expect(out.length).toBeLessThanOrEqual(40);
  });
});
