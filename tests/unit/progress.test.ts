import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** A Map-backed localStorage that can be told to fail, like a full or blocked store. */
class MemoryStorage {
  data = new Map<string, string>();
  failWrites = false;
  get length() {
    return this.data.size;
  }
  key(i: number) {
    return [...this.data.keys()][i] ?? null;
  }
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    if (this.failWrites) throw new Error('QuotaExceededError');
    this.data.set(key, String(value));
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  clear() {
    this.data.clear();
  }
}

/** Object.keys(localStorage) lists stored keys in browsers; the proxy does the same here. */
function storageProxy(store: MemoryStorage) {
  return new Proxy(store, {
    ownKeys: () => [...store.data.keys()],
    getOwnPropertyDescriptor: (_t, key) =>
      typeof key === 'string' && store.data.has(key)
        ? { enumerable: true, configurable: true, value: store.data.get(key) }
        : undefined,
  });
}

let store: MemoryStorage;
let win: EventTarget;

async function load() {
  vi.resetModules();
  return import('~/lib/progress');
}

beforeEach(() => {
  store = new MemoryStorage();
  win = new EventTarget();
  vi.stubGlobal('localStorage', storageProxy(store));
  vi.stubGlobal('window', win);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('progress store', () => {
  it('starts empty, and treats unreadable data as empty', async () => {
    const p = await load();
    expect(p.getProgress()).toEqual({ lessons: {}, quizzes: {} });

    store.data.set(p.PROGRESS_KEY, '{not json');
    p.refreshProgress();
    expect(p.getProgress()).toEqual({ lessons: {}, quizzes: {} });
  });

  it('marks a lesson complete with a timestamp, and unmarks it', async () => {
    const p = await load();
    p.setLessonComplete('rag/retrieval-basics/chunking', true);
    const saved = JSON.parse(store.data.get(p.PROGRESS_KEY)!);
    expect(new Date(saved.lessons['rag/retrieval-basics/chunking']).toString()).not.toBe(
      'Invalid Date',
    );

    p.setLessonComplete('rag/retrieval-basics/chunking', false);
    expect(p.getProgress().lessons).toEqual({});
  });

  it('keeps the best quiz score', async () => {
    const p = await load();
    p.recordQuizScore('evals/x', 0.75);
    p.recordQuizScore('evals/x', 0.5);
    expect(p.getProgress().quizzes['evals/x']).toBe(0.75);
    p.recordQuizScore('evals/x', 1);
    expect(p.getProgress().quizzes['evals/x']).toBe(1);
  });

  it('returns the same snapshot until something changes', async () => {
    const p = await load();
    const first = p.getProgress();
    expect(p.getProgress()).toBe(first);
    p.setLessonComplete('a/b', true);
    expect(p.getProgress()).not.toBe(first);
  });

  it('notifies subscribers and raises the window event', async () => {
    const p = await load();
    const listener = vi.fn();
    const onEvent = vi.fn();
    const unsubscribe = p.subscribe(listener);
    win.addEventListener(p.PROGRESS_EVENT, onEvent);

    p.setLessonComplete('a/b', true);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(onEvent).toHaveBeenCalledTimes(1);

    unsubscribe();
    p.setLessonComplete('a/c', true);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('picks up changes made in another tab', async () => {
    const p = await load();
    const listener = vi.fn();
    p.subscribe(listener);
    store.data.set(p.PROGRESS_KEY, JSON.stringify({ lessons: { 'a/b': '2026-12-26' } }));

    win.dispatchEvent(Object.assign(new Event('storage'), { key: 'something-else' }));
    expect(listener).not.toHaveBeenCalled();

    win.dispatchEvent(Object.assign(new Event('storage'), { key: p.PROGRESS_KEY }));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(p.getProgress()).toEqual({ lessons: { 'a/b': '2026-12-26' }, quizzes: {} });
  });

  it('keeps working in memory when storage refuses writes', async () => {
    const p = await load();
    store.failWrites = true;
    p.setLessonComplete('a/b', true);
    expect(p.getProgress().lessons['a/b']).toBeDefined();
    expect(store.data.has(p.PROGRESS_KEY)).toBe(false);
  });

  it('reset clears progress and checklist ticks, and nothing else', async () => {
    const p = await load();
    p.setLessonComplete('a/b', true);
    store.data.set(`${p.CHECKLIST_PREFIX}rag-production`, '[0,2]');
    store.data.set('starlight-theme', 'dark');

    p.resetProgress();
    expect(p.getProgress()).toEqual({ lessons: {}, quizzes: {} });
    expect([...store.data.keys()]).toEqual(['starlight-theme']);
  });
});
