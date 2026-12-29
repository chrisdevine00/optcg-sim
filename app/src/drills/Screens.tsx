/**
 * The screens around an item: the answer, the summary and the leave dialog. Each heading takes
 * focus when its screen appears; right and wrong are words and a shape, never colour alone.
 */
import { useEffect, useRef } from 'react';
import { ExplanationView } from '../play/coach/ExplanationView.tsx';
import { FACES } from '../learn/course.ts';
import { useFaces } from '../learn/faces.ts';
import { lessonInfo } from '../progress/derive.ts';
import { codeOf } from '../progress/exit.ts';
import { useProgressData } from '../progress/useProgressData.ts';
import { Link } from '../router.tsx';
import { Finish } from '../stage/Finish.tsx';
import { CheckIcon, CrossIcon, Mark, Score } from '../stage/Stage.tsx';
import type { AnswerView } from './answers.ts';
import { EXIT, type Summary } from './session.ts';
import type { DrillId } from './types.ts';
import { DRILL_LESSON, DRILL_NAMES, DRILL_SLUGS } from './types.ts';

export function AnswerScreen({
  view,
  last,
  onNext,
}: {
  view: AnswerView;
  last: boolean;
  onNext(): void;
}) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    head.current?.focus();
  }, []);
  // Enter goes on, unless focus is on something that uses Enter itself (a button, a link, a summary).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(BUTTON|A|SUMMARY|INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
      e.preventDefault();
      onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNext]);
  return (
    <main
      className="page page-full drill"
      id="main"
      aria-labelledby="page-title"
      data-answer={view.title}
    >
      <h1
        id="page-title"
        tabIndex={-1}
        ref={head}
        className={view.correct ? 'drill-right' : 'drill-wrong'}
      >
        {view.correct ? <CheckIcon /> : view.title === 'Answer shown' ? null : <CrossIcon />}
        {view.title}
      </h1>
      {view.lines.map((l, i) => (
        <p key={i} className="drill-answer-line">
          {l}
        </p>
      ))}
      {view.handLabel && (
        <p className="drill-answer-line" data-testid="hand-label">
          <span aria-hidden="true">◐ </span>
          {view.handLabel}
        </p>
      )}
      {view.explanation ? (
        <ExplanationView
          ex={view.explanation}
          context={view.context}
          verbosity="learner"
          idPrefix="drill-ex"
          headingLevel={2}
          archetype={view.archetype}
          guideBasis={view.guideBasis}
          lessonLinks
        />
      ) : (
        <p className="subtle">There is no more to say about this one.</p>
      )}
      <p className="drill-next">
        <button type="button" className="btn primary" onClick={onNext}>
          {last ? 'See summary' : 'Next'} <kbd>Enter</kbd>
        </button>
      </p>
    </main>
  );
}

/** The set's result against the lesson's exit, and what comes next: another drill, or this one again. */
export function SummaryScreen({
  drill,
  summary,
  archetypeName,
  dropped,
  again,
}: {
  drill: DrillId;
  summary: Summary;
  archetypeName: string | null;
  dropped: string | null;
  again(): void;
}) {
  const cards = useFaces();
  const data = useProgressData();
  const { passed, timed } = summary;
  const best = lessonInfo(codeOf(DRILL_LESSON[drill]), data.input).best;
  const next = DRILL_SLUGS[(DRILL_SLUGS.indexOf(drill) + 1) % DRILL_SLUGS.length]!;
  return (
    <Finish
      path={`/drills/${drill}`}
      title={`${DRILL_NAMES[drill]}, ${summary.headline}`}
      cards={cards}
      spot={
        <Score
          note={
            passed === null ? (
              <span className="fo-small">Practice</span>
            ) : (
              <Mark ok={passed}>{passed ? 'Passed' : 'Not passed yet'}</Mark>
            )
          }
        >
          {`${summary.correct} of ${summary.n}`}
        </Score>
      }
      name={DRILL_NAMES[drill]}
      line={
        <>
          {archetypeName && `${archetypeName}. `}
          {EXIT[drill].needed} of {EXIT[drill].of} passes it.
          {summary.shown > 0 &&
            ` ${summary.shown === 1 ? '1 answer' : `${summary.shown} answers`} shown: not counted.`}
          {timed && (
            <span className="tr-note" data-testid="drill-timed">
              {timed.line}
            </span>
          )}
          {dropped && <span className="tr-note">{dropped}</span>}
        </>
      }
      next={{
        pic: FACES[codeOf(DRILL_LESSON[next])]!.card,
        who: 'Next up',
        name: DRILL_NAMES[next],
      }}
      way={
        passed
          ? { plate: 'Next', label: `Next: ${DRILL_NAMES[next]}`, to: `/drills/${next}` }
          : {
              plate: 'Again',
              label: 'Again: another set',
              to: `/drills/${drill}`,
              onClick: (e) => {
                e.preventDefault();
                again();
              },
            }
      }
      left={
        <p className="fo-tab">
          <Link to="/drills">{best ? `Best: ${best.correct} of ${best.n}` : 'All drills'}</Link>
        </p>
      }
      right={
        <p className="fo-tab tr-right">
          <Link to={`/learn/${DRILL_LESSON[drill]}`}>Back to the lesson</Link>
        </p>
      }
    />
  );
}

/** "Leave drill? Your session is saved up to here." Esc keeps going; focus returns to where it was. */
export function LeaveDialog({ onStay, onLeave }: { onStay(): void; onLeave(): void }) {
  const stay = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    stay.current?.focus();
    return () => {
      if (before?.isConnected) before.focus();
    };
  }, []);
  return (
    <div className="drill-scrim">
      <div
        className="drill-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="leave-title"
        ref={box}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            onStay();
          } else if (e.key === 'Tab') {
            const els = [...box.current!.querySelectorAll<HTMLElement>('button')];
            const i = els.indexOf(document.activeElement as HTMLElement);
            e.preventDefault();
            els[(i + (e.shiftKey ? els.length - 1 : 1)) % els.length]?.focus();
          }
        }}
      >
        <h2 id="leave-title">Leave drill?</h2>
        <p>Your session is saved up to here.</p>
        <p>
          <button type="button" className="btn primary" ref={stay} onClick={onStay}>
            Keep going
          </button>{' '}
          <button type="button" className="btn" onClick={onLeave}>
            Leave
          </button>
        </p>
      </div>
    </div>
  );
}
