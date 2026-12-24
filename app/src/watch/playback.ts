/**
 * What the playback controls of a watched game do, for the panel (WatchPanel.tsx) and the mat's plate
 * (play/mat/plate.ts).
 */
import type { GameController, Speed } from '../play/game/controller.ts';

export type Pace = Exclude<Speed, 'step'>;

export interface Playback {
  play: () => void;
  /** Pause, or go on. */
  pause: () => void;
  /** One move; the game then stops before each one. */
  next: () => void;
}

/** What Watch gives the game's screen for playmat mode, besides its panel. */
export interface WatchOnMat {
  playback: Playback;
  /** Whether the panel is open over the mat. */
  open: boolean;
  setOpen: (open: boolean) => void;
  /** The panel's ways on from the end of a game. */
  onAgain: () => void;
  onNewSeed: () => void;
  onChange: () => void;
}

/** `pace`: what Play runs at. */
export const playback = (ctl: GameController, pace: Pace): Playback => ({
  play: () => ctl.setSpeed(pace),
  pause: () => ctl.togglePause(),
  next: () => {
    if (ctl.speed === 'step') return ctl.nextMove();
    if (ctl.paused) ctl.togglePause();
    ctl.setSpeed('step');
  },
});
