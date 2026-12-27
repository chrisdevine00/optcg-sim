/** Watch on the mat: what the bar's buttons are, and what they do (src/play/mat/barContent.tsx). */
import { describe, expect, it, vi } from 'vitest';
import type { GameController, Speed } from '../src/play/game/controller.ts';
import type { G } from '../src/play/game/ui.ts';
import { barContent, type BarExtras } from '../src/play/mat/barContent.tsx';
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
    ctl: { ...c, watching: true },
    me: 'p1',
    names: { player: { p1: 'Red', p2: 'Blue' }, hotseat: false },
    view: {
      result: over ? { winner: 'p1', reason: 'leader hit' } : null,
      turn: { number: 3, phase: 'main', activePlayer: 'p1' },
    },
  } as unknown as G;
  const buttons = () => {
    const now = { ...g, ctl: Object.assign(ctl, { watching: true }) } as unknown as G;
    const x = {
      last: 'Red played Nami',
      trash: null,
      chores: null,
      watch: { playback: playback(c, 2), why: '', toggle: vi.fn() },
    } as unknown as BarExtras;
    const v = barContent(now, x);
    return { v, get: (id: string) => v.buttons.find((b) => b.id === id) };
  };
  return { ctl, buttons };
}

describe('the bar while watching', () => {
  it('says whose turn it is by name, and has the last move', () => {
    const { v } = game().buttons();
    expect(v).toMatchObject({ label: 'Red’s turn', sub: 'Turn 3 · Main', log: true });
    expect(v.buttons.map((b) => [b.label, b.look])).toEqual([
      ['Reasons', 'line'],
      ['Play', 'line'],
      ['Next move', 'gold'],
    ]);
  });

  it('Next move plays one, and stays stopped', () => {
    const { ctl, buttons } = game();
    expect(buttons().get('next-btn')).toMatchObject({ key: '.', disabled: false });
    buttons().get('next-btn')!.onClick!();
    expect(ctl.nextMove).toHaveBeenCalledOnce();
    expect(ctl.speed).toBe('step');
  });

  it('Play runs at the pace the panel holds, and Pause takes its place', () => {
    const { ctl, buttons } = game();
    buttons().get('play-btn')!.onClick!();
    expect(ctl.speed).toBe(2);
    expect(buttons().get('play-btn')).toBeUndefined();
    expect(buttons().get('pause-btn')).toMatchObject({ look: 'gold', key: 'K' });
    buttons().get('pause-btn')!.onClick!();
    expect(ctl.paused).toBe(true);
  });

  it('a move on its way: Next move waits', () => {
    expect(game({ stepWaiting: false }).buttons().get('next-btn')).toMatchObject({
      disabled: true,
    });
  });

  it('paused: Next move goes on for one move, and Play goes on at its pace', () => {
    const next = game({ speed: 0.5, stepWaiting: false, paused: true });
    next.buttons().get('next-btn')!.onClick!();
    expect(next.ctl).toMatchObject({ paused: false, speed: 'step' });

    const play = game({ speed: 0.5, stepWaiting: false, paused: true });
    play.buttons().get('play-btn')!.onClick!();
    expect(play.ctl).toMatchObject({ paused: false, speed: 0.5 });
  });

  it('stopped by a flag between two moves: both buttons let the game go on', () => {
    const next = game({ paused: true });
    next.buttons().get('next-btn')!.onClick!();
    expect(next.ctl).toMatchObject({ paused: false, speed: 'step', stepWaiting: false });
    const play = game({ paused: true });
    play.buttons().get('play-btn')!.onClick!();
    expect(play.ctl).toMatchObject({ paused: false, speed: 2 });
  });

  it('skipping to the end: neither can be used', () => {
    const { buttons } = game({ skipping: true });
    expect(buttons().get('play-btn')).toBeUndefined();
    expect(buttons().get('next-btn')).toMatchObject({ disabled: true });
  });
});

describe('playback', () => {
  it('is the panel’s own controls: Next move from a pause stops at each move', () => {
    const { ctl } = game({ speed: 4, stepWaiting: false, paused: true });
    playback(ctl as unknown as GameController, 4).next();
    expect(ctl).toMatchObject({ paused: false, speed: 'step' });
  });
});
