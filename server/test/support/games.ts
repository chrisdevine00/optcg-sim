/** Test support: the decks and the random games of the leak tests and the random games. */
import { cardMatchesDeckFilter, deckRulesOf } from '../../../engine/src/deck.ts';
import { deckPool, randomDeckFrom } from '../../../engine/test/support/random-deck.ts';
import { pickAction } from '../../../engine/test/support/pick-action.ts';
import {
  nextInt,
  SEALED_DECK_SIZE,
  SEALED_LEADER,
  seedRng,
  shuffle,
  type CardLookup,
  type DeckSpec,
  type PlayerId,
} from '@optcg/engine';
import type { GameSession } from '../../../app/src/session/index.ts';
import { SETS } from '../../src/cards.gen.ts';
import type { ChallengeFormat } from '../../src/protocol.ts';
import type { SeatDeck } from '../../src/room-store.ts';
import { ARCHETYPES, metaDeck } from './room.ts';

export type Decks = Record<PlayerId, SeatDeck>;
export type Kind = 'meta' | 'standard' | 'extra' | 'sealed';

export const formatOf = (kind: Kind): ChallengeFormat => (kind === 'meta' ? 'standard' : kind);

const pools = {
  standard: deckPool(SETS, 'standard'),
  extra: deckPool(SETS, 'extra'),
};

/** Both seats' decks of one kind, from the seed alone. */
export function decksFor(kind: Kind, seed: number, lookup: CardLookup): Decks {
  let rng = seedRng(seed ^ 0x51d3c0de);
  const one = (): SeatDeck => {
    if (kind === 'meta') {
      let i: number;
      [i, rng] = nextInt(rng, ARCHETYPES);
      return { deck: metaDeck(i) };
    }
    const format = kind === 'extra' ? 'extra' : 'standard';
    const drawn = randomDeckFrom(pools[format], lookup, rng, format);
    rng = drawn.rng;
    const { leader, main } = drawn.deck;
    if (kind !== 'sealed') return { deck: { leader, main } };
    // Everything of the "opened" cards but ten is played, under the sealed Leader.
    return { deck: { leader: SEALED_LEADER, main: main.slice(0, SEALED_DECK_SIZE) }, pool: main };
  };
  return { p1: one(), p2: one() };
}

/**
 * Other cards the owner of `deck` could have had in place of those in `gone`: one new card number for
 * each, legal everywhere, in the Leader's colors, and in neither deck.
 */
export function strangersFor(
  deck: DeckSpec,
  gone: readonly string[],
  taken: ReadonlySet<string>,
  lookup: CardLookup,
  rng: number,
): Map<string, string> {
  const leader = lookup(deck.leader)!;
  const rules = deckRulesOf(leader.id);
  const cands = pools.standard.others.filter(
    (c) =>
      !taken.has(c.id) &&
      c.colors.every((x) => leader.colors.includes(x)) &&
      (['standard', 'extra'] as const).every(
        (f) => c.legality[f].status === 'legal' && !c.legality[f].bannedWith?.length,
      ) &&
      !rules.some((r) => 'deckRestriction' in r && cardMatchesDeckFilter(c, r.deckRestriction)),
  );
  const [ids] = shuffle(
    cands.map((c) => c.id),
    rng,
  );
  return new Map(gone.flatMap((id, i) => (ids[i] === undefined ? [] : [[id, ids[i]]])));
}

/**
 * A legal deck around some cards: four copies of each, and cards from anywhere in the Leader's colors
 * for the rest. For the games of one effect, which random decks hardly ever hold.
 */
export function deckAround(
  leader: string,
  cards: readonly string[],
  lookup: CardLookup,
  seed: number,
): DeckSpec {
  const wanted = Array.from({ length: 13 - cards.length }, (_, i) => `${i}`);
  const rest = strangersFor({ leader, main: [] }, wanted, new Set(cards), lookup, seedRng(seed));
  const main = [...cards, ...rest.values()].flatMap((id) => [id, id, id, id]).slice(0, 50);
  return { leader, main };
}

/**
 * Play a session at random as the room does: the decider's own view gives the moves, and every
 * automatic answer is given at once. Returns the random state to go on with.
 */
export function playAtRandom(
  session: GameSession,
  rng: number,
  until: (session: GameSession) => boolean = () => false,
): number {
  for (let i = 0; ; i++) {
    while (session.autoSkip(true));
    const seat = session.decider();
    if (!seat || until(session)) return rng;
    let action;
    [action, rng] = pickAction(session.view(seat).actions, rng);
    const done = session.apply(seat, action, `m${i.toString(36)}`);
    if (!done.ok) throw new Error(`a move it offered failed: ${done.error}`);
  }
}
