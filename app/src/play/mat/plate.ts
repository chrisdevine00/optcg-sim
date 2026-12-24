/** What the midline plate's two buttons are now (MatPlate.tsx draws them). */
import { speedLabel, type GameController } from '../game/controller.ts';
import type { G } from '../game/ui.ts';
import type { Playback } from '../../watch/playback.ts';
import {
  cancelAim,
  donDone,
  endTurnButton,
  nextButton,
  pauseButton,
  rewindButton,
  skipButton,
  withCommit,
  type FootBtn,
} from '../rail/Decision.tsx';

/**
 * What End turn (the plate's button and its key) waits for, or null when it is live.
 * An attack being aimed or DON!! being given counts: a tap meant for a card must not end the turn.
 * `steps`: by-hand steps are pending.
 */
export function endTurnWaits(g: G, steps: boolean): string | null {
  const { view } = g;
  if (view.result) return 'the game is over';
  if (steps) return 'after these steps';
  if (g.mine)
    return g.floating || aiming(g) || view.decision?.kind !== 'main' ? 'after this choice' : null;
  return view.turn.activePlayer === g.me ? 'after their choice' : 'on your turn';
}

/** Aiming an attack or giving DON!!: what the next tap is for. */
const aiming = (g: G) => ['target', 'don', 'count'].includes(g.ui.kind);

/**
 * They are the panel's own when what they do has no
 * card to sit beside: Next move and Skip in the opponent's turn, Done or Cancel while aiming. Else
 * End turn, which says what it waits for, and Rewind, which says why it is off.
 */
export function plateButtons(
  g: G,
  steps: boolean,
  commitLabel: string | undefined,
  commitDescribedBy: string | undefined,
): { right: FootBtn; left: FootBtn } {
  const { ctl, view } = g;
  const wait = endTurnWaits(g, steps);
  const end = endTurnButton(g);
  const rewind = rewindButton(g);
  const watching = !g.mine && !steps && !view.result && !ctl.hotseat && !ctl.newHand;
  // (A friend's turn is theirs: nothing of it can be skipped or stepped through.)
  const theirTurn = watching && !ctl.friend && view.turn.activePlayer !== g.me;
  const noRewind = rewind.disabled
    ? 'Nothing to rewind yet.'
    : ctl.canRewind()
      ? undefined
      : ctl.friend
        ? 'The game is over.'
        : 'Rewind is unavailable while a hand is hidden.';
  const right = (): FootBtn => {
    if (g.mine && !steps && view.decision?.kind === 'main' && aiming(g))
      return g.ui.kind === 'don' ? donDone(g) : cancelAim(g);
    if (watching && ctl.paused) return { ...pauseButton(g), sub: 'the game is paused' };
    if (theirTurn && ctl.speed === 'step') return nextButton(g);
    return wait === null
      ? withCommit(end, commitLabel, commitDescribedBy)
      : { ...end, disabled: true, reason: wait };
  };
  return {
    right: right(),
    left: theirTurn
      ? { ...skipButton(g), label: 'Skip', more: ' to my decision' }
      : { ...rewind, disabled: !!noRewind, title: noRewind },
  };
}

/** The panel's Next move. A flag holds the game also where it had stopped: it goes on from there. */
export function watchNext(ctl: GameController, { next }: Playback): void {
  if (ctl.paused) ctl.togglePause();
  next();
}

/**
 * While watching: Next move and Play while the game is stopped, Pause while it runs. Nothing is at the
 * left that cannot be used.
 */
export function watchButtons(g: G, playback: Playback): { right: FootBtn; left: FootBtn | null } {
  const { ctl, view } = g;
  const step = ctl.speed === 'step';
  const next: FootBtn = {
    ...nextButton(g),
    sub: 'then it stops again',
    onClick: () => watchNext(ctl, playback),
    disabled: false,
  };
  const wait = view.result
    ? 'the game is over'
    : ctl.skipping
      ? 'skipping to the end'
      : step && !ctl.stepWaiting && !ctl.paused
        ? `the AI is ${ctl.thinking ? 'thinking' : 'moving'}`
        : null;
  const right = wait ? { ...next, disabled: true, reason: wait } : next;
  if (view.result || ctl.skipping) return { right, left: null };
  if (!step && !ctl.paused)
    return {
      right: {
        ...pauseButton(g),
        sub: `playing at ${speedLabel(ctl.speed)}`,
        onClick: playback.pause,
      },
      left: null,
    };
  return {
    right,
    left: {
      label: 'Play',
      onClick: () => {
        if (ctl.paused) ctl.togglePause();
        if (step) playback.play();
      },
      id: 'play-btn',
    },
  };
}
