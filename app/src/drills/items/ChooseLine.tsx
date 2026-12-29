/**
 * "Choose a line" (flows F19d): the DON!! item as three or four described lines, in the order the
 * bank lists them, each a labelled radio with none checked. Scoring is the same as on the board: a
 * line is right when it leaves no more DON!! unused than the best one.
 */
import { useEffect, useRef, useState } from 'react';
import type { DonItem } from '../types.ts';
import { ItemFoot, type BarProps } from '../ItemBar.tsx';

export function ChooseLineScreen({
  item,
  mine,
  onSubmit,
  onBoard,
  ...bar
}: BarProps & {
  item: DonItem;
  /** Your Leader's name. */
  mine: string;
  onSubmit(lineId: string): void;
  onBoard(): void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    head.current?.focus();
  }, [item.id]);
  return (
    <main className="page page-full drill floor" id="main" aria-labelledby="page-title">
      <h1 id="page-title" className="drill-ask" tabIndex={-1} ref={head}>
        Which line leaves the least DON!! unused?
      </h1>
      <p className="drill-seat">
        Turn {item.scenario.turn}, with {mine}
      </p>
      <fieldset className="drill-lines">
        <legend className="sr-only">Lines for this turn</legend>
        {item.lines.map((l) => (
          <label key={l.id} className="drill-line">
            <input
              type="radio"
              name="line"
              value={l.id}
              checked={picked === l.id}
              onChange={() => setPicked(l.id)}
            />
            <span>{l.label}</span>
          </label>
        ))}
      </fieldset>
      <div className="drill-answers">
        <button
          type="button"
          className="btn primary drill-answer"
          disabled={picked === null}
          onClick={() => picked && onSubmit(picked)}
        >
          Submit line
        </button>
        <button type="button" className="btn drill-answer" onClick={onBoard}>
          Play it
        </button>
      </div>
      <ItemFoot drill="don" {...bar} />
    </main>
  );
}
