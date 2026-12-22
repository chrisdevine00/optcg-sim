/**
 * The rail's jobs in playmat mode: the menu button in the corner and, on the midline, the last move
 * (which opens the log), End turn and Rewind. The turn and its phases are the board's own midline,
 * drawn in the same band.
 */
import type { ReactNode } from 'react';
import type { Rect } from '../board/layout.ts';
import type { MatRects } from '../board/matLayout.ts';
import { Arrows } from '../arrows.tsx';
import { FootButton, type FootBtn } from '../rail/Decision.tsx';
import { MatMenuButton } from './MatMenuButton.tsx';

const at = (r: Rect) => ({ left: r.x, top: r.y, width: r.w, height: r.h });

export function MatPlate({
  rect,
  last,
  thinking,
  onLog,
  menuOpen,
  onMenu,
  chips,
  endTurn,
  onCommitIntent,
  rewind,
  note,
}: {
  rect: MatRects;
  /** The newest move, in a line; null before the first. */
  last: string | null;
  /** "Kaido is thinking…", while it is: shown in the last move's place. */
  thinking: string | null;
  /** (Both pass the button: Safari does not focus one that is tapped.) */
  onLog: (button: HTMLElement) => void;
  menuOpen: boolean;
  onMenu: (button: HTMLElement) => void;
  /** Rewound, or a puzzle's state. */
  chips: ReactNode;
  endTurn: FootBtn;
  /** The pointer or focus reached End turn (the blunder guard primes). */
  onCommitIntent?: (() => void) | undefined;
  rewind: FootBtn;
  /** The warning about ending the turn, above the button it is about. */
  note?: ReactNode;
}) {
  return (
    <div className="mat-plate" role="group" aria-label="Turn controls">
      <MatMenuButton rect={rect.menu} open={menuOpen} onOpen={onMenu} />
      <div className="mat-last-row" style={at(rect.last)}>
        {chips}
        <button
          type="button"
          className="mat-last"
          data-testid="mat-last"
          title="Open the event log"
          aria-haspopup="dialog"
          onClick={(e) => onLog(e.currentTarget)}
        >
          {thinking ? (
            <>
              <span className="think-dot" aria-hidden="true" />
              <span className="mat-last-text">{thinking}</span>
            </>
          ) : (
            <>
              <span aria-hidden="true">▸</span>
              <span className="mat-last-text">
                <span className="sr-only">Last move: </span>
                {last === null ? 'No moves yet' : <Arrows text={last} />}
              </span>
            </>
          )}
        </button>
      </div>
      <div className="mat-btn mat-rewind" style={at(rect.rewind)}>
        <FootButton b={rewind} primary={false} />
      </div>
      <div
        className="mat-btn mat-end"
        style={at(rect.endTurn)}
        onPointerEnter={onCommitIntent}
        onFocusCapture={onCommitIntent}
      >
        <FootButton b={endTurn} primary testId="end-turn" />
      </div>
      {note && (
        <div
          className="mat-note"
          style={{
            left: rect.endTurn.x + rect.endTurn.w,
            top: rect.endTurn.y - 8,
          }}
        >
          {note}
        </div>
      )}
    </div>
  );
}
