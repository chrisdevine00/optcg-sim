/**
 * What every item carries besides its question: where you are, the clock when there is one, and the
 * ways on that are not answers: Show answer, Skip and Leave. They are plain links, never styled as the
 * answer; Show answer counts the item as shown, not correct. A board item says it in the lessons' guide
 * (`guide/Guide.tsx`), a hand or a list of lines at the foot of its page, in the same words and order.
 */
import { useState, type ReactNode } from 'react';
import type { DrillId } from '@optcg/ai';
import { Pips } from '../guide/Guide.tsx';
import type { ItemTimer } from './timer.ts';
import { Clock, TimeAllowed } from './Timer.tsx';

export interface BarProps {
  index: number;
  total: number;
  /** Where the item came from, when it is the player's own. */
  note: string | null;
  timer: ItemTimer;
  factor: number | null;
  /** Until the first answer: the time allowed may still change. */
  onFactor?: ((f: number | null) => void) | undefined;
  onShow(): void;
  onSkip(): void;
  onLeave(): void;
}

export const itemWords = (index: number, total: number): string => `Item ${index + 1} of ${total}`;

export function ItemFoot({
  drill,
  index,
  total,
  note,
  timer,
  factor,
  onFactor,
  onShow,
  onSkip,
  onLeave,
  more,
}: BarProps & {
  drill: DrillId;
  /** Said under "Look closer", with the time allowed. */
  more?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="drill-foot" role="group" aria-label="Drill controls">
      <p className="drill-progress" data-testid="drill-progress">
        <span className="sr-only">{itemWords(index, total)}</span>
        {note && <span className="drill-note">{note}</span>}
        <Clock drill={drill} timer={timer} factor={factor} />
      </p>
      {open && (
        <div className="drill-more">
          {more}
          <TimeAllowed drill={drill} timer={timer} factor={factor} onFactor={onFactor} />
        </div>
      )}
      <Pips n={total} at={index} />
      <div className="g-foot">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Look closer'}
        </button>
        <button type="button" onClick={onShow}>
          Show answer
        </button>
        <button type="button" onClick={onSkip}>
          Skip
        </button>
        <button type="button" onClick={onLeave}>
          Leave
        </button>
      </div>
    </div>
  );
}
