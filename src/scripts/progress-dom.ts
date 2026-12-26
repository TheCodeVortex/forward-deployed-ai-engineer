/**
 * Paints the reader's progress (localStorage) onto server-rendered markup. Loaded on
 * every page from the Header, so the landing page and roadmap need no React at all.
 * Updates live when a lesson is marked complete, here or in another tab.
 *
 * Markup contract:
 * - `[data-fp-meter]` with `data-fp-lessons="id id …"`, `data-fp-total`, and
 *   `data-fp-available`: gets `data-fp-state` (done | doing | todo | soon) and the
 *   `--fp-progress` custom property (0–1). Inside it, `[data-fp-count]` shows the number
 *   done, `[data-fp-percent]` the percentage, `[data-fp-state-label]` the state in words,
 *   and `[role="progressbar"]` gets aria-valuenow. Meters can nest (modules in a track):
 *   each one only updates the elements that belong to it.
 * - `[data-fp-lesson="id"]`: gets `data-fp-done` once that lesson is complete.
 * - Sidebar links to completed lessons get `data-fp-done` and a screen-reader label.
 * - `a[data-fp-continue]`: once there's progress, points at the next unfinished written
 *   lesson (from the `#fp-lesson-order` JSON) and its `[data-fp-continue-label]` reads
 *   "Continue: <title>". With every written lesson done, it points at the roadmap
 *   (and hides on the roadmap itself).
 * - `[data-fp-when="progress"]` / `[data-fp-when="none"]`: shown only with / without progress.
 */
import { getProgress, PROGRESS_EVENT, refreshProgress } from '~/lib/progress';

interface OrderedLesson {
  id: string;
  title: string;
  href: string;
  stub: boolean;
}

const idFromPath = (path: string) => path.replace(/^\/|\/$/g, '');

let order: OrderedLesson[] | undefined;
function lessonOrder(): OrderedLesson[] {
  if (!order) {
    const el = document.getElementById('fp-lesson-order');
    try {
      order = el?.textContent ? (JSON.parse(el.textContent) as OrderedLesson[]) : [];
    } catch {
      order = [];
    }
  }
  return order;
}

const STATE_LABELS = {
  done: 'Complete',
  doing: 'In progress',
  todo: 'Not started',
  soon: 'Coming soon',
} as const;

/** Descendants of `meter` that belong to it, not to a meter nested inside it. */
function own<T extends Element>(meter: HTMLElement, selector: string): T[] {
  return [...meter.querySelectorAll<T>(selector)].filter(
    (el) => el.parentElement?.closest('[data-fp-meter]') === meter,
  );
}

function paintMeters(isDone: (id: string) => boolean) {
  document.querySelectorAll<HTMLElement>('[data-fp-meter]').forEach((el) => {
    const ids = (el.dataset.fpLessons ?? '').split(' ').filter(Boolean);
    const total = Number(el.dataset.fpTotal) || ids.length;
    const available = Number(el.dataset.fpAvailable ?? ids.length);
    const done = ids.filter(isDone).length;
    const ratio = total > 0 ? Math.min(done / total, 1) : 0;
    const state: keyof typeof STATE_LABELS =
      total > 0 && done >= total ? 'done' : done > 0 ? 'doing' : available > 0 ? 'todo' : 'soon';

    el.dataset.fpState = state;
    el.style.setProperty('--fp-progress', String(ratio));
    own(el, '[data-fp-count]').forEach((n) => (n.textContent = String(done)));
    own(el, '[data-fp-percent]').forEach((n) => (n.textContent = `${Math.round(ratio * 100)}%`));
    own(el, '[data-fp-state-label]').forEach((n) => (n.textContent = STATE_LABELS[state]));
    const bars = el.matches('[role="progressbar"]') ? [el] : own(el, '[role="progressbar"]');
    bars.forEach((bar) => {
      bar.setAttribute('aria-valuenow', String(done));
      bar.setAttribute('aria-valuetext', `${done} of ${total} lessons complete`);
    });
  });
}

function paintLessons(isDone: (id: string) => boolean) {
  document.querySelectorAll<HTMLElement>('[data-fp-lesson]').forEach((el) => {
    el.toggleAttribute('data-fp-done', isDone(el.dataset.fpLesson ?? ''));
  });

  // Only the lesson tree: the mobile menu's nav links also live inside nav.sidebar.
  document.querySelectorAll<HTMLAnchorElement>('nav.sidebar .top-level a[href]').forEach((a) => {
    const done = isDone(idFromPath(new URL(a.href).pathname));
    a.toggleAttribute('data-fp-done', done);
    let label = a.querySelector<HTMLElement>('.fp-sr-done');
    if (done && !label) {
      label = document.createElement('span');
      label.className = 'fp-sr-done sr-only';
      label.textContent = ' (completed)';
      a.append(label);
    } else if (!done && label) {
      label.remove();
    }
  });
}

function paintContinue(isDone: (id: string) => boolean, hasProgress: boolean) {
  document.querySelectorAll<HTMLElement>('[data-fp-when]').forEach((el) => {
    el.hidden = el.dataset.fpWhen === 'progress' ? !hasProgress : hasProgress;
  });

  const links = document.querySelectorAll<HTMLAnchorElement>('a[data-fp-continue]');
  if (links.length === 0) return;
  const written = lessonOrder().filter((l) => !l.stub);
  const next = written.find((l) => !isDone(l.id));

  links.forEach((a) => {
    const label = a.querySelector<HTMLElement>('[data-fp-continue-label]') ?? a;
    // Remember the server-rendered link so it can be restored after a reset.
    a.dataset.fpHref ??= a.getAttribute('href') ?? '';
    label.dataset.fpText ??= label.textContent ?? '';
    const caughtUp = hasProgress && !next && written.length > 0;
    // Caught up on the roadmap itself: a link to this same page would be a dead end.
    a.hidden = caughtUp && location.pathname === '/roadmap/';
    if (hasProgress && next) {
      a.href = next.href;
      label.textContent = `Continue: ${next.title}`;
    } else if (caughtUp) {
      a.href = '/roadmap/';
      label.textContent = "You're caught up: see the roadmap";
    } else {
      a.href = a.dataset.fpHref;
      label.textContent = label.dataset.fpText;
    }
  });
}

function render() {
  const { lessons } = getProgress();
  const isDone = (id: string) => id in lessons;
  const hasProgress = Object.keys(lessons).length > 0;
  paintMeters(isDone);
  paintLessons(isDone);
  paintContinue(isDone, hasProgress);
  document.documentElement.toggleAttribute('data-fp-has-progress', hasProgress);
}

render();
window.addEventListener(PROGRESS_EVENT, render);
// Back/forward cache: the page comes back as it was, so re-read in case progress changed.
window.addEventListener('pageshow', (event) => {
  if (event.persisted) refreshProgress();
});
