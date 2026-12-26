/**
 * In-browser Python runner (Pyodide in a web worker). The code is shown as a normal
 * server-rendered block first; Pyodide (~10 MB, cached by the browser) downloads only
 * on the first "Run". Readers can edit the code, run it again, and reset it.
 */
import { LoaderCircle, Pencil, Play, RotateCcw, Square } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '~/components/ui/button';

import type { WorkerMessage } from './py-worker';

const TIMEOUT_MS = 15_000;

type Status = 'idle' | 'loading' | 'running';
interface Line {
  stream: 'stdout' | 'stderr' | 'info';
  text: string;
}

export default function PyRunner({ code: initialCode }: { code: string }) {
  const [code, setCode] = useState(initialCode);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [lines, setLines] = useState<Line[] | undefined>();
  const worker = useRef<Worker | undefined>(undefined);
  const loaded = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => () => worker.current?.terminate(), []);

  // In edit mode the textarea replaces the static code block.
  useEffect(() => {
    const staticCode = root.current
      ?.closest('.fp-runner')
      ?.querySelector<HTMLElement>('[data-static-code]');
    if (staticCode) staticCode.hidden = editing;
  }, [editing]);

  function stop(message?: string) {
    clearTimeout(timer.current);
    worker.current?.terminate();
    worker.current = undefined;
    loaded.current = false;
    setStatus('idle');
    if (message) setLines((prev) => [...(prev ?? []), { stream: 'info', text: message }]);
  }

  function run() {
    setLines([]);
    if (!worker.current) {
      worker.current = new Worker(new URL('./py-worker.ts', import.meta.url), { type: 'module' });
      // The worker script itself failed to load or threw outside a run.
      worker.current.addEventListener('error', (event) => {
        event.preventDefault();
        stop(`Python couldn't start: ${event.message || 'check your connection and try again.'}`);
      });
      worker.current.addEventListener('message', (event: MessageEvent<WorkerMessage>) => {
        const msg = event.data;
        if (msg.type === 'loaded') {
          loaded.current = true;
          setStatus('running');
          // Only time the code itself, not the one-off download.
          clearTimeout(timer.current);
          timer.current = setTimeout(
            () => stop(`Stopped: the code ran longer than ${TIMEOUT_MS / 1000} seconds.`),
            TIMEOUT_MS,
          );
        } else if (msg.type === 'stdout' || msg.type === 'stderr') {
          setLines((prev) => [...(prev ?? []), { stream: msg.type, text: msg.text }]);
        } else if (msg.type === 'done') {
          clearTimeout(timer.current);
          setStatus('idle');
          const { error } = msg;
          if (error) setLines((prev) => [...(prev ?? []), { stream: 'stderr', text: error }]);
        }
      });
    }
    setStatus(loaded.current ? 'running' : 'loading');
    worker.current.postMessage({ type: 'run', code });
  }

  const busy = status !== 'idle';

  return (
    <div ref={root}>
      {editing && (
        <textarea
          className="fp-runner__editor"
          aria-label="Python code"
          value={code}
          spellCheck={false}
          rows={Math.min(24, Math.max(6, code.split('\n').length + 1))}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            // Tab inserts four spaces instead of leaving the editor (Esc then Tab leaves).
            if (e.key === 'Tab' && !e.shiftKey) {
              e.preventDefault();
              const el = e.currentTarget;
              const { selectionStart: start, selectionEnd: end } = el;
              const next = `${code.slice(0, start)}    ${code.slice(end)}`;
              setCode(next);
              requestAnimationFrame(() => el.setSelectionRange(start + 4, start + 4));
            } else if (e.key === 'Escape') {
              e.currentTarget.blur();
            }
          }}
        />
      )}

      <div className="fp-runner__toolbar">
        {busy ? (
          <Button type="button" variant="secondary" size="sm" onClick={() => stop('Stopped.')}>
            <Square aria-hidden="true" /> Stop
          </Button>
        ) : (
          <Button type="button" variant="primary" size="sm" onClick={run}>
            <Play aria-hidden="true" /> Run
          </Button>
        )}
        {!editing ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(true)}>
            <Pencil aria-hidden="true" /> Edit code
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={code === initialCode}
            onClick={() => setCode(initialCode)}
          >
            <RotateCcw aria-hidden="true" /> Reset
          </Button>
        )}
        <span className="fp-runner__note" aria-live="polite">
          {status === 'loading' && (
            <>
              <LoaderCircle className="animate-spin" aria-hidden="true" /> Downloading Python (about
              10 MB, once)…
            </>
          )}
          {status === 'running' && 'Running…'}
          {status === 'idle' &&
            !loaded.current &&
            'Runs in your browser. First run downloads Python (about 10 MB).'}
        </span>
      </div>

      {lines && (
        <div className="fp-runner__output" role="log" aria-label="Output">
          {lines.length === 0 && !busy ? (
            <span className="is-info">(no output)</span>
          ) : (
            lines.map((line, i) => (
              <span key={i} className={`is-${line.stream}`}>
                {line.text}
                {'\n'}
              </span>
            ))
          )}
        </div>
      )}
    </div>
  );
}
