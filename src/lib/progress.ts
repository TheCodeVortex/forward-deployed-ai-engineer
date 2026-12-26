/**
 * Reader progress, stored in localStorage only (PLAN.md §4). No accounts, no server.
 *
 * Shape: { lessons: { [id]: completedAtISO }, quizzes: { [id]: bestScore 0–1 } }
 * The key is versioned so the shape can be migrated later.
 * Every island subscribes to the same store, and other tabs stay in sync through the
 * `storage` event.
 */
export const PROGRESS_KEY = 'fde-path:progress:v1';
/** Checklist ticks live under their own keys with this prefix (see Checklist.astro). */
export const CHECKLIST_PREFIX = 'fde-path:checklist:';
/** Fired on window after any change, in this tab or another. */
export const PROGRESS_EVENT = 'fde-path:progress';

export interface Progress {
  lessons: Record<string, string>;
  quizzes: Record<string, number>;
}

const empty = (): Progress => ({ lessons: {}, quizzes: {} });

let snapshot: Progress | undefined;
const listeners = new Set<() => void>();

function read(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return { lessons: parsed.lessons ?? {}, quizzes: parsed.quizzes ?? {} };
  } catch {
    return empty();
  }
}

function write(next: Progress): void {
  snapshot = next;
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    /* Storage full or unavailable: keep the in-memory state for this page. */
  }
  notify();
}

function notify(): void {
  listeners.forEach((listener) => listener());
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(PROGRESS_EVENT));
}

/** Current progress. Stable between changes, as useSyncExternalStore requires. */
export function getProgress(): Progress {
  snapshot ??= read();
  return snapshot;
}

/** Server render and first hydration pass: nothing is known about the reader yet. */
const SERVER_SNAPSHOT = empty();
export const getServerProgress = (): Progress => SERVER_SNAPSHOT;

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== PROGRESS_KEY) return;
    snapshot = read();
    notify();
  });
}

export function setLessonComplete(id: string, complete: boolean): void {
  const current = getProgress();
  const lessons = { ...current.lessons };
  if (complete) lessons[id] = new Date().toISOString();
  else delete lessons[id];
  write({ ...current, lessons });
}

/** Records a quiz score (0–1), keeping the best one. */
export function recordQuizScore(id: string, score: number): void {
  const current = getProgress();
  const best = Math.max(score, current.quizzes[id] ?? 0);
  write({ ...current, quizzes: { ...current.quizzes, [id]: best } });
}

/** Re-reads storage, e.g. when a page comes back from the back/forward cache. */
export function refreshProgress(): void {
  snapshot = read();
  notify();
}

/** Clears completed lessons, quiz scores, and checklist ticks saved in this browser. */
export function resetProgress(): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(CHECKLIST_PREFIX)) localStorage.removeItem(key);
    }
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    /* Storage unavailable: nothing was saved. */
  }
  snapshot = empty();
  notify();
}
