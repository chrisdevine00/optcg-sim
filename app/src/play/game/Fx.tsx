/**
 * The board's moments (owner, 2026-11-30: "more exciting when things happen"): a hit on a Leader
 * flashes that Life, lights that half of the board and floats "−1 Life"; a Character that leaves the field for the trash bursts
 * with "K.O."; a new turn sweeps a banner across the midline; a win rains confetti.
 *
 * It only watches the projected view and draws over the board: no rules, no state the game reads.
 * Everything is `aria-hidden` (the log and the live regions already say what happened), takes no
 * pointer events, and is skipped entirely unless Effects is Full and motion is not reduced.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PlayerId, ProjectedView } from '@optcg/engine';
import { fxOn } from '../../art/effects.ts';
import { Confetti } from '../../shell/Confetti.tsx';

interface Burst {
  id: number;
  kind: 'life' | 'ko' | 'turn' | 'win' | 'loss' | 'side';
  x: number;
  y: number;
  text: string;
  mine?: boolean;
}
interface Snap {
  life: Record<PlayerId, number>;
  trash: Record<PlayerId, number>;
  chars: Map<string, { owner: PlayerId; x: number; y: number }>;
  turn: number;
  over: boolean;
}

// Follow-up slice C (owner, 2026-12-14): moments stay longer (were 1500 and 1700 ms).
const LIFE_MS = 1900;
const TURN_MS = 2300;
let seq = 0;

export function BoardFx({
  view,
  me,
  board,
  turnWords,
  resultWords,
  won,
}: {
  view: ProjectedView;
  me: PlayerId;
  board: HTMLElement | null;
  /** "Your turn", "Opponent's turn", or a player's name in hotseat. */
  turnWords: string;
  /** The result in words once the game is over ("You win"). */
  resultWords: string | null;
  /** The screen's player won (hotseat: someone did). */
  won: boolean;
}) {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const prev = useRef<Snap | null>(null);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, []);

  const sig = (['p1', 'p2'] as PlayerId[])
    .map(
      (p) =>
        `${view.zones[p].life.length}/${view.zones[p].trash.length}/${view.zones[p].characters.map((c) => c.handle).join(',')}`,
    )
    .concat(String(view.turn.number), view.result ? 'over' : '')
    .join('|');

  useLayoutEffect(() => {
    if (!board) return;
    const o = board.getBoundingClientRect();
    const centre = (el: Element | null | undefined) => {
      const r = el?.getBoundingClientRect();
      return r && r.width ? { x: r.x - o.x + r.width / 2, y: r.y - o.y + r.height / 2 } : null;
    };
    const now: Snap = {
      life: { p1: view.zones.p1.life.length, p2: view.zones.p2.life.length },
      trash: { p1: view.zones.p1.trash.length, p2: view.zones.p2.trash.length },
      chars: new Map(),
      turn: view.turn.number,
      over: !!view.result,
    };
    for (const p of ['p1', 'p2'] as PlayerId[])
      for (const c of view.zones[p].characters) {
        const at = centre(board.querySelector(`[data-handle="${c.handle}"]`));
        if (at) now.chars.set(c.handle, { owner: p, ...at });
      }
    const was = prev.current;
    prev.current = now;
    // The first view of a game, or a rewind (the turn went back): nothing "happened".
    if (!was || !fxOn() || now.turn < was.turn) return;
    const add: Burst[] = [];
    for (const p of ['p1', 'p2'] as PlayerId[]) {
      const lost = was.life[p] - now.life[p];
      if (lost > 0) {
        const at = centre(
          board.querySelector(`[data-zone="${p === me ? 'my-row' : 'opp-row'}"].z.life`),
        );
        if (at) add.push({ id: ++seq, kind: 'life', ...at, text: `−${lost} Life`, mine: p === me });
        // The half of the board that was hit lights up, so the hit is seen from anywhere.
        add.push({ id: ++seq, kind: 'side', x: o.width, y: 0, text: '', mine: p === me });
        const cls = p === me ? 'fx-shake' : 'fx-thud';
        board.classList.remove(cls);
        void board.offsetWidth; // restart the animation if it is still on from the last hit
        board.classList.add(cls);
        const t = setTimeout(() => board.classList.remove(cls), 500);
        timers.current.add(t);
      }
      // A Character gone from the field while that player's trash grew: K.O.'d or trashed.
      if (now.trash[p] > was.trash[p])
        for (const [h, c] of was.chars)
          if (c.owner === p && !now.chars.has(h))
            add.push({ id: ++seq, kind: 'ko', x: c.x, y: c.y, text: 'K.O.', mine: p === me });
    }
    if (now.over && !was.over && resultWords)
      add.push({ id: ++seq, kind: won ? 'win' : 'loss', x: 0, y: 0, text: resultWords });
    else if (now.turn !== was.turn && !now.over)
      add.push({
        id: ++seq,
        kind: 'turn',
        x: 0,
        y: 0,
        text: turnWords,
        mine: view.turn.activePlayer === me,
      });
    if (!add.length) return;
    // After this paint: the burst is drawn over where things were a moment ago.
    const raf = requestAnimationFrame(() => setBursts((b) => [...b, ...add]));
    const ids = new Set(add.map((a) => a.id));
    const t = setTimeout(
      () => setBursts((b) => b.filter((x) => !ids.has(x.id))),
      add.some((a) => a.kind === 'win' || a.kind === 'loss')
        ? 4200
        : Math.max(LIFE_MS, add.some((a) => a.kind === 'turn') ? TURN_MS : 0) + 300,
    );
    timers.current.add(t);
    void raf;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, board]);

  if (!bursts.length) return null;
  return (
    <div className="fx-layer" aria-hidden="true">
      {bursts.map((b) =>
        b.kind === 'side' ? (
          <div
            key={b.id}
            className={`fx-side ${b.mine ? 'mine' : 'theirs'}`}
            // Only the board: the log and the coach beside it stay as they are.
            style={{ width: b.x }}
          />
        ) : b.kind === 'turn' || b.kind === 'win' || b.kind === 'loss' ? (
          <div
            key={b.id}
            className={`fx-banner fx-${b.kind}${b.kind === 'turn' ? (b.mine ? ' mine' : ' theirs') : ''}`}
          >
            {/* The words are drawn by the stylesheet (fx.css): decoration, not page text. */}
            <span data-t={b.text} />
          </div>
        ) : (
          <div
            key={b.id}
            className={`fx-burst fx-${b.kind} ${b.mine ? 'mine' : 'theirs'}`}
            style={{ left: b.x, top: b.y }}
          >
            <i />
            <span data-t={b.text} />
          </div>
        ),
      )}
      {bursts.some((b) => b.kind === 'win') && <Confetti />}
    </div>
  );
}
