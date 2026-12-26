# Runnable examples

Code that lessons run with `<Playground>` (TypeScript/JavaScript) or `<PyRunner>`
(Python) lives here, one folder per lesson, and is imported raw:

```mdx
import parseSse from '~/examples/claude-api/api-essentials/streaming/parse-sse.ts?raw';

<Playground title="parse-sse.ts" code={parseSse} />
```

Why files instead of an inline template literal in the MDX: the MDX compiler
(Sätteri) removes two spaces of indentation from each continuation line of a
multi-line JSX attribute, which breaks Python and mangles formatting. Real files
also get type-checked, linted and formatted with the rest of the code.
