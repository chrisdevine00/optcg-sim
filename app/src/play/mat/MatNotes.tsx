/**
 * What the rail says in passing (a toast, a refused tap, an error, what happened during a skip), at the
 * midline: over the opponent's side, clear of the prompt, the card bars and the plate's buttons. A friend
 * game's banner is there too, for as long as it has something to say.
 */
import { useRef, useState, type ReactNode } from 'react';
import { boundsOf, useBeside } from '../game/beside.ts';
import type { G } from '../game/ui.ts';
import { bannerSpot, centreSpot } from './place.ts';

/** (`.mat-note` is the warning above End turn.) */
const CLEAR =
  '#decision.floating, #chores, .actionbar, .mat-btn, .mat-last-row, .mat-note, .spread-back, .spread-foot';

export function MatNotes({
  g,
  why,
  board,
  friend,
}: {
  g: G;
  /** Why a tap did nothing. */
  why: string | null;
  board: HTMLElement | null;
  friend?: { node: ReactNode; height: number; text: string } | undefined;
}) {
  const { ctl } = g;
  // Put away with ✕; a new one is another number or list, and shows.
  const [gone, setGone] = useState<unknown[]>([]);
  if (gone.some((x) => x !== ctl.errorN && x !== ctl.recap))
    setGone(gone.filter((x) => x === ctl.errorN || x === ctl.recap));
  // A prompt that floats has these in it (Decision.tsx).
  const error = g.floating || gone.includes(ctl.errorN) ? null : ctl.error;
  const recap = g.floating || !g.mine || gone.includes(ctl.recap) ? null : ctl.recap;
  const said = [error, recap?.join('|'), why, ctl.toast];
  // (The banner stays, empty too: a screen reader hears what appears in it.)
  if (!friend && !said.some(Boolean)) return null;
  const key = [...said, friend?.text, friend?.height].map((x) => x ?? '').join('¦');
  const close = (what: unknown) => (
    <button
      type="button"
      className="iconbtn"
      aria-label="Close this note"
      onClick={() => setGone([...gone, what])}
    >
      ✕
    </button>
  );
  return (
    <Notes g={g} board={board} size={key}>
      {friend && <div className="mat-toast friend-note">{friend.node}</div>}
      {error && (
        <div className="mat-toast error">
          <p role="alert">{error}</p>
          {close(ctl.errorN)}
        </div>
      )}
      {recap && (
        <div className="mat-toast recap-note">
          <div role="status">
            <p>{ctl.friend ? 'While you were away:' : 'Stopped here. While you skipped:'}</p>
            <ul className="dec-list">
              {recap.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
          {close(ctl.recap)}
        </div>
      )}
      {why && (
        <p className="mat-toast why" role="status">
          {why}
        </p>
      )}
      {ctl.toast && (
        <div className="mat-toast toast-note">
          <p role="status">{ctl.toast}</p>
          {ctl.session.canForward && (
            <button type="button" className="btn small" onClick={() => ctl.forward()}>
              ⟳ Forward
            </button>
          )}
        </div>
      )}
    </Notes>
  );
}

function Notes({
  g,
  board,
  size,
  children,
}: {
  g: G;
  board: HTMLElement | null;
  size: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const spot = useBeside(
    ref,
    board,
    '.zone.midline',
    'notes',
    size,
    boundsOf(g.L),
    CLEAR,
    false,
    g.ctl.friend ? bannerSpot : centreSpot,
  );
  return (
    <div
      ref={ref}
      className="mat-notes"
      style={spot ? { left: spot.left, top: spot.top } : { left: 0, top: 0, opacity: 0 }}
    >
      {children}
    </div>
  );
}
