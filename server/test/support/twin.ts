/**
 * Test support: a game's twin for one seat. It is the same game, move for move, with other cards in
 * every place that seat was never shown: the other seat's hand, both decks, both face-down Life areas.
 * Whatever that seat is sent must then be the same, to the byte.
 *
 * The twin is a real game, not a doctored position. With the same `entropy` the engine shuffles a
 * deck's places, whatever is in them, so another order of the deck list puts other cards in the same
 * hand, deck and Life. Everything the engine derives from hidden cards on the way (prompts, counts,
 * what it asks and what it skips) is derived anew, which changing the cards of a finished position
 * cannot show.
 */
import {
  autoSkip,
  createGame,
  deckIssues,
  projectForSearch,
  reduce,
  seedRng,
  shuffle,
  type Action,
  type CardLookup,
  type GameEvent,
  type GameSetup,
  type GameState,
  type PlayerId,
} from '@optcg/engine';
import { zoneVisible } from '../../../engine/src/project.ts';
import type { Zone } from '../../../engine/src/state.ts';
import { internals } from '../../../engine/src/testing.ts';
import { diffPaths } from '../../../engine/test/support/diff.ts';
import { hiddenFrom } from '../../../engine/test/support/hidden.ts';
import type { ChallengeFormat } from '../../src/protocol.ts';
import { strangersFor } from './games.ts';

export type Setup = Omit<GameSetup, 'cards'>;
/** One course of a game. After a rewind there are two: the one played on, and the one undone. */
export type Line = readonly Action[];

/** A place in a deck list, as `p1:17`. */
type Place = string;
const SEATS = ['p1', 'p2'] as const;
const place = (seat: PlayerId, i: number): Place => `${seat}:${i}`;

/** Every position of a line, with the place in the deck lists each card id came from. */
interface Played {
  states: GameState[];
  /** The events that led to each state; none for the first. */
  events: GameEvent[][];
  places: Map<string, Place>;
}

/** The twin went another way than the game: `at` is the index of the action. */
class Diverged extends Error {
  constructor(
    readonly at: number,
    readonly what: 'illegal' | 'skip',
    readonly states: GameState[],
  ) {
    super(`${what} at action ${at}`);
  }
}

function playLine(setup: Setup, line: Line, lookup: CardLookup, like?: Played): Played {
  const first = createGame({ ...setup, cards: lookup });
  const states = [first.state];
  const events: GameEvent[][] = [first.events];
  const places = new Map<string, Place>();
  // `createGame` makes the cards in the order of the lists, and the Leader after each.
  const ids = Object.keys(internals(first.state).cards);
  let n = 0;
  for (const seat of SEATS) {
    setup.decks[seat].main.forEach((card, i) => {
      const id = ids[n++]!;
      if (internals(first.state).cards[id]!.card !== card) throw new Error('not the list’s order');
      places.set(id, place(seat, i));
    });
    n++;
  }
  line.forEach((action, i) => {
    const before = states[i]!;
    const skip = (s: GameState) => JSON.stringify(autoSkip(s, { observedByOtherHuman: true }));
    if (like && skip(before) !== skip(like.states[i]!)) throw new Diverged(i, 'skip', states);
    let step;
    try {
      step = reduce(before, action);
    } catch {
      throw new Diverged(i, 'illegal', states);
    }
    for (const [old, now] of internals(step.state).renames)
      if (places.has(old)) places.set(now, places.get(old)!);
    states.push(step.state);
    events.push(step.events);
  });
  return { states, events, places };
}

/** Every position of a line, the start included. */
export const positionsOf = (setup: Setup, line: Line, lookup: CardLookup): GameState[] =>
  playLine(setup, line, lookup).states;

/** The cards an event shows `viewer`, by the rules of the zones; not by what `projectEvents` lets by. */
function shownBy(e: GameEvent, viewer: PlayerId): unknown[] {
  if (e.type === 'CardRevealed' || e.type === 'TriggerRevealed') return [e.instance];
  if (e.type !== 'CardMoved') return [];
  const owner = e.owner as PlayerId;
  const seen =
    e.revealed === true ||
    zoneVisible(e.from as Zone, owner, viewer, e.wasFaceUp === true) ||
    zoneVisible(e.to as Zone, owner, viewer, e.faceUp === true);
  return seen ? [e.instance] : [];
}

/** The places whose cards `viewer` was shown at any time in this line. */
function shownIn({ states, events, places }: Played, viewer: PlayerId): Set<Place> {
  const shown = new Set<Place>();
  const add = (id: unknown) => {
    const p = places.get(id as string);
    if (p) shown.add(p);
  };
  for (const list of events) for (const e of list) shownBy(e, viewer).forEach(add);
  for (const g of states) {
    const hidden = new Set(hiddenFrom(internals(g), viewer));
    for (const id of Object.keys(internals(g).cards)) if (!hidden.has(id)) add(id);
  }
  return shown;
}

export interface Twin {
  setup: Setup;
  /** How many places hold another card than in the game, of each seat's deck. */
  changed: Record<PlayerId, number>;
  /** Places kept although `viewer` was never shown them (see `twinOf`). */
  kept: number;
}

/**
 * The twin of a game for `viewer`. One thing besides what they were shown must stay. The other seat
 * may have picked a card for what it is without showing it, or used an effect their hand allowed;
 * with other cards that move would not have been theirs to make. The cards the move names then stay
 * where they are, and if that is not enough, the **whole hand** that seat held at the moment. So a
 * leak about those cards, at that moment or after it, does not show in this twin. Two things keep
 * that small: up to such a move `viewer` must have been shown the same in both games, or it throws,
 * and `kept` counts the places, for a test to bound.
 *
 * A move of the viewer's own that is no longer legal is a leak, and so is an automatic answer given
 * in one game and not in the other: both throw.
 */
export function twinOf(
  setup: Setup,
  lines: readonly Line[],
  viewer: PlayerId,
  format: ChallengeFormat,
  lookup: CardLookup,
  seed: number,
): Twin {
  const played = lines.map((line) => playLine(setup, line, lookup));
  const fixed = new Set(played.flatMap((p) => [...shownIn(p, viewer)]));
  const kept = new Set<Place>();
  for (;;) {
    const twin = disguise(setup, new Set([...fixed, ...kept]), viewer, format, lookup, seed);
    const failed = played.findIndex((p, k) => {
      try {
        playLine(twin, lines[k]!, lookup, p);
        return false;
      } catch (e) {
        if (!(e instanceof Diverged)) throw e;
        const action = lines[k]![e.at]!;
        const where = `action ${e.at} (${action.player} ${action.type})`;
        if (e.what === 'skip')
          throw new Error(`${where}: hidden cards decide whether it is given automatically`, {
            cause: e,
          });
        if (action.player === viewer)
          throw new Error(`${where}: hidden cards decide whether ${viewer} may do it`, {
            cause: e,
          });
        const seen = [p, e].map(({ states }) => projectForSearch(states[e.at]!, viewer));
        const paths = diffPaths(seen[0], seen[1]);
        if (paths.length)
          throw new Error(
            `${where} is not a move in the twin, and ${viewer} is shown something else before it:\n    ${paths.join('\n    ')}`,
            { cause: e },
          );
        const named = [...JSON.stringify(action).matchAll(/\$[a-z0-9]{7}/g)].map((m) => m[0]);
        const hand = internals(p.states[e.at]!).players[action.player].hand;
        const next = [named, hand]
          .map((ids) => ids.map((id) => p.places.get(id)!).filter((x) => x && !fixed.has(x)))
          .find((places) => places.some((x) => !kept.has(x)));
        if (!next)
          throw new Error(`${where}: ${viewer} can tell hidden cards from it`, { cause: e });
        next.forEach((x) => kept.add(x));
        return true;
      }
    });
    if (failed >= 0) continue;
    const changed = (seat: PlayerId) =>
      twin.decks[seat].main.filter((id, i) => id !== setup.decks[seat].main[i]).length;
    return { setup: twin, changed: { p1: changed('p1'), p2: changed('p2') }, kept: kept.size };
  }
}

/**
 * The same deck lists but for the places not in `fixed`, which are shuffled. In the other seat's deck,
 * a card number with no fixed copy also becomes one that is in neither deck: `viewer` does not know
 * that list. They do know their own, so there only the order changes.
 */
function disguise(
  setup: Setup,
  fixed: ReadonlySet<Place>,
  viewer: PlayerId,
  format: ChallengeFormat,
  lookup: CardLookup,
  seed: number,
): Setup {
  let rng = seedRng(seed);
  const taken = new Set(SEATS.flatMap((p) => setup.decks[p].main));
  const decks = { ...setup.decks };
  for (const seat of SEATS) {
    const { leader, main } = setup.decks[seat];
    const free = main.flatMap((_, i) => (fixed.has(place(seat, i)) ? [] : [i]));
    let cards = free.map((i) => main[i]!);
    if (seat !== viewer) {
      const known = new Set(main.filter((_, i) => fixed.has(place(seat, i))));
      const gone = [...new Set(cards)].filter((id) => !known.has(id));
      const others = strangersFor(setup.decks[seat], gone, taken, lookup, rng);
      cards = cards.map((id) => others.get(id) ?? id);
    }
    [cards, rng] = shuffle(cards, rng);
    const list = [...main];
    free.forEach((i, k) => (list[i] = cards[k]!));
    decks[seat] = { leader, main: list };
    const issues = deckIssues(decks[seat], lookup, format);
    if (issues.length) throw new Error(`the twin's deck is not legal: ${JSON.stringify(issues)}`);
  }
  return { ...setup, decks };
}
