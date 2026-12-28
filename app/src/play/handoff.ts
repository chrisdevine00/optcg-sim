/**
 * A game made on the home screen, waiting for `/play` to show it (design 2026-12-28): the home screen
 * loads the game while its VS shows, then changes the address, so there is no second loading screen.
 */
import type { GameController } from './game/controller.ts';
import type { SetupChoice } from './setup/choice.ts';

export interface ReadyGame {
  choice: SetupChoice;
  ctl: GameController;
}

let ready: ReadyGame | null = null;

export const putReady = (g: ReadyGame): void => {
  ready?.ctl.dispose();
  ready = g;
};
export const hasReady = (): boolean => ready !== null;
export function takeReady(): ReadyGame | null {
  const g = ready;
  ready = null;
  return g;
}

/** The VS stays at least this long after Play is pressed. */
export const VS_MS = 900;
export const vsOver = (since: number): Promise<void> =>
  new Promise((done) => setTimeout(done, Math.max(0, since + VS_MS - performance.now())));
