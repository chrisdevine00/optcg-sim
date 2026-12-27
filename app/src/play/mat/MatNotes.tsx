/**
 * What is said in passing (a toast, an error, what happened during a skip), just above the bar. A friend
 * game's banner is there too, for as long as it has something to say.
 */
import { useState, type ReactNode } from 'react';
import { Icon } from '../../art/Icon.tsx';
import type { G } from '../game/ui.ts';

export function MatNotes({
  g,
  why,
  friend,
}: {
  g: G;
  /** Why a button did nothing. */
  why: string | null;
  friend?: { node: ReactNode; height: number; text: string } | undefined;
}) {
  const { ctl } = g;
  const { bar, page } = g.L.mat!;
  // Put away with ✕; a new one is another number or list, and shows.
  const [gone, setGone] = useState<unknown[]>([]);
  if (gone.some((x) => x !== ctl.errorN && x !== ctl.recap))
    setGone(gone.filter((x) => x === ctl.errorN || x === ctl.recap));
  const error = gone.includes(ctl.errorN) ? null : ctl.error;
  const recap = !g.mine || gone.includes(ctl.recap) ? null : ctl.recap;
  // (The banner stays, empty too: a screen reader hears what appears in it.)
  if (!friend && ![error, recap, why, ctl.toast].some(Boolean)) return null;
  const close = (what: unknown) => (
    <button
      type="button"
      className="iconbtn"
      aria-label="Close this note"
      onClick={() => setGone([...gone, what])}
    >
      <Icon name="close" size={16} />
    </button>
  );
  return (
    <div
      className="mat-notes"
      style={{ left: page.x + 8, width: page.w - 16, bottom: g.L.H - bar.y + 8 }}
    >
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
            <p>{ctl.friend ? 'While you were away' : 'While you skipped'}</p>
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
              Forward
            </button>
          )}
        </div>
      )}
    </div>
  );
}
