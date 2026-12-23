/** Watch on the mat: what the plate's two buttons are, and what they do (src/play/mat/plate.ts). */
import { describe, expect, it, vi } from 'vitest';
import type { GameController, Speed } from '../src/play/game/controller.ts';
import type { G } from '../src/play/game/ui.ts';
import { watchButtons } from '../src/play/mat/plate.ts';
import { playback } from '../src/watch/playback.ts';

/** The pacing part of the controller, by its own rules. */
function game(at: Partial<GameController> = {}, over = false) {
  const ctl = {
    speed: 'step' as Speed,
    paused: false,
    skipping: false,
    thinking: false,
    stepWaiting: true,
    setSpeed: vi.fn((s: Speed) => {
      ctl.speed = s;
      if (s !== 'step') ctl.stepWaiting = false;
    }),
    nextMove: vi.fn(() => {
      ctl.stepWaiting = false;
    }),
    togglePause: vi.fn(() => {
      ctl.paused = !ctl.paused;
    }),
    session: { actionCount: 1 },
    config: {},
    ...at,
  };
  const c = ctl as unknown as GameController;
  const g = {
    ctl: c,
    me: 'p1',
    legal: { attacks: new Map() },
    view: { result: over ? { winner: 'p1' } : null, don: { p1: { active: 0 } } },
  } as unknown as G;
  return { ctl, buttons: () => watchButtons(g, playback(c, 2)) };
}

describe('watchButtons', () => {
  it('stopped: Next move, and Play', () => {
    const { ctl, buttons } = game();
    const { left, right } = buttons();
    expect(right).toMatchObject({ id: 'next-btn', label: 'Next move', key: '.', disabled: false });
    expect(left).toMatchObject({ id: 'play-btn', label: 'Play' });
    right.onClick!();
    expect(ctl.nextMove).toHaveBeenCalledOnce();
    expect(ctl.speed).toBe('step');
  });

  it('Play runs at the pace the panel holds', () => {
    const { ctl, buttons } = game();
    buttons().left!.onClick!();
    expect(ctl.speed).toBe(2);
    expect(buttons().right).toMatchObject({ id: 'pause-btn', sub: 'playing at 2×' });
  });

  it.each([
    [true, 'the AI is thinking'],
    [false, 'the AI is moving'],
  ])('a move on its way (thinking: %s): Next move waits and says why', (thinking, reason) => {
    const { left, right } = game({ stepWaiting: false, thinking }).buttons();
    expect(right).toMatchObject({ id: 'next-btn', disabled: true, reason });
    expect(left?.id).toBe('play-btn');
  });

  it('playing: Pause, and nothing at the left', () => {
    const { ctl, buttons } = game({ speed: 0.5, stepWaiting: false });
    expect(buttons().left).toBeNull();
    expect(buttons().right).toMatchObject({ label: 'Pause', key: 'K', sub: 'playing at 0.5×' });
    buttons().right.onClick!();
    expect(ctl.paused).toBe(true);
  });

  it('paused: Next move goes on for one move, and Play goes on at its pace', () => {
    const next = game({ speed: 0.5, stepWaiting: false, paused: true });
    expect(next.buttons().right).toMatchObject({ id: 'next-btn', disabled: false });
    next.buttons().right.onClick!();
    expect(next.ctl).toMatchObject({ paused: false, speed: 'step' });

    const play = game({ speed: 0.5, stepWaiting: false, paused: true });
    play.buttons().left!.onClick!();
    expect(play.ctl).toMatchObject({ paused: false, speed: 0.5 });
  });

  it('stopped by a flag between two moves: both buttons let the game go on', () => {
    const next = game({ paused: true });
    next.buttons().right.onClick!();
    expect(next.ctl).toMatchObject({ paused: false, speed: 'step', stepWaiting: false });
    const play = game({ paused: true });
    play.buttons().left!.onClick!();
    expect(play.ctl).toMatchObject({ paused: false, speed: 2 });
  });

  it.each([
    ['skipping', game({ skipping: true }), 'skipping to the end'],
    ['over', game({}, true), 'the game is over'],
  ])('%s: neither can be used', (_, { buttons }, reason) => {
    expect(buttons().left).toBeNull();
    expect(buttons().right).toMatchObject({ id: 'next-btn', disabled: true, reason });
  });
});

describe('playback', () => {
  it('is the panel’s own controls: Next move from a pause stops at each move', () => {
    const { ctl } = game({ speed: 4, stepWaiting: false, paused: true });
    playback(ctl as unknown as GameController, 4).next();
    expect(ctl).toMatchObject({ paused: false, speed: 'step' });
  });
});
