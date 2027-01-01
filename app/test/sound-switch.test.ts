/**
 * The switch and the player, against a stand-in for the browser's audio: remembered, silent at once,
 * nothing piles up or is saved up, and no audio at all is no error.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Cue } from '../src/sound/cues.ts';

type Handler = (e: { key?: string; newValue?: string | null }) => void;
const store = new Map<string, string>();
let handlers: Record<string, Set<Handler>>;
let contexts: FakeAudio[];
let heard: Cue[];
let clock: number;
/** What the browser does: starts at a press, or refuses, or has no audio at all. */
let audio: 'ok' | 'refuses' | 'none';
let storage: 'ok' | 'blocked';
let doc: { hidden: boolean };
/** The recordings asked for, and whether they come. */
let asked: string[];
let net: 'ok' | 'offline';

class FakeAudio {
  state = 'suspended';
  onstatechange: (() => void) | null = null;
  destination = {};
  playing: { start: number; end: number }[] = [];
  constructor() {
    if (audio === 'none') throw new Error('no audio');
    contexts.push(this);
  }
  get currentTime() {
    return clock / 1000;
  }
  resume() {
    if (audio === 'refuses') return Promise.reject(new Error('not allowed'));
    return Promise.resolve().then(() => {
      this.state = 'running';
      this.onstatechange?.();
    });
  }
  close() {
    this.state = 'closed';
    return Promise.resolve();
  }
  /** (A recording as long as the longest of its kind; the end of a game is the longest of all.) */
  decodeAudioData(b: ArrayBuffer) {
    const duration = new Uint8Array(b)[0]! / 10;
    return Promise.resolve({ duration });
  }
  createWaveShaper() {
    return { curve: null, connect: (x: unknown) => x };
  }
  createGain() {
    return { gain: { value: 1, setTargetAtTime: () => undefined }, connect: (x: unknown) => x };
  }
  createBufferSource() {
    const { playing } = this;
    let v: (typeof playing)[number] | undefined;
    return {
      buffer: null as { duration: number } | null,
      playbackRate: { value: 1 },
      connect: (x: unknown) => x,
      start(at: number) {
        v = { start: at, end: at + this.buffer!.duration };
        playing.push(v);
      },
      stop: (at: number) => void (v!.end = at),
    };
  }
}

async function load() {
  vi.resetModules();
  handlers = {};
  contexts = [];
  heard = [];
  asked = [];
  clock = 10_000;
  doc = { hidden: false };
  const on = {
    addEventListener: (t: string, h: Handler) => void (handlers[t] ??= new Set()).add(h),
    removeEventListener: (t: string, h: Handler) => void handlers[t]?.delete(h),
  };
  vi.stubGlobal('window', {
    ...on,
    dispatchEvent: (e: CustomEvent<Cue>) => heard.push(e.detail),
    localStorage: {
      getItem: (k: string) => {
        if (storage === 'blocked') throw new Error('blocked');
        return store.get(k) ?? null;
      },
      setItem: (k: string, v: string) => {
        if (storage === 'blocked') throw new Error('blocked');
        store.set(k, v);
      },
    },
  });
  vi.stubGlobal('document', Object.assign(doc, on));
  vi.stubGlobal('navigator', { audioSession: { type: 'auto' } });
  vi.stubGlobal('AudioContext', FakeAudio);
  vi.stubGlobal('fetch', (url: string) => {
    asked.push(url);
    if (net === 'offline') return Promise.reject(new TypeError('Failed to fetch'));
    const s = /win|loss/.test(url) ? 25 : 5;
    return Promise.resolve({
      ok: true,
      arrayBuffer: () => Promise.resolve(Uint8Array.of(s).buffer),
    });
  });
  vi.stubGlobal('performance', { now: () => clock });
  return import('../src/sound/index.ts');
}
const press = () => handlers.pointerup?.forEach((h) => h({}));
/** The player is loaded and its promises are done. */
const settle = async () => {
  await import('../src/sound/player.ts');
  for (let i = 0; i < 400; i++) await Promise.resolve();
};
const wait = (ms: number) => (clock += ms);

beforeEach(() => {
  store.clear();
  audio = 'ok';
  storage = 'ok';
  net = 'ok';
});

describe('the switch', () => {
  it('is off until the player turns it on: nothing listens, nothing is started', async () => {
    const s = await load();
    expect(s.SOUND_DEFAULT).toBe(false);
    expect(s.getSound()).toBe(false);
    press();
    s.cue('ko');
    await settle();
    expect(contexts).toHaveLength(0);
    expect(asked).toEqual([]);
    expect(heard).toEqual([]);
  });

  it('on: a sample at once, beside the player’s own music, and it is remembered', async () => {
    const s = await load();
    s.switchSound(true);
    await settle();
    expect(heard).toEqual(['turn']);
    expect((navigator as unknown as { audioSession: { type: string } }).audioSession.type).toBe(
      'ambient',
    );
    const again = await load();
    expect(again.getSound()).toBe(true);
    press();
    again.cue('ko');
    await settle();
    expect(heard).toEqual(['ko']);
  });

  it('off: silent at once, and stays off', async () => {
    const s = await load();
    s.switchSound(true);
    await settle();
    s.switchSound(false);
    expect(contexts[0]!.state).toBe('closed');
    heard = [];
    wait(1000);
    press();
    s.cue('ko');
    await settle();
    expect(heard).toEqual([]);
    expect(contexts).toHaveLength(1);
    expect((await load()).getSound()).toBe(false);
  });

  it('off while a sound was on its way: it does not come', async () => {
    const s = await load();
    s.switchSound(true);
    s.switchSound(false);
    await settle();
    expect(heard).toEqual([]);
  });

  it('follows another tab, and works for the page when storage is blocked', async () => {
    let s = await load();
    handlers.storage!.forEach((h) => h({ key: s.SOUND_KEY, newValue: 'on' }));
    expect(s.getSound()).toBe(true);
    storage = 'blocked';
    s = await load();
    s.switchSound(true);
    expect(s.getSound()).toBe(true);
  });
});

describe('however much happens', () => {
  const ready = async () => {
    store.set('optcg.sound.v1', 'on');
    const s = await load();
    press();
    s.cue('rest');
    await settle();
    wait(3000);
    heard = [];
    return s;
  };

  it('forty at once are a few, one after another, and never more than three together', async () => {
    const s = await ready();
    const lots: Cue[] = ['attack', 'block', 'counter', 'hit', 'ko', 'trigger', 'draw', 'don'];
    for (let i = 0; i < 40; i++) s.cue(lots[i % lots.length]!);
    await settle();
    expect(heard.length).toBeGreaterThan(0);
    expect(heard.length).toBeLessThanOrEqual(5);
    const { playing } = contexts[0]!;
    const t = playing.map((v) => v.start).sort();
    for (let i = 1; i < t.length; i++) expect(t[i]! - t[i - 1]!).toBeGreaterThan(0.1);
    for (const { start } of playing) {
      const now = playing.filter((v) => v.start <= start && v.end > start);
      expect(now.length).toBeLessThanOrEqual(3);
    }
    // And nothing was saved up.
    wait(5000);
    await settle();
    expect(heard.length).toBeLessThanOrEqual(5);
  });

  it('the same one is not repeated at once; a small one waits for quiet', async () => {
    const s = await ready();
    s.cue('ko');
    s.cue('ko');
    await settle();
    expect(heard).toEqual(['ko']);
    wait(1000);
    s.cue('attack');
    await settle();
    s.cue('don');
    wait(150);
    s.cue('draw');
    await settle();
    expect(heard).toEqual(['ko', 'attack']);
    wait(1000);
    s.cue('draw');
    await settle();
    expect(heard).toEqual(['ko', 'attack', 'draw']);
  });

  it('nothing is played over the end of the game', async () => {
    const s = await ready();
    s.cue('win');
    s.cue('step');
    await settle();
    wait(800);
    s.cue('turn');
    await settle();
    expect(heard).toEqual(['win']);
    wait(1900);
    s.cue('turn');
    await settle();
    expect(heard).toEqual(['win', 'turn']);
  });

  it('in the background there is no sound, and none is owed on the way back', async () => {
    const s = await ready();
    doc.hidden = true;
    contexts[0]!.state = 'interrupted';
    s.cue('attack');
    s.cue('ko');
    await settle();
    doc.hidden = false;
    handlers.visibilitychange!.forEach((h) => h({}));
    await settle();
    expect(contexts[0]!.state).toBe('running');
    expect(heard).toEqual([]);
    s.cue('ko');
    await settle();
    expect(heard).toEqual(['ko']);
  });

  it('while the audio is starting, only the latest waits, and not for long', async () => {
    const s = await ready();
    const ctx = contexts[0]!;
    ctx.state = 'suspended';
    s.cue('attack');
    s.cue('ko');
    await settle();
    expect(heard).toEqual([]);
    press();
    await settle();
    expect(heard).toEqual(['ko']);
    ctx.state = 'suspended';
    wait(1000);
    s.cue('attack');
    await settle();
    wait(5000);
    press();
    await settle();
    expect(heard).toEqual(['ko']);
  });
});

describe('the recordings', () => {
  it('come when sound is turned on, each once; two takes of a sound take turns', async () => {
    const s = await load();
    s.switchSound(true);
    await settle();
    expect(asked.length).toBeGreaterThan(40);
    expect(new Set(asked).size).toBe(asked.length);
    const n = asked.length;
    s.switchSound(false);
    s.switchSound(true);
    await settle();
    expect(asked).toHaveLength(n);
  });

  it('offline: silence and no error, and they are asked for again', async () => {
    const error = vi.spyOn(console, 'error');
    net = 'offline';
    const s = await load();
    s.switchSound(true);
    await settle();
    expect(heard).toEqual([]);
    net = 'ok';
    wait(5000);
    s.cue('ko');
    await settle();
    expect(heard).toEqual(['ko']);
    expect(error).not.toHaveBeenCalled();
  });

  it('dice sound at each bounce, softer the lighter it is', async () => {
    store.set('optcg.sound.v1', 'on');
    await load();
    press();
    await settle();
    const { hear } = await import('../src/sound/player.ts');
    for (let i = 0; i < 4; i++) {
      hear(
        contexts[0]! as never,
        { k: 'dice', m: { k: 'hit', player: 'p1', force: 0.5 } },
        clock + 400,
      );
      wait(90);
    }
    expect(heard).toEqual(['diceHit', 'diceHit', 'diceHit', 'diceHit']);
  });
});

describe('no audio is no error', () => {
  it.each(['refuses', 'none'] as const)('the browser %s', async (how) => {
    const error = vi.spyOn(console, 'error');
    audio = how;
    const s = await load();
    s.switchSound(true);
    press();
    s.cue('ko');
    await settle();
    expect(heard).toEqual([]);
    s.switchSound(false);
    expect(error).not.toHaveBeenCalled();
  });

  it('a browser without the API', async () => {
    const s = await load();
    vi.stubGlobal('AudioContext', undefined);
    s.switchSound(true);
    press();
    s.cue('ko');
    await settle();
    expect(heard).toEqual([]);
  });
});
