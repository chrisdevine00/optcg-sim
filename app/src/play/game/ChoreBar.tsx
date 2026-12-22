import { useEffect, useRef } from 'react';
import { motionReduced } from '../../art/effects.ts';
import { useBeside, type FindSpot } from './beside.ts';
import { describeRun, type Chore } from './chores.ts';

/**
 * The hands-on table's bar (owner, 2026-12-07): the step in hand, how to do it on the board, and
 * the keyboard path (WCAG 2.5.7): "Do it" does one step, "Do the rest" every step left.
 */
export function ChoreBar({
  run,
  left,
  name,
  top,
  height,
  nudge,
  onOne,
  onAll,
  float,
  bounds,
}: {
  /** On the board, beside the pile or card the step concerns; absent, in the rail. */
  float?: { board: HTMLElement | null; anchor: string; find?: FindSpot } | undefined;
  bounds: { w: number; h: number };
  run: Chore[];
  left: number;
  name: (h: string) => string;
  top: number;
  height: number;
  nudge: number;
  onOne: () => void;
  onAll: () => void;
}) {
  const { what, how } = describeRun(run, name);
  const ref = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLElement>(null);
  const spot = useBeside(
    box,
    float?.board ?? null,
    float?.anchor ?? '',
    float?.anchor ?? '',
    `${what}|${left}`,
    bounds,
    '.actionbar, .mat-btn, .mat-last-row',
    true,
    float?.find,
  );
  // A press on the wrong pile shakes the bar once (none with reduced motion).
  useEffect(() => {
    if (nudge === 0 || motionReduced()) return;
    box.current?.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(5px)' },
        { transform: 'translateX(-3px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 320, easing: 'ease-out' },
    );
  }, [nudge]);
  // The bar is where the decision would be: the keyboard lands on "Do it" when it appears (as a
  // new decision's panel takes focus), and stays there from step to step.
  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus(), 30);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      const a = document.activeElement;
      if (!a || a === document.body || !a.isConnected) ref.current?.focus();
    }, 30);
    return () => clearTimeout(t);
  }, [what]);
  return (
    <section
      id="chores"
      ref={box}
      className={`decision chores${float ? ' floating' : ''}`}
      style={
        float
          ? spot
            ? { left: spot.left, top: spot.top, ...(spot.maxH ? { maxHeight: spot.maxH } : {}) }
            : { left: 0, top: 0, opacity: 0 }
          : { top, height }
      }
      aria-labelledby="chores-title"
      data-kind={run[0]?.kind ?? 'none'}
    >
      <div className="dec-head">
        <h2 id="chores-title">By hand</h2>
        <span className="chores-left">{left === 1 ? 'last step' : `${left} steps left`}</span>
      </div>
      <div className="dec-body">
        <p className="chores-what" aria-live="polite">
          {what}
        </p>
        <p className="chores-how">{how}</p>
      </div>
      <div className="dec-foot chores-foot">
        <button type="button" ref={ref} className="btn primary" id="chore-one" onClick={onOne}>
          Do it <kbd>Enter</kbd>
        </button>
        <button type="button" className="btn" id="chore-all" onClick={onAll}>
          Do the rest <kbd>D</kbd>
        </button>
      </div>
    </section>
  );
}
