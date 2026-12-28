/**
 * What a hint found: the line, its reasons and the other lines (learning-ui §2.4). It loads on its
 * own, after the board: a hint takes a press and a few seconds, and the Play page has a size cap.
 */
import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import type { HintResult } from '@optcg/ai';
import type { G } from '../game/ui.ts';
import { ExplanationView } from './ExplanationView.tsx';

export interface HintResultProps {
  g: G;
  result: HintResult;
  ask: ReactNode;
  /** Lines the hint's defence up, on a decision the planner stages. (Handed in: with its import
   * here, the build cuts the game's own chunk in two, and the page grows.) */
  stage: (() => void) | null;
}

export default function HintResultView({ g, result, ask, stage }: HintResultProps) {
  const coach = g.ctl.coach;
  const prog = coach.hintProgress();
  const defence = stage !== null;
  const finished = !prog.stale && result.line.length > 0 && prog.done >= result.line.length;
  const left = coach.firstStepLeft();
  const staged = g.ctl.staged !== null;
  const doStep = () => {
    if (prog.stale) return;
    if (stage) stage();
    else if (coach.stageNext()) {
      g.ctl.coachAnnounce('Lined up. Press Do it in the decision panel to commit, or Clear.');
      setTimeout(() => document.getElementById('coach-staged-commit')?.focus(), 60);
    }
  };
  return (
    <div className={prog.stale ? 'hint-stale' : undefined}>
      {prog.stale && (
        <p className="coach-stale" role="status">
          <span aria-hidden="true">⚠ </span>Board changed: ask again. {ask}
        </p>
      )}
      {finished && (
        <p className="coach-note" role="status">
          <span aria-hidden="true">✓ </span>You have played the whole line.
        </p>
      )}
      <ExplanationView
        ex={result.explanation}
        context="coach"
        verbosity={coach.profile.verbosity}
        idPrefix="coach-hint"
        renderLine={() => <HintLine g={g} result={result} doStep={doStep} />}
        extra={
          <div className="coach-actions">
            <button
              type="button"
              className="btn small primary"
              aria-disabled={prog.stale || (!defence && !left) || undefined}
              onClick={() => {
                if (!prog.stale && (defence || left)) doStep();
              }}
            >
              {defence ? 'Stage this' : prog.done > 0 || staged ? 'Do the next part' : 'Do step 1'}
            </button>
          </div>
        }
      />
      {result.alternatives.length > 0 && (
        <section aria-label="Other lines" className="hint-alts">
          <p className="ex-sub">Other lines</p>
          <ul className="why-evidence">
            {result.alternatives.map((a, i) => (
              <li key={i}>
                <b>{a.move.text}</b> {a.why}
              </li>
            ))}
          </ul>
        </section>
      )}
      {prog.stale ? null : (
        <p className="subtle hint-keys">
          Down and Up move through the steps, Enter shows one, Shift+Enter does step 1. Esc clears
          the hint.
        </p>
      )}
    </div>
  );
}

/** The numbered line: completed steps tick; Down and Up move between steps, Shift+Enter does step 1. */
function HintLine({ g, result, doStep }: { g: G; result: HintResult; doStep: () => void }) {
  const coach = g.ctl.coach;
  const prog = coach.hintProgress();
  const rows = useRef<(HTMLButtonElement | null)[]>([]);
  const focused = useRef(0);
  const move = (to: number) => {
    const i = Math.max(0, Math.min(result.line.length - 1, to));
    focused.current = i;
    rows.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      move(i + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      move(i - 1);
    } else if (e.key === 'Enter' && e.shiftKey && i === 0) {
      e.preventDefault();
      doStep();
    }
  };
  return (
    <ol className="why-line ex-line hint-line" aria-label="The line">
      {result.line.map((m, i) => {
        const done = !prog.stale && i < prog.done;
        return (
          <li key={i} className={done ? 'done' : undefined} data-done={done || undefined}>
            <span className="ex-n" aria-hidden="true">
              {done ? '✓' : `${i + 1}.`}
            </span>
            <span className="ex-text">
              {done && <span className="sr-only">Done: </span>}
              {m.text}
            </span>
            <button
              type="button"
              className="linkbtn ex-show"
              ref={(el) => {
                rows.current[i] = el;
              }}
              tabIndex={i === 0 ? 0 : -1}
              aria-label={`Show step ${i + 1} on the board: ${m.text}`}
              onFocus={() => (focused.current = i)}
              onKeyDown={(e) => onKey(e, i)}
              onClick={() => coach.showHint(i)}
            >
              Show
            </button>
          </li>
        );
      })}
    </ol>
  );
}
