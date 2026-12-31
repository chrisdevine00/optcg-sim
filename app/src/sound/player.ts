/**
 * Plays the cues (loaded only while sound is on, and the recordings with it). However much happens, it stays quiet: one cue
 * starts at a time, the same one not again at once, three are heard together at most, and what comes
 * too late is dropped, never saved up.
 */
import type { Heard } from './index.ts';
import { CUES, cuesFor, type Cue } from './cues.ts';

/** Heard together at most; more, and the oldest gives way. */
export const VOICES = 3;
/** Seconds between two starts, and before the same cue again. */
const APART = 0.11;
const AGAIN = 0.3;
/** A small sound waits for this much quiet before it, in seconds. */
const QUIET = 0.2;
/** One that would start later than this is dropped. */
const LATE = 0.6;

/** The recordings' addresses: `./files/hit.2.m4a`. (Never written into the script: the page's policy refuses to fetch that.) */
const urls = import.meta.glob<string>('./files/*.m4a', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
});
/** The recordings of each cue, for `turnOf` to take turns with. */
export const FILES = {} as Record<Cue, string[]>;
for (const path of Object.keys(urls).sort())
  (FILES[path.split('/').at(-1)!.split('.')[0] as Cue] ??= []).push(urls[path]!);

/** Decoded, by cue, once all of a cue's takes are here. (They outlive the audio they were decoded with.) */
const ready = new Map<Cue, AudioBuffer[]>();
const coming = new Map<Cue, Promise<void>>();
/** One that does not come (offline, or not decoded) is asked for again the next time it is needed. */
function fetchCue(ctx: BaseAudioContext, cue: Cue): Promise<void> {
  let p = coming.get(cue);
  if (!p) {
    const one = async (url: string) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${r.status}`);
      return ctx.decodeAudioData(await r.arrayBuffer());
    };
    p = Promise.all(FILES[cue].map(one)).then(
      (takes) => void ready.set(cue, takes),
      () => void coming.delete(cue),
    );
    coming.set(cue, p);
  }
  return p;
}

const said = new Map<Cue, number>();
/** Another take than the last one, so that nothing sounds the same twice running. */
function turnOf(cue: Cue, takes: AudioBuffer[]): AudioBuffer {
  const last = said.get(cue) ?? -1;
  const step = 1 + Math.floor(Math.random() * (takes.length - 1));
  const i = takes.length < 2 ? 0 : last < 0 ? 0 : (last + step) % takes.length;
  said.set(cue, i);
  return takes[i]!;
}

/**
 * A ceiling: under half of full scale nothing changes, and sounds that fall together bend toward it
 * instead of being cut off flat. The input is halved before it, so it holds up to twice full scale.
 */
export function ceiling(): Float32Array<ArrayBuffer> {
  const n = 2049;
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const v = ((2 * i) / (n - 1) - 1) * 2;
    const a = Math.abs(v);
    c[i] = Math.sign(v) * (a < 0.5 ? a : 0.5 + 0.48 * Math.tanh((a - 0.5) / 0.48));
  }
  return c;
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

  readonly out: GainNode;

  constructor(readonly ctx: AudioContext) {
    this.out = ctx.createGain();
    this.out.gain.value = 0.5;
    const top = ctx.createWaveShaper();
    top.curve = ceiling();
    this.out.connect(top).connect(ctx.destination);
    ctx.onstatechange = () => {
      const w = this.waiting;
      this.waiting = null;
      if (w && performance.now() <= w.until) this.play(w.cue, w.until);
    };
    void this.warm();
  }

  /** Gets the recordings ahead, a few at a time, the ones a game needs first in front. */
  private async warm() {
    const all = Object.keys(FILES) as Cue[];
    all.sort((a, b) => Number(CUES[b].rank < 9) - Number(CUES[a].rank < 9));
    const worker = async () => {
      for (let c = all.shift(); c && this.ctx.state !== 'closed'; c = all.shift())
        await fetchCue(this.ctx, c);
    };
    await Promise.all([worker(), worker(), worker()]);
  }

  /** `follows`: the second sound of one moment, meant to come right after the first. */
  play(cue: Cue, until: number, follows = false, loud = 1) {
    const { ctx } = this;
    if (ctx.state !== 'running') {
      // The press that starts the audio is often the move itself. Only the latest waits.
      this.waiting = { cue, until };
      return;
    }
    const takes = ready.get(cue);
    if (!takes) {
      // Still on its way: heard if it comes in time, and never saved up.
      void fetchCue(ctx, cue).then(() => {
        if (ready.has(cue) && ctx.state === 'running' && performance.now() <= until)
          this.play(cue, until, follows, loud);
      });
      return;
    }
    const now = ctx.currentTime;
    const { small, lead = APART * 1000, again = AGAIN * 1000, rank } = CUES[cue];
    const at = Math.max(now, this.next);
    if (
      performance.now() > until ||
      now < this.end ||
      at - now > LATE ||
      at - (this.before.get(cue) ?? -9) < again / 1000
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
    const take = turnOf(cue, takes);
    src.buffer = take;
    // No two cards sound quite the same.
    if (small || cue === 'diceHit') src.playbackRate.value = 0.97 + Math.random() * 0.06;
    const gain = ctx.createGain();
    gain.gain.value = loud;
    src.connect(gain).connect(this.out);
    const v = { src, gain };
    src.onended = () => {
      this.voices = this.voices.filter((x) => x !== v);
    };
    src.start(start);
    this.voices.push(v);
    this.last = start;
    this.next = start + lead / 1000;
    this.before.set(cue, start);
    if (rank === CUES.win.rank) this.end = start + take.duration;
    // For the tests, and for nobody else.
    window.dispatchEvent(new CustomEvent('optcg:sound', { detail: cue }));
  }
}

let desk: Desk | null = null;

function deskOf(ctx: AudioContext): Desk {
  if (desk?.ctx !== ctx) desk = new Desk(ctx);
  return desk;
}

/** Gets ready: the recordings start to come before the first is needed. */
export const open = (ctx: AudioContext) => void deskOf(ctx);

export function play(ctx: AudioContext, cue: Cue, until: number) {
  deskOf(ctx).play(cue, until);
}

export function hear(ctx: AudioContext, m: Heard, until: number) {
  // A die that barely touches is barely heard.
  const loud = m.k === 'dice' && m.m.k === 'hit' ? 0.25 + 0.75 * m.m.force : 1;
  cuesFor(m).forEach((c, i) => deskOf(ctx).play(c, until, i > 0, loud));
}
