/**
 * Estimates reading time from a page's raw MDX body.
 * Prose is read at ~230 words per minute; code is skimmed at ~40 lines per minute.
 * Imports, JSX tags, and front matter don't count.
 */
const WORDS_PER_MINUTE = 230;
const CODE_LINES_PER_MINUTE = 40;

export function readingTime(body: string | undefined): number {
  if (!body) return 1;

  let codeLines = 0;
  const prose = body
    // Fenced code blocks: count their lines, then drop them.
    .replace(/^([`~]{3,})[^\n]*\n([\s\S]*?)^\1\s*$/gm, (_m, _fence, code: string) => {
      codeLines += code.split('\n').filter((line) => line.trim() !== '').length;
      return ' ';
    })
    // ESM imports/exports and JSX comments.
    .replace(/^(import|export)\s.*$/gm, ' ')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ')
    // JSX/HTML tags (keep their text content).
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
    // Markdown punctuation that isn't words.
    .replace(/[#>*_`|[\]()-]/g, ' ');

  const words = prose.split(/\s+/).filter((w) => /\w/.test(w)).length;
  const minutes = words / WORDS_PER_MINUTE + codeLines / CODE_LINES_PER_MINUTE;
  return Math.max(1, Math.round(minutes));
}
