/**
 * Web worker that runs Python with Pyodide, off the main thread so a long-running
 * snippet can't freeze the page (the host terminates the worker on timeout).
 * Pyodide loads from the jsDelivr CDN at a pinned version, on first use only.
 */
export const PYODIDE_VERSION = '314.0.8';
const INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

interface PyodideAPI {
  setStdout(options: { batched: (text: string) => void }): void;
  setStderr(options: { batched: (text: string) => void }): void;
  loadPackagesFromImports(code: string): Promise<unknown>;
  runPythonAsync(code: string): Promise<unknown>;
}

export type WorkerMessage =
  | { type: 'loaded' }
  | { type: 'stdout' | 'stderr'; text: string }
  | { type: 'done'; error?: string };

const post = (message: WorkerMessage) => self.postMessage(message);

let pyodide: Promise<PyodideAPI> | undefined;

function load(): Promise<PyodideAPI> {
  pyodide ??= (async () => {
    const mod = (await import(/* @vite-ignore */ `${INDEX_URL}pyodide.mjs`)) as {
      loadPyodide(options: { indexURL: string }): Promise<PyodideAPI>;
    };
    const py = await mod.loadPyodide({ indexURL: INDEX_URL });
    py.setStdout({ batched: (text) => post({ type: 'stdout', text }) });
    py.setStderr({ batched: (text) => post({ type: 'stderr', text }) });
    return py;
  })();
  return pyodide;
}

self.addEventListener('message', async (event: MessageEvent<{ type: 'run'; code: string }>) => {
  if (event.data.type !== 'run') return;
  try {
    const py = await load();
    post({ type: 'loaded' });
    await py.loadPackagesFromImports(event.data.code);
    await py.runPythonAsync(event.data.code);
    post({ type: 'done' });
  } catch (error) {
    post({ type: 'done', error: error instanceof Error ? error.message : String(error) });
  }
});
