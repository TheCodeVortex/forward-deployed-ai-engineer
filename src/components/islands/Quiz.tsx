/**
 * Multiple-choice quiz. Each question is answered and checked on its own, with an
 * explanation either way. The best score is saved to localStorage.
 */
import { CircleCheck, CircleX, RotateCcw } from 'lucide-react';
import { useId, useState } from 'react';

import { Button } from '~/components/ui/button';
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group';
import { cn } from '~/lib/cn';
import { recordQuizScore } from '~/lib/progress';

import { useProgress } from './useProgress';

export interface QuizQuestion {
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

interface Props {
  quizId: string;
  questions: QuizQuestion[];
  title?: string | undefined;
}

export default function Quiz({ quizId, questions, title = 'Check your understanding' }: Props) {
  const baseId = useId();
  const progress = useProgress();
  const best = progress.quizzes[quizId];

  const [selected, setSelected] = useState<(number | undefined)[]>(() =>
    questions.map(() => undefined),
  );
  const [checked, setChecked] = useState<boolean[]>(() => questions.map(() => false));
  const [attempt, setAttempt] = useState(0);

  const answered = checked.filter(Boolean).length;
  const correct = questions.filter((q, i) => checked[i] && selected[i] === q.answer).length;
  const finished = answered === questions.length;

  function check(index: number) {
    const next = checked.map((value, i) => (i === index ? true : value));
    setChecked(next);
    if (next.every(Boolean)) {
      const score = questions.filter((q, i) => selected[i] === q.answer).length / questions.length;
      recordQuizScore(quizId, score);
    }
  }

  function reset() {
    setSelected(questions.map(() => undefined));
    setChecked(questions.map(() => false));
    setAttempt((n) => n + 1);
  }

  return (
    <section className="fp-quiz not-content" aria-labelledby={`${baseId}-title`}>
      <header className="fp-quiz__header">
        <div>
          <p className="fp-quiz__eyebrow">Quiz</p>
          <h3 id={`${baseId}-title`} className="fp-quiz__title">
            {title}
          </h3>
        </div>
        <p className="fp-quiz__meta">
          {questions.length} {questions.length === 1 ? 'question' : 'questions'}
          {best !== undefined && <> · Best score {Math.round(best * 100)}%</>}
        </p>
      </header>

      <ol className="fp-quiz__list">
        {questions.map((q, i) => {
          const isChecked = checked[i];
          const isRight = isChecked && selected[i] === q.answer;
          const groupId = `${baseId}-q${i}-${attempt}`;
          return (
            <li key={groupId} className="fp-quiz__question">
              <p id={`${groupId}-prompt`} className="fp-quiz__prompt">
                <span className="fp-quiz__num">{i + 1}.</span> {q.prompt}
              </p>
              <RadioGroup
                aria-labelledby={`${groupId}-prompt`}
                value={selected[i] === undefined ? '' : String(selected[i])}
                onValueChange={(value) =>
                  setSelected((prev) => prev.map((v, j) => (j === i ? Number(value) : v)))
                }
                disabled={isChecked}
              >
                {q.options.map((option, j) => {
                  const optionId = `${groupId}-o${j}`;
                  const state = !isChecked
                    ? undefined
                    : j === q.answer
                      ? 'correct'
                      : j === selected[i]
                        ? 'wrong'
                        : undefined;
                  return (
                    <label
                      key={optionId}
                      htmlFor={optionId}
                      className={cn('fp-quiz__option', state && `is-${state}`)}
                    >
                      <RadioGroupItem id={optionId} value={String(j)} />
                      <span>{option}</span>
                      {state === 'correct' && (
                        <CircleCheck className="fp-quiz__mark" aria-label="Correct answer" />
                      )}
                      {state === 'wrong' && (
                        <CircleX className="fp-quiz__mark" aria-label="Your answer" />
                      )}
                    </label>
                  );
                })}
              </RadioGroup>

              <div aria-live="polite">
                {isChecked ? (
                  <div className={cn('fp-quiz__feedback', isRight ? 'is-correct' : 'is-wrong')}>
                    <p className="fp-quiz__verdict">{isRight ? 'Correct.' : 'Not quite.'}</p>
                    <p>{q.explanation}</p>
                  </div>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={selected[i] === undefined}
                    onClick={() => check(i)}
                  >
                    Check answer
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <footer className="fp-quiz__footer" aria-live="polite">
        {finished ? (
          <>
            <p>
              You got <strong>{correct}</strong> of <strong>{questions.length}</strong> right.
            </p>
            <Button type="button" size="sm" variant="ghost" onClick={reset}>
              <RotateCcw aria-hidden="true" /> Try again
            </Button>
          </>
        ) : (
          <p>
            {answered} of {questions.length} answered
          </p>
        )}
      </footer>
    </section>
  );
}
