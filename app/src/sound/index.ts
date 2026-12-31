/**
 * Sound effects (docs/design/sound.md): the switch, the browser's audio, and `cue`, which plays one.
 * This half is part of the game's page; the recordings and what plays them (player.ts) are fetched only
 * while sound is on. Nothing here can stop a game: without audio every cue is simply not heard.
 */
import type { GameEvent, PlayerId } from '@optcg/engine';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { GameController } from '../play/game/controller.ts';
import type { Chore } from '../play/game/chores.ts';
import { onDice, type DiceMoment } from '../play/dice/moments.ts';
import type { Cue } from './cues.ts';

/** What a player has who never touched the switch. To have sound on for everyone, change this line. */
export const SOUND_DEFAULT = false;
export const SOUND_KEY = 'optcg.sound.v1';

/** What the game tells the sounds (`GameController.listen`); cues.ts says what is heard of it. */
export type Heard =
  | {
      k: 'moves';
      /** As the screen's player may see them. */
      events: readonly GameEvent[];
      me: PlayerId;
      /** Two players at this screen (hotseat). */
      shared: boolean;
      watching: boolean;
      /** The game is skipping to the player's next decision. */
      skipping: boolean;
      /** Some of it is still to be done by the player's hand (chores.ts). */
      held: boolean;
    }
  | { k: 'byHand'; chore: Chore['kind'] }
  | { k: 'over'; won: boolean }
  | { k: 'dice'; m: DiceMoment }
  /** A puzzle or a drill: right or not. */
  | { k: 'judged'; good: boolean };

// ---------------------------------------------------------------------------------------------
// The switch
// ---------------------------------------------------------------------------------------------

const parse = (v: string | null): boolean =>
  v === 'on' || v === 'off' ? v === 'on' : SOUND_DEFAULT;

function read(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return parse(window.localStorage.getItem(SOUND_KEY));
  } catch {
    return SOUND_DEFAULT;
  }
}

let on = read();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const getSound = (): boolean => on;
export const useSound = (): boolean => useSyncExternalStore(subscribe, getSound, () => false);

function change(next: boolean) {
  on = next;
  arm();
  listeners.forEach((l) => l());
}

/** The player's own press of the switch. On: a sample is played. Off: it is silent at once. */
export function switchSound(next: boolean) {
  try {
    window.localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  change(next);
  if (!next) return;
  // (In the press itself: a browser starts audio for nothing less.)
  wake();
  // The sounds may still be on their way: the sample waits for them.
  cue('turn', 4000);
}

// ---------------------------------------------------------------------------------------------
// The browser's audio
// ---------------------------------------------------------------------------------------------

let audio: AudioContext | null = null;

/**
 * Starts the audio, or starts it again: Safari stops it when the app goes to the background. As
 * "ambient" it plays beside the player's own music and is silent when an iPhone's switch says so.
 */
function wake() {
  try {
    if (!audio) {
      const session = (navigator as { audioSession?: { type: string } }).audioSession;
      if (session) session.type = 'ambient';
      audio = new AudioContext();
      tell((p, ctx) => p.open(ctx));
    }
    if (audio.state !== 'running') audio.resume().catch(() => undefined);
  } catch {
    // No audio here: the game goes on without.
  }
}
/** (Without a press there is nothing to start; what was started may go on.) */
const back = () => {
  if (audio && !document.hidden) wake();
};

const PRESSES = ['pointerup', 'touchend', 'click', 'keydown'];
/** While sound is on, every press makes sure of the audio. Off: it is closed, and what it was playing with it. */
function arm() {
  const set = on ? 'addEventListener' : 'removeEventListener';
  for (const e of PRESSES) window[set](e, wake, { capture: true, passive: true });
  document[set]('visibilitychange', back);
  if (on) return void load();
  audio?.close().catch(() => undefined);
  audio = null;
}

type Player = typeof import('./player.ts');
let player: Promise<Player | null> | null = null;
/** A load that failed is tried again at the next sound. */
const load = () =>
  (player ??= import('./player.ts').catch(() => {
    player = null;
    return null;
  }));

/** Tells the player module, if sound is on and somebody is there to hear it. */
function tell(what: (p: Player, ctx: AudioContext) => void) {
  if (!on || document.hidden) return;
  void load().then((p) => {
    try {
      if (p && on && audio) what(p, audio);
    } catch {
      // A sound that cannot be played is not played.
    }
  });
}

/** Plays a cue now; one that could not start within `patience` ms is dropped. */
export function cue(name: Cue, patience?: number) {
  const until = performance.now() + (patience ?? 400);
  tell((p, ctx) => p.play(ctx, name, until));
}

if (typeof window !== 'undefined') {
  if (on) arm();
  window.addEventListener('storage', (e) => {
    if (e.key === SOUND_KEY) change(parse(e.newValue));
  });
}

// ---------------------------------------------------------------------------------------------
// Where they come from
// ---------------------------------------------------------------------------------------------

/** The sounds of the game on this screen (Game.tsx: both boards, Watch, friend games and lessons). */
export function useGameSound(ctl: GameController) {
  const heard = useSound();
  useEffect(() => {
    if (!heard) return;
    const hear = (m: Heard) => {
      const until = performance.now() + 400;
      tell((p, ctx) => p.hear(ctx, m, until));
    };
    const quiet = [ctl.listen(hear), onDice((m) => hear({ k: 'dice', m }))];
    return () => quiet.forEach((off) => off());
  }, [ctl, heard]);
}

/** A lesson's step (guide/Guide.tsx): done, or "not that". `at`: how many are behind the player. */
export function useStepSound(at: number, done: boolean, notice: string | null) {
  const passed = at + (done ? 1 : 0);
  const was = useRef(passed);
  useEffect(() => {
    const before = was.current;
    was.current = passed;
    if (passed > before) cue('step');
  }, [passed]);
  useEffect(() => {
    if (notice && !done) cue('notYet');
  }, [notice, done]);
}
