/**
 * TS/JS playground. Before activation the page shows the code as a normal (server-
 * rendered) code block plus a "Run" button; Sandpack loads only on click.
 */
import { LoaderCircle, Play } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { SandpackPredefinedTemplate } from '@codesandbox/sandpack-react';

import { Button } from '~/components/ui/button';

const SandpackRunner = lazy(() => import('./SandpackRunner'));

interface Props {
  files: Record<string, string>;
  template: SandpackPredefinedTemplate;
}

export default function Playground({ files, template }: Props) {
  const [active, setActive] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Once the live editor is up, hide the static copy of the code above it.
  useEffect(() => {
    if (!active) return;
    ref.current
      ?.closest('.fp-runner')
      ?.querySelector<HTMLElement>('[data-static-code]')
      ?.setAttribute('hidden', '');
  }, [active]);

  return (
    <div ref={ref}>
      {active ? (
        <Suspense
          fallback={
            <p className="fp-runner__status">
              <LoaderCircle className="animate-spin" aria-hidden="true" /> Loading the playground…
            </p>
          }
        >
          <div className="fp-runner__live">
            <SandpackRunner files={files} template={template} />
          </div>
        </Suspense>
      ) : (
        <div className="fp-runner__toolbar">
          <Button type="button" variant="primary" size="sm" onClick={() => setActive(true)}>
            <Play aria-hidden="true" /> Run in playground
          </Button>
          <span className="fp-runner__note">
            Edit and run it in your browser. Uses CodeSandbox&apos;s bundler.
          </span>
        </div>
      )}
    </div>
  );
}
