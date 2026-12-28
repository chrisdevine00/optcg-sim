/**
 * Plays the cues (loaded only while sound is on). However much happens, it stays quiet: one cue
 * starts at a time, the same one not again at once, three are heard together at most, and what comes
 * too late is dropped, never saved up.
 */
import type { Heard } from './index.ts';
import { CUES, cuesFor } from './cues.ts';
import { RATE, RECIPES, render, type Cue } from './synth.ts';

/** Heard together at most; more, and the oldest gives way. */
export const VOICES = 3;
/** Seconds between two starts, and before the same cue again. */
const APART = 0.11;
const AGAIN = 0.3;
/** A small sound waits for this much quiet before it, in seconds. */
const QUIET = 0.2;
/** One that would start later than this is dropped. */
const LATE = 0.6;

const samples = new Map<Cue, AudioBuffer>();
function bufferOf(ctx: BaseAudioContext, cue: Cue): AudioBuffer {
  let b = samples.get(cue);
  if (!b) {
    const x = render(cue);
    b = ctx.createBuffer(1, x.length, RATE);
    b.copyToChannel(x, 0);
    samples.set(cue, b);
  }
  return b;
}

interface Voice {
  src: AudioBufferSourceNode;
  gain: GainNode;
}
/** What is playing on one audio context (the switch makes a new one each time it is turned on). */
class Desk {
  voices: Voice[] = [];
  /** When the last cue started, when the next may, and when each was last heard. */
  last = -9;
  next = 0;
  before = new Map<Cue, number>();
  /** The end of the game's own sound: nothing is played over it. */
  end = 0;
  /** The one asked for while the audio was starting. */
  waiting: { cue: Cue; until: number } | null = null;

  constructor(readonly ctx: AudioContext) {
    ctx.onstatechange = () => {
      const w = this.waiting;
      this.waiting = null;
      if (w && performance.now() <= w.until) this.play(w.cue, w.until);
    };
    this.warm(Object.keys(RECIPES) as Cue[]);
  }

  /** Makes the sounds ahead, one at a time, so that none is made while a card is moving. */
  private warm(rest: Cue[]) {
    const cue = rest.pop();
    if (!cue || this.ctx.state === 'closed') return;
    bufferOf(this.ctx, cue);
    setTimeout(() => this.warm(rest), 30);
  }

  /** `follows`: the second sound of one moment, meant to come right after the first. */
  play(cue: Cue, until: number, follows = false) {
    const { ctx } = this;
    if (ctx.state !== 'running') {
      // The press that starts the audio is often the move itself. Only the latest waits.
      this.waiting = { cue, until };
      return;
    }
    const now = ctx.currentTime;
    const { small, lead = APART * 1000, rank } = CUES[cue];
    const at = Math.max(now, this.next);
    if (
      performance.now() > until ||
      now < this.end ||
      at - now > LATE ||
      at - (this.before.get(cue) ?? -9) < AGAIN
    )
      return;
    if (small && !follows && at - this.last < QUIET) return;

    let start = at;
    if (this.voices.length >= VOICES) {
      const old = this.voices.shift()!;
      old.gain.gain.setTargetAtTime(0, at, 0.008);
      old.src.stop(at + 0.04);
      start += 0.04;
    }
    const src = ctx.createBufferSource();
    src.buffer = bufferOf(ctx, cue);
    // No two cards sound quite the same.
    if (small) src.playbackRate.value = 0.96 + Math.random() * 0.08;
    const gain = ctx.createGain();
    src.connect(gain).connect(ctx.destination);
    const v = { src, gain };
    src.onended = () => {
      this.voices = this.voices.filter((x) => x !== v);
    };
    src.start(start);
    this.voices.push(v);
    this.last = start;
    this.next = start + lead / 1000;
    this.before.set(cue, start);
    if (rank === CUES.win.rank) this.end = start + RECIPES[cue].s;
    // For the tests, and for nobody else.
    window.dispatchEvent(new CustomEvent('optcg:sound', { detail: cue }));
  }
}

let desk: Desk | null = null;

export function play(ctx: AudioContext, cue: Cue, until: number, follows = false) {
  if (desk?.ctx !== ctx) desk = new Desk(ctx);
  desk.play(cue, until, follows);
}

export function hear(ctx: AudioContext, m: Heard, until: number) {
  cuesFor(m).forEach((c, i) => play(ctx, c, until, i > 0));
}
