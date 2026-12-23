/* What the game takes from this chunk besides the plate (Game.tsx, `Mat`). */
export { layoutOnMat } from '../board/matLayout.ts';
export { besideSpot, matAnchor, matDock, placeFor } from './place.ts';
export { endTurnWaits, plateButtons, watchButtons, watchNext } from './plate.ts';
export { matFloat, SheetCards } from './MatSheet.tsx';
export { MatHold } from './MatHold.tsx';
export { MatNotes } from './MatNotes.tsx';
export { DrawerHead, drawerPlace, reasonsPlace, watchResult } from './MatWatch.tsx';

/**
 * The rail's jobs in playmat mode: the menu button in the corner and, on the midline, the last move
 * (which opens the log), End turn and Rewind. The turn and its phases are the board's own midline,
 * drawn in the same band.
 */
import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import type { Rect } from '../board/layout.ts';
import type { MatRects } from '../board/matLayout.ts';
import { Arrows } from '../arrows.tsx';
import { FootButton, type FootBtn } from '../rail/Decision.tsx';
import type { G } from '../game/ui.ts';
import { MatMenuButton } from './MatMenuButton.tsx';

/** How long End turn and Rewind wait after they take another button's place. */
const SWAP_MS = 800;

/**
 * End turn or Rewind where the last tap was for another button (Next move, Skip, Cancel): a second tap
 * on that one must not end the turn, so it waits a moment. So does Next move where Pause was.
 */
function useSwapGuard(b: FootBtn): FootBtn {
  const [now, setNow] = useState({ id: b.id, waits: false });
  if (now.id !== b.id)
    setNow({
      id: b.id,
      waits:
        b.id === 'endturn-btn' ||
        b.id === 'rewind-btn' ||
        (b.id === 'next-btn' && now.id === 'pause-btn'),
    });
  useEffect(() => {
    if (!now.waits) return;
    const t = setTimeout(() => setNow((n) => ({ ...n, waits: false })), SWAP_MS);
    return () => clearTimeout(t);
  }, [now]);
  return now.waits && !b.disabled ? { ...b, disabled: true } : b;
}

/** The mat's control that does what the rail's focused one did, as the rail goes out of sight. */
function matchInMat(): string | null {
  const a = document.activeElement;
  if (!a?.closest('.rail')) return null;
  if (a.closest('.rail-top')) return '.mat-menu';
  if (a.closest('.log')) return '.mat-last';
  if (a.id === 'rewind-btn' || a.id === 'skip-btn') return '.mat-rewind button';
  return '.mat-end button';
}

/**
 * As in the decision panel's footer: focus mode here lets NVDA pass the buttons' single-key shortcuts
 * (`.`, `S`, `E`) to the page.
 */
const KEYS = { role: 'application', 'aria-roledescription': 'decision actions' };

/** (Watch has none at the left while it plays.) */
const NONE: FootBtn = { label: '' };

const at = (r: Rect) => ({ left: r.x, top: r.y, width: r.w, height: r.h });

export function MatPlate({
  rect,
  last,
  thinking,
  g,
  onLog,
  menuOpen,
  onMenu,
  chips,
  right,
  onCommitIntent,
  left,
  onWhy,
  note,
  watch,
}: {
  rect: MatRects;
  /** The newest move, in a line; null before the first. */
  last: string | null;
  /** "Kaido is thinking…", or considering, while it is: shown in the last move's place. */
  thinking: string | null;
  g: G;
  /** (Both pass the button: Safari does not focus one that is tapped.) */
  onLog: (button: HTMLElement) => void;
  menuOpen: boolean;
  onMenu: (button: HTMLElement) => void;
  /** Rewound, or a puzzle's state. */
  chips: ReactNode;
  /** End turn, or what is there for a moment (plate.ts). */
  right: FootBtn;
  /** The pointer or focus reached End turn (the blunder guard primes). */
  onCommitIntent?: (() => void) | undefined;
  /** Rewind, or Skip in the opponent's turn. */
  left: FootBtn | null;
  /** A tap on it while it is disabled asks why. */
  onWhy: (text: string) => void;
  /** The warning about ending the turn, above the button it is about. */
  note?: ReactNode;
  /**
   * Watch the AI: why the last move was made, and where the button is that opens the reasons, as the
   * last move's row does (`onLog`).
   */
  watch?: { why: string; open: boolean; button: Rect } | undefined;
}) {
  const main = useSwapGuard(right);
  const side = useSwapGuard(left ?? NONE);
  const [from] = useState(matchInMat);
  useLayoutEffect(() => {
    if (from) document.querySelector<HTMLElement>(from)?.focus();
  }, [from]);
  // Also in the last move's place: what the next tap is for, and that the game is paused.
  const status = watch
    ? null
    : g.ctl.paused && !g.mine
      ? 'Paused'
      : g.ui.kind === 'don'
        ? 'Tap a lit card to give it 1 DON!!'
        : g.ui.kind === 'target'
          ? 'Tap a lit card to attack it'
          : null;
  const opens = watch ? 'Open the reasons and notes' : 'Open the event log';
  const isEnd = right.id === 'endturn-btn';
  return (
    <div className="mat-plate" role="group" aria-label="Turn controls">
      <MatMenuButton rect={rect.menu} open={menuOpen} onOpen={onMenu} />
      <div className="mat-last-row" style={at(rect.last)}>
        {chips}
        <button
          type="button"
          className="mat-last"
          data-testid="mat-last"
          aria-describedby="mat-last-text"
          title={opens}
          aria-haspopup="dialog"
          aria-expanded={watch?.open}
          onClick={(e) => onLog(e.currentTarget)}
        >
          {/* Its name stays. What it shows changes and is no label: it is read as the description. */}
          <span className="sr-only">{opens}</span>
          {thinking ? (
            <>
              <span className="think-dot" aria-hidden="true" />
              <span id="mat-last-text" className="mat-last-text" aria-hidden="true">
                {thinking}
              </span>
            </>
          ) : status ? (
            <span id="mat-last-text" className="mat-last-text" aria-hidden="true">
              {status}
            </span>
          ) : (
            <>
              <span aria-hidden="true">▸</span>
              <span id="mat-last-text" className="mat-last-text" aria-hidden="true">
                <span className="sr-only">Last move: </span>
                {last === null ? (
                  'No moves yet'
                ) : watch?.why ? (
                  <>
                    <span className="mat-move">
                      <Arrows text={last} />
                    </span>{' '}
                    <span className="mat-why">{watch.why}</span>
                  </>
                ) : (
                  <Arrows text={last} />
                )}
              </span>
            </>
          )}
        </button>
      </div>
      {watch && (
        <button
          type="button"
          className="btn mat-btn mat-reasons"
          style={at(watch.button)}
          aria-haspopup="dialog"
          aria-expanded={watch.open}
          onClick={(e) => onLog(e.currentTarget)}
        >
          Reasons
        </button>
      )}
      {left && (
        <div
          className="mat-btn mat-rewind"
          {...KEYS}
          aria-label={left.id === 'skip-btn' ? 'Skip' : watch ? 'Play' : 'Rewind'}
          style={at(rect.rewind)}
          onClick={() => side.title && onWhy(side.title)}
        >
          <FootButton
            b={side.title ? { ...side, describedBy: 'rewind-why' } : side}
            primary={false}
          />
          {side.title && (
            <span id="rewind-why" className="sr-only">
              {side.title}
            </span>
          )}
        </div>
      )}
      <div
        className="mat-btn mat-end"
        {...KEYS}
        aria-label="Decision actions"
        style={at(rect.endTurn)}
        onPointerEnter={isEnd ? onCommitIntent : undefined}
        onFocusCapture={isEnd ? onCommitIntent : undefined}
      >
        <FootButton b={main} primary {...(isEnd ? { testId: 'end-turn' } : {})} />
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
