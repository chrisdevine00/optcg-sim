/**
 * The Hint section (learning-ui §2.4, flows F9) and the "staged by the coach" note. A hint is a
 * line, not a move; it runs only on a press (H or the button), from the player's own view, in the
 * coach's own worker. "Do step 1" lines the first action up and the player still commits it.
 */
import { useEffect, useRef } from 'react';
import type { Action } from '@optcg/engine';
import { actionKey, type HintResult } from '@optcg/ai';
import type { G } from '../game/ui.ts';
import { counterOptions } from '../rail/Decision.tsx';
import { lazyPiece } from '../piece.tsx';
import type { HintResultProps } from './HintResult.tsx';

// Its fetch starts now, with the board, not when the first hint is ready.
const loadResult = () => import('./HintResult.tsx');
const Result = lazyPiece<HintResultProps>(loadResult);
void loadResult().catch(() => undefined);

/** The decision is one the planner stages (a Block or Counter step). */
const isDefence = (g: G): boolean => {
  const k = g.view.decision?.kind;
  return g.mine && (k === 'block' || k === 'counter');
};

/** "Stage this" on a defence: the hint's Blocker and Counters into the defence planner. */
function stageDefence(g: G, r: HintResult): void {
  const block = r.viewActions.find((a) => a.type === 'block');
  const blocker = block && block.type === 'block' ? block.blocker : null;
  const opts = counterOptions(g, { blocker, counters: [] });
  const target = blocker ?? g.view.battle?.target ?? '';
  const counters = r.viewActions.flatMap((a) =>
    a.type === 'counter' && opts.has(a.card) ? [{ card: a.card, target }] : [],
  );
  g.setStaging({ blocker, counters });
  const n = counters.length;
  g.ctl.coachAnnounce(
    `Staged the hint: ${blocker ? `block with ${g.nameOf(blocker)}` : 'no block'}, ${n} ${n === 1 ? 'Counter' : 'Counters'}. Check it in the decision panel, then commit.`,
  );
}

/** Words for the one action the coach has lined up. */
export function stagedText(g: G, a: Action): string {
  const who = (h: string) => (g.cardOf(h)?.zone === 'leader' ? 'a Leader' : g.nameOf(h));
  switch (a.type) {
    case 'playCard':
      return `Play ${g.nameOf(a.card)}`;
    case 'giveDon':
      return `Give 1 DON!! to ${who(a.target)}`;
    case 'attack':
      return `Attack ${who(a.target)} with ${who(a.attacker)}`;
    case 'activate':
      return `Use ${who(a.card)}`;
    case 'pick':
      return typeof a.choice === 'string' ? `Choose ${who(a.choice)}` : 'Choose';
    case 'endTurn':
      return 'End your turn';
    default:
      return a.type;
  }
}

/**
 * The action "Do step 1" lined up, shown in the decision panel next to the controls that commit.
 * Nothing happens until the player presses "Do it": the player still commits.
 */
export function StagedNote({ g }: { g: G }) {
  const a = g.ctl.staged;
  if (!a || !g.mine) return null;
  const k = actionKey(a);
  // A stale staging (the position moved on) is not offered.
  if (!g.ctl.actions().some((x) => actionKey(x) === k)) return null;
  return (
    <div className="staged-note" role="group" aria-label="Lined up by the coach">
      <p>
        Lined up by the coach: <b>{stagedText(g, a)}</b>
      </p>
      <div className="coach-actions">
        <button
          type="button"
          id="coach-staged-commit"
          className="btn small primary"
          onClick={() => g.ctl.act(a)}
        >
          Do it
        </button>
        <button type="button" className="btn small" onClick={() => g.ctl.stage(null)}>
          Clear
        </button>
      </div>
    </div>
  );
}

/** The hint, in the coach section or (when the decision panel owns the rail) in the decision. */
export function HintBody({ g }: { g: G }) {
  const coach = g.ctl.coach;
  const h = coach.hint;
  const ref = useRef<HTMLDivElement>(null);
  const signal = coach.hintFocus;
  // H moves focus to the result (DECISIONS L-11): once per press, never when the section merely mounts.
  useEffect(() => {
    if (!coach.takeHintFocus()) return;
    const t = setTimeout(() => ref.current?.focus(), 40);
    return () => clearTimeout(t);
  }, [signal, coach]);
  const opp = g.names.player[g.opp] || 'the opponent';
  const ask = (
    <button type="button" className="btn small primary" onClick={() => coach.askHint()}>
      {h.status === 'idle' ? 'Ask for a hint' : 'Ask again'} <kbd aria-hidden="true">H</kbd>
    </button>
  );
  const found = h.status === 'ready' ? h.result : null;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="coach-result coach-hint"
      role="group"
      aria-label="Hint"
      data-hint={h.status}
    >
      {h.status === 'idle' && (
        <>
          <p className="coach-lead">
            What should I do? The coach plays your turn out and shows a line. It never moves for
            you.
          </p>
          {ask}
          {!g.mine && <p className="subtle">Ask now and it waits for {opp}’s move.</p>}
        </>
      )}
      {h.status === 'waiting' && (
        <>
          <p role="status">Waiting for {opp}’s move.</p>
          <button type="button" className="btn small" onClick={() => coach.discardHint()}>
            Stop <kbd aria-hidden="true">Esc</kbd>
          </button>
        </>
      )}
      {h.status === 'thinking' && (
        <>
          <div className="coach-checking" role="status">
            <span className="coach-bar" aria-hidden="true" />
            <span>Thinking… (Esc to stop)</span>
          </div>
          <button type="button" className="btn small" onClick={() => coach.discardHint()}>
            Stop
          </button>
        </>
      )}
      {h.status === 'failed' && (
        <>
          <p>Couldn’t find a line this time.</p>
          {ask}
        </>
      )}
      {found && (
        <Result
          props={{
            g,
            result: found,
            ask,
            stage: isDefence(g) ? () => stageDefence(g, found) : null,
          }}
          failed={(again) => (
            <>
              <p role="status">The hint did not load.</p>
              <button type="button" className="btn small" onClick={again}>
                Try again
              </button>
            </>
          )}
        />
      )}
    </div>
  );
}
