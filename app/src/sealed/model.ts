/**
 * A sealed event as data (owner, 2026-12-04). How sealed is played (Bandai's sealed rules sheet,
 * linked from the OP-18 release event; Floor Rules v1.6.0): six packs each, a 40-card deck, a
 * 10-card DON!! deck, deck colour ignored, no 4-copy limit, nothing banned, the unused cards a
 * sideboard you may swap from between games; Swiss rounds, best of one. The Leader here is the
 * six-colour Monkey.D.Luffy ("Rainbow Luffy"), the owner's call: it is what stores run.
 *
 * Pure: the page passes the cards and the saved games in. The rules themselves are the engine's
 * (`deckIssues(..., 'sealed', pool)`); nothing here decides what is legal.
 */
import { alternateKind, openPacks, PACKS, pullArts, type Card, type PackSpec } from '@optcg/cards';
import type { AiTier } from '@optcg/ai';
import { nextInt, seedRng, SEALED_LEADER } from '@optcg/engine';
import { againstAi, type GameMeta } from '../store/types.ts';
import type { SealedEvent, SealedOpponent } from './store.ts';

export const SEALED_SET = 'OP-18';
export const ROUNDS = 3;
export const sealedSpec = (set: string = SEALED_SET): PackSpec => PACKS[set] ?? PACKS[SEALED_SET]!;

/** The opponents of the three rounds: names only, no characters of the series. */
export const OPPONENT_NAMES = ['The harbor regular', 'The deck tinkerer', 'The league veteran'];

/** Six packs from one seed, by the engine's seeded generator: the same seed, the same packs. */
export function packsFor(seed: number, set: string = SEALED_SET): string[][] {
  return openPacks(sealedSpec(set), drawer(seed));
}

/** A run of numbers from one seed, by the engine's seeded generator. */
function drawer(seed: number) {
  let rng = seedRng(seed);
  return (n: number) => {
    let v: number;
    [v, rng] = nextInt(rng, n);
    return v;
  };
}

/**
 * The printing each opened card came as, pack by pack (null: the card's first). Read from the
 * event's seed with a generator of its own, so it is the same each time and changes no pack.
 */
export function artsOf(e: SealedEvent, cards: ReadonlyMap<string, Card>): (string | null)[][] {
  if (!e.alternates) return e.packs.map((p) => p.map(() => null));
  return pullArts(
    sealedSpec(e.set),
    e.packs,
    cards,
    drawer((e.seed ^ 0x5bd1e995) >>> 0),
    e.hitSlot === true,
  );
}

/**
 * The printing to draw of each card of the pool, the deck and the board: the best one opened, from
 * the packs opened so far.
 */
export function poolArt(
  e: SealedEvent,
  cards: ReadonlyMap<string, Card>,
): Readonly<Record<string, string>> {
  const out: Record<string, string> = {};
  artsOf(e, cards)
    .slice(0, e.opened)
    .forEach((p, i) =>
      p.forEach((art, k) => {
        const id = e.packs[i]![k]!;
        const c = cards.get(id);
        if (!art || !c) return;
        const rare = alternateKind(
          c,
          c.artworks.find((a) => a.artworkId === art),
        );
        if (rare || !out[id]) out[id] = art;
      }),
    );
  return out;
}

/** A new event: the player's packs, and each opponent's deck from its own packs. */
export function newEvent(o: {
  id: string;
  seed: number;
  tier: AiTier;
  createdAt: string;
  /** Builds a 40-card deck from a pool (the AI's builder; the page loads it). */
  build: (pool: readonly string[]) => string[];
}): SealedEvent {
  const opponents: SealedOpponent[] = OPPONENT_NAMES.slice(0, ROUNDS).map((name, i) => ({
    name,
    // Each opponent opens its own six packs, from a seed of its own.
    deck: build0(o.build, packsFor(opponentSeed(o.seed, i)).flat()),
  }));
  return {
    id: o.id,
    set: SEALED_SET,
    seed: o.seed,
    createdAt: o.createdAt,
    tier: o.tier,
    packs: packsFor(o.seed),
    alternates: true,
    hitSlot: true,
    opened: 0,
    deck: [],
    opponents,
    started: false,
  };
}
const build0 = (build: (pool: readonly string[]) => string[], pool: string[]) => build(pool);
export const opponentSeed = (seed: number, round: number): number =>
  (Math.imul(seed ^ 0x9e3779b9, round + 2) + 0x7f4a7c15) >>> 0;

/** Every card the player opened, one number per copy. */
export const poolOf = (e: SealedEvent): string[] => e.packs.flat();

/** The pool without the deck: the sideboard, one number per copy. */
export function sideOf(pool: readonly string[], deck: readonly string[]): string[] {
  const left = new Map<string, number>();
  for (const id of deck) left.set(id, (left.get(id) ?? 0) + 1);
  return pool.filter((id) => {
    const n = left.get(id) ?? 0;
    if (n === 0) return true;
    left.set(id, n - 1);
    return false;
  });
}

/** One row per different card, with how many copies. */
export function countCards(ids: readonly string[]): { id: string; count: number }[] {
  const m = new Map<string, number>();
  for (const id of ids) m.set(id, (m.get(id) ?? 0) + 1);
  return [...m].map(([id, count]) => ({ id, count }));
}

/** Cards in the order a deck is read: by cost, then by number. */
export function byCost(
  rows: readonly { id: string; count: number }[],
  cards: ReadonlyMap<string, Card>,
): { id: string; count: number }[] {
  const cost = (id: string) => cards.get(id)?.cost ?? 99;
  return [...rows].sort((a, b) => cost(a.id) - cost(b.id) || (a.id < b.id ? -1 : 1));
}

// --- Deck ids: how a game finds its two decks, and how a round finds its game ---------------------

/** `sealed:<event>:r<round>:me` and `...:opp` (rounds from 1). */
export const sealedDeckId = (eventId: string, round: number, seat: 'me' | 'opp'): string =>
  `sealed:${eventId}:r${round}:${seat}`;

export function parseSealedDeckId(
  id: string,
): { eventId: string; round: number; seat: 'me' | 'opp' } | null {
  const m = /^sealed:([^:]+):r(\d+):(me|opp)$/.exec(id);
  return m ? { eventId: m[1]!, round: Number(m[2]), seat: m[3] as 'me' | 'opp' } : null;
}

/** The address that starts a round. */
export const roundHref = (e: SealedEvent, round: number): string =>
  `/play?p1=${encodeURIComponent(sealedDeckId(e.id, round, 'me'))}&p2=${encodeURIComponent(sealedDeckId(e.id, round, 'opp'))}&opp=${e.tier}&start=1`;

export interface RoundResult {
  round: number;
  opponent: string;
  result: GameMeta['result'] | null;
  /** The saved game that decided it, for its review. */
  gameId: string | null;
}

/**
 * Each round's result, from the saved games: the first finished game played with that round's deck
 * id. A rewound game does not count (its tag says so), as in training records, nor one with a friend.
 */
export function roundResults(
  e: SealedEvent,
  games: readonly { id: string; meta: GameMeta }[],
): RoundResult[] {
  return e.opponents.map((o, i) => {
    const mine = sealedDeckId(e.id, i + 1, 'me');
    const played = games
      .filter((g) => againstAi(g.meta) && g.meta.myDeck === mine && g.meta.tags.length === 0)
      .sort((a, b) => a.meta.endedAt - b.meta.endedAt)[0];
    return {
      round: i + 1,
      opponent: o.name,
      result: played?.meta.result ?? null,
      gameId: played?.id ?? null,
    };
  });
}

/** The next round to play (from 1), or null when all are played. */
export const nextRound = (rs: readonly RoundResult[]): number | null =>
  rs.find((r) => r.result === null)?.round ?? null;

/** "2-1", "1-1-1": wins, losses, and draws when there are any. */
export function recordOf(rs: readonly RoundResult[]): string {
  const n = (r: GameMeta['result']) => rs.filter((x) => x.result === r).length;
  return `${n('won')}-${n('lost')}${n('draw') ? `-${n('draw')}` : ''}`;
}

export { SEALED_LEADER };
