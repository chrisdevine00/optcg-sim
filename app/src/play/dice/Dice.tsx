/**
 * The dice on the board while the players roll for who chooses (engine `GameSetup.dice`). This draws the
 * rolls the game has made; it decides none. A throw is worked out from the number (throw.ts), and the
 * game goes on when it lies still (desk.ts).
 *
 * With reduced motion or Calm effects, without WebGL, or where the 3D has not loaded by the first roll,
 * the dice are flat pictures that show each number at once, and nothing waits for them.
 */
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import type { PlayerId } from '@optcg/engine';
import { fxOn } from '../../art/effects.ts';
import type { GameController } from '../game/controller.ts';
import type { Layout } from '../board/layout.ts';
import { diceMoment } from './moments.ts';
import { diceTable } from './places.ts';
import type { DiceStage } from './stage.ts';
import { DiceDesk } from './desk.ts';
import './dice.css';

let ahead: Promise<typeof import('./stage.ts')> | null = null;
/** Fetches the 3D: during the versus screen, or as the board comes up. */
function loadStage() {
  ahead ??= import('./stage.ts').catch((e: unknown) => {
    ahead = null;
    throw e;
  });
  return ahead;
}
/** For the play page, as a game that will roll is made. */
export const loadDiceAhead = () => {
  if (fxOn()) loadStage().catch(() => undefined);
};

/** The engine asks p1 first in every round. */
const thrower = (k: number): PlayerId => (k % 2 ? 'p2' : 'p1');
/** Slower than this, a die let go is tossed as if it had been tapped (pixels a second). */
const FLING = 260;
const FADE_MS = 380;

interface Spot {
  x: number;
  y: number;
  up: number;
}
const spotsOf = (s: DiceStage): Record<PlayerId, Spot> => {
  const of = (p: PlayerId) => ({ ...s.where(p), up: s.up(p) });
  return { p1: of('p1'), p2: of('p2') };
};

const PIPS: Record<number, [number, number][]> = {
  1: [[2, 2]],
  2: [
    [1, 1],
    [3, 3],
  ],
  3: [
    [1, 1],
    [2, 2],
    [3, 3],
  ],
  4: [
    [1, 1],
    [3, 1],
    [1, 3],
    [3, 3],
  ],
  5: [
    [1, 1],
    [3, 1],
    [2, 2],
    [1, 3],
    [3, 3],
  ],
  6: [
    [1, 1],
    [3, 1],
    [1, 2],
    [3, 2],
    [1, 3],
    [3, 3],
  ],
};

export default function Dice({ ctl, L, me }: { ctl: GameController; L: Layout; me: PlayerId }) {
  // What was rolled, whether or not it may be told yet.
  const rolls = (ctl.session.view(me).rolls ?? []).flatMap((r) =>
    [r.p1, r.p2].filter((v) => v !== undefined),
  );
  const n = rolls.length;
  const open = ctl.opening() || ctl.held();
  const [mode, setMode] = useState<'loading' | 'live' | 'flat'>(() =>
    fxOn() ? 'loading' : 'flat',
  );
  const [gone, setGone] = useState(!open);
  if (open && gone) {
    // Rewound to the roll after the picture had gone: it is made again.
    setGone(false);
    if (mode === 'live') setMode('loading');
  }
  const [desk] = useState(() => new DiceDesk(ctl));
  useEffect(() => {
    ctl.useDice(desk);
    return () => {
      const waited = desk.held();
      desk.reset();
      ctl.useDice(null);
      if (waited) void ctl.pump();
    };
  }, [ctl, desk]);
  const table = useMemo(() => diceTable(L, me), [L, me]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<DiceStage | null>(null);
  /** How many dice were thrown, and which of them lie still. */
  const thrown = useRef(n);
  const still = useRef(new Set<number>());
  const fling = useRef<{ x: number; y: number } | null>(null);
  /** Where the dice lie, once they are drawn. */
  const [spots, setSpots] = useState<Record<PlayerId, Spot> | null>(null);
  const latest = useRef({ table, rolls });
  useEffect(() => {
    latest.current = { table, rolls };
  });

  const dead = gone || !open;
  useEffect(() => {
    if (mode !== 'loading' || dead) return;
    let off = false;
    loadStage().then(
      (m) => {
        if (off || !canvas.current) return;
        try {
          const s = new m.DiceStage(canvas.current, latest.current.table, me, {
            rest: (p) => {
              // The oldest of this player's dice still in the air.
              for (let k = 0; k < thrown.current; k++)
                if (thrower(k) === p && !still.current.has(k)) {
                  still.current.add(k);
                  break;
                }
              let all = 0;
              while (still.current.has(all)) all++;
              const [a, b] = latest.current.rolls.slice(all - 2, all);
              if (all > 0 && all % 2 === 0 && all === thrown.current)
                diceMoment({ k: 'result', winner: a === b ? null : a! > b! ? 'p1' : 'p2' });
              desk.lies(all);
            },
            moved: () => {
              const at = stage.current;
              if (at) setSpots(spotsOf(at));
            },
            lost: () => setMode('flat'),
          });
          stage.current = s;
          setSpots(spotsOf(s));
          still.current = new Set();
          latest.current.rolls.forEach((v, k) => {
            s.put(thrower(k), v);
            still.current.add(k);
          });
          thrown.current = latest.current.rolls.length;
          desk.draw({ hurry: () => s.hurry() });
          setMode('live');
        } catch {
          setMode('flat');
        }
      },
      () => !off && setMode('flat'),
    );
    return () => {
      off = true;
    };
  }, [mode, dead, desk, me]);

  // The picture goes when the hands come, and with it all it held of the graphics card.
  useEffect(() => {
    if (open) return;
    const t = setTimeout(() => setGone(true), FADE_MS);
    return () => clearTimeout(t);
  }, [open]);
  useEffect(() => {
    if (mode !== 'live') return;
    return () => {
      desk.draw(null);
      stage.current?.dispose();
      stage.current = null;
    };
  }, [mode, gone, desk]);

  useEffect(() => stage.current?.lay(table), [table]);

  // Whose die is to be rolled at this screen now.
  const turn = ctl.view().decision;
  const mine = !ctl.sending && ctl.myDecision() && turn?.kind === 'roll' ? turn.player : null;
  // Between friends the number comes from the server: until then the die is shaken in the hand.
  const waits = ctl.sending && turn?.kind === 'roll' && turn.player === me;
  const shaken = useRef(false);

  // Each roll the game has made is thrown.
  useEffect(() => {
    if (mode === 'loading') {
      thrown.current = Math.min(thrown.current, n);
      // Rolled before the 3D was here: this game's dice are flat.
      if (n > thrown.current) queueMicrotask(() => setMode('flat'));
      return;
    }
    const s = stage.current;
    if (n < thrown.current) {
      // Rewound.
      thrown.current = n;
      still.current = new Set(rolls.keys());
      fling.current = null;
      s?.clear();
      rolls.slice(-2).forEach((v, i, l) => s?.put(thrower(n - l.length + i), v));
      return;
    }
    for (let k = thrown.current; k < n; k++) {
      const p = thrower(k);
      thrown.current = k + 1;
      if (s) {
        try {
          s.throw(p, rolls[k]!, p === me || ctl.hotseat ? (fling.current ?? undefined) : undefined);
        } catch {
          // No throw was found: the number is told without one.
          queueMicrotask(() => setMode('flat'));
        }
      } else {
        diceMoment({ k: 'rest', player: p, value: rolls[k]! });
        const a = rolls[k - 1];
        if (k % 2)
          diceMoment({
            k: 'result',
            winner: a === rolls[k] ? null : a! > rolls[k]! ? 'p1' : 'p2',
          });
      }
      fling.current = null;
    }
    // (After the throws: a die that was thrown is no longer held, and one that was refused is put down.)
    if (waits !== shaken.current) {
      shaken.current = waits;
      if (waits) s?.hold(me);
      else {
        s?.drop(me);
        fling.current = null;
      }
    }
  });

  const roll = (from: { x: number; y: number } | null) => {
    fling.current = from;
    if (!ctl.roll()) stage.current?.drop(mine ?? me);
  };

  /** The die is in the player's hand: the ring where it lay goes. */
  const [lifted, setLifted] = useState(false);
  const drag = useRef<{ id: number; path: { x: number; y: number; t: number }[] } | null>(null);
  const at = (e: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    // (A tablet's page may be scaled.)
    const k = r.width / table.page.w || 1;
    return {
      x: table.page.x + (e.clientX - r.left) / k,
      y: table.page.y + (e.clientY - r.top) / k,
      t: e.timeStamp,
    };
  };
  const down = (e: PointerEvent) => {
    if (!mine || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, path: [at(e)] };
    setLifted(true);
    stage.current?.hold(mine, at(e));
  };
  const move = (e: PointerEvent) => {
    if (drag.current?.id !== e.pointerId || !mine) return;
    drag.current.path.push(at(e));
    stage.current?.hold(mine, at(e));
  };
  const up = (e: PointerEvent) => {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    drag.current = null;
    setLifted(false);
    if (e.type === 'pointercancel') return stage.current?.drop(mine ?? me);
    // How fast the hand went in its last moments.
    const end = at(e);
    const from = d.path.find((p) => end.t - p.t < 90) ?? end;
    const s = Math.max(0.016, (end.t - from.t) / 1000);
    const v = { x: (end.x - from.x) / s, y: (end.y - from.y) / s };
    roll(Math.hypot(v.x, v.y) > FLING ? v : null);
  };

  if (gone) return null;
  const seen = ctl.view().rolls ?? [];
  const last = seen.at(-1);
  const both = last?.p1 !== undefined && last.p2 !== undefined;
  const winner = both && last.p1 !== last.p2 ? (last.p1! > last.p2! ? 'p1' : 'p2') : null;
  const place = (p: PlayerId) => (mode === 'live' && spots?.[p]) || table.sides[p].home;
  const ring = mine ?? (desk.inAir() === 0 ? winner : null);
  const spot = ring && place(ring);
  const hit = mine && place(mine);
  return (
    <div
      className={`dice${open ? '' : ' out'}`}
      data-testid="dice"
      data-mode={mode}
      data-rolled={n}
      data-air={desk.inAir()}
      data-up={spots ? `${spots.p1.up} ${spots.p2.up}` : undefined}
      aria-hidden="true"
    >
      {spot && !lifted && (
        <i
          key={ring + (mine ? 'roll' : 'won')}
          className={`dice-ring${mine ? ' yours' : ''}`}
          style={{ left: spot.x, top: spot.y, width: table.edge * 2.3 }}
        />
      )}
      {mode === 'flat' ? (
        (['p1', 'p2'] as const).map((p) => {
          const v = last?.[p] ?? null;
          const { home } = table.sides[p];
          return (
            <svg
              key={p}
              className={`die-flat ${p === me ? 'black' : 'gold'}${v === null ? ' blank' : ''}`}
              data-player={p}
              data-value={v ?? undefined}
              viewBox="0 0 100 100"
              style={{ left: home.x, top: home.y, width: table.edge }}
            >
              <rect x="2" y="2" width="96" height="96" rx="17" />
              {(PIPS[v ?? 1] ?? []).map(([x, y]) => (
                <circle key={`${x}${y}`} cx={x * 25} cy={y * 25} r="9.5" />
              ))}
            </svg>
          );
        })
      ) : (
        <canvas
          ref={canvas}
          style={{
            left: table.page.x,
            top: table.page.y,
            width: table.page.w,
            height: table.page.h,
          }}
        />
      )}
      {hit && (
        <div
          className="dice-hit"
          data-testid="my-die"
          style={{ left: hit.x, top: hit.y, width: Math.max(64, table.edge * 1.7) }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        />
      )}
    </div>
  );
}
