/**
 * The engine's randomness. The state lives inside game state as plain JSON, so every random outcome
 * is reproducible from the game's setup and its actions. Two generators:
 *
 * - `RngState`: mulberry32, a single uint32 seeded by `GameSetup.seed`. Fast, and used everywhere
 *   except server games. Its 32 bits can be searched, so it hides nothing from a determined player.
 * - `WideRng`: ChaCha20 keyed by the 128 bits of `GameSetup.entropy` (friend play). No amount of
 *   output reveals the key or any other output. The state holds the key itself: never show it, or a
 *   hash that covers it, to a player before the game is over.
 *
 * A game's own streams (`State.rng`, `State.idRng`) are a `GameRng`, either of the two, and are drawn
 * from with `gameInt` and `gameShuffle`. The plain functions take a number only: AI search calls
 * them millions of times, and a state that might be an object is several times slower to carry.
 */
import { chacha20Block } from './chacha.ts';

export type RngState = number;

export function seedRng(seed: number): RngState {
  return seed >>> 0;
}

/** Returns a float in [0, 1) and the next RNG state. */
export function nextFloat(state: RngState): [number, RngState] {
  const next = (state + 0x6d2b79f5) >>> 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

/** Returns an integer in [0, n) and the next RNG state. */
export function nextInt(state: RngState, n: number): [number, RngState] {
  const [f, s] = nextFloat(state);
  return [Math.floor(f * n), s];
}

/** Fisher–Yates shuffle; returns a new array and the next RNG state. */
export function shuffle<T>(items: readonly T[], state: RngState): [T[], RngState] {
  const out = items.slice();
  let s = state;
  for (let i = out.length - 1; i > 0; i--) {
    let j: number;
    [j, s] = nextInt(s, i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return [out, s];
}

// ---------------------------------------------------------------------------------------------
// A game's own streams
// ---------------------------------------------------------------------------------------------

export interface WideRng {
  /** The 128-bit key: `GameSetup.entropy`, 32 hex digits. */
  readonly key: string;
  /** Which of the game's two streams (the nonce), so the two never share output. */
  readonly stream: 'game' | 'ids';
  /** 32-bit words of the keystream used so far. */
  readonly pos: number;
}

export type GameRng = RngState | WideRng;

/** Is this a server game (`GameSetup.entropy`), whose players must not learn hidden cards at all? */
export const isServerGame = (s: { readonly rng: GameRng }): boolean => typeof s.rng !== 'number';

/** What `GameSetup.entropy` must look like: 128 bits as lowercase hex. */
export const ENTROPY = /^[0-9a-f]{32}$/;

const NONCE = { game: 1, ids: 2 } as const;

/**
 * The two independent streams of a new game (`State.rng`, `State.idRng`). With `entropy` (already
 * checked against `ENTROPY`) both come from it alone and `seed` is not used.
 */
export function seedStreams(seed: number, entropy?: string): { rng: GameRng; idRng: GameRng } {
  if (entropy !== undefined)
    return {
      rng: { key: entropy, stream: 'game', pos: 0 },
      idRng: { key: entropy, stream: 'ids', pos: 0 },
    };
  return { rng: seedRng(seed), idRng: (Math.imul(seed >>> 0, 2654435761) ^ 0x5bd1e995) >>> 0 };
}

/** The last keystream block made: a draw uses one of its 16 words. A cache only, never state. */
let last: { key: string; stream: string; block: number; words: Uint32Array } | undefined;

function wideInt({ key, stream, pos }: WideRng, n: number): [number, WideRng] {
  const block = Math.floor(pos / 16);
  if (!last || last.block !== block || last.stream !== stream || last.key !== key)
    last = { key, stream, block, words: chacha20Block(key, NONCE[stream], 0, block) };
  // The same scaling as `nextInt`: for a deck the bias is under one part in 80 million.
  return [Math.floor((last.words[pos % 16]! / 4294967296) * n), { key, stream, pos: pos + 1 }];
}

/** `nextInt` for a game's own stream. */
export function gameInt(state: GameRng, n: number): [number, GameRng] {
  return typeof state === 'number' ? nextInt(state, n) : wideInt(state, n);
}

/** `shuffle` for a game's own stream. */
export function gameShuffle<T>(items: readonly T[], state: GameRng): [T[], GameRng] {
  if (typeof state === 'number') return shuffle(items, state);
  const out = items.slice();
  let s = state;
  for (let i = out.length - 1; i > 0; i--) {
    let j: number;
    [j, s] = wideInt(s, i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return [out, s];
}
