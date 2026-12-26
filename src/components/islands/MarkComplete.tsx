/** "Mark as complete" toggle at the end of a lesson. Saves to localStorage. */
import { CircleCheck, Circle } from 'lucide-react';

import { Button } from '~/components/ui/button';
import { setLessonComplete } from '~/lib/progress';

import { useProgress } from './useProgress';

export default function MarkComplete({ lessonId }: { lessonId: string }) {
  const progress = useProgress();
  const done = Boolean(progress.lessons[lessonId]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="button"
        variant={done ? 'success' : 'primary'}
        aria-pressed={done}
        onClick={() => setLessonComplete(lessonId, !done)}
      >
        {done ? <CircleCheck aria-hidden="true" /> : <Circle aria-hidden="true" />}
        {done ? 'Completed' : 'Mark as complete'}
      </Button>
      <span
        className="text-[length:var(--fp-text-sm)] text-[var(--fp-text-muted)]"
        aria-live="polite"
      >
        {done ? 'Nice work. Your progress is saved in this browser.' : ''}
      </span>
    </div>
  );
}
