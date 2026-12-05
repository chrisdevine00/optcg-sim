/**
 * A sealed deck from a sealed pool (owner, 2026-12-04): the 40 cards an AI opponent plays from its
 * six packs, and the deck "Suggest a deck" offers the player. Not a search: each card gets a value
 * from what is printed on it, and the deck is filled along a cost curve. Deterministic.
 *
 * The values are our reasoning, not measured: no sealed results exist to fit them to. They follow
 * the same directions as the search's own weights (search/heuristic.ts): a body is worth its power
 * for its cost, a Counter makes a card two cards, Blockers and removal are worth more in a format
 * with few of either.
 */
import {
  automation,
  playsFully,
  roleOf,
  SCRIPTED_IDS,
  type BuildRole,
  type Card,
} from '@optcg/cards';
import { SEALED_DECK_SIZE } from '@optcg/engine';
import { eventCounterOf } from '../knowledge.ts';

/** What a role adds to a card's value. */
const ROLE_VALUE: Record<BuildRole, number> = {
  removal: 2.0,
  tempo: 1.2,
  flow: 1.0,
  ramp: 0.8,
  hand: 0.8,
  defence: 0.5,
  topEnd: 0.5,
  other: 0,
};
const KEYWORD_VALUE: Record<string, number> = {
  Blocker: 1.5,
  Rush: 1.5,
  'Double Attack': 1.2,
  Unblockable: 1.0,
  Banish: 0.4,
};

/** How many cards of each cost a 40-card deck wants: cheap plays first, a few finishers. */
export const CURVE: readonly { upTo: number; want: number }[] = [
  { upTo: 1, want: 7 },
  { upTo: 2, want: 7 },
  { upTo: 3, want: 7 },
  { upTo: 4, want: 7 },
  { upTo: 5, want: 5 },
  { upTo: 6, want: 4 },
  { upTo: 99, want: 3 },
];
/** At most this many Events and Stages together: a sealed deck wins with bodies. */
export const MAX_NON_CHARACTERS = 8;

/**
 * A card's value in a sealed deck, about 0 to 8. A Character: its power against what its cost
 * usually buys (cost + 2 thousand), its Counter, its keywords, and what its effect does. An Event
 * or a Stage: what it does, and an Event's [Counter].
 */
/**
 * Cards that play fully and still have no place in a 40-card sealed deck. OP18-117 Buster Call
 * trashes all of your own Life and every Character for up to five Vice Admirals from your deck or
 * trash: a sealed pool rarely holds two of them.
 */
const NOT_FOR_SEALED: ReadonlySet<string> = new Set(['OP18-117']);

export function sealedValue(card: Card): number {
  if (card.category === 'Leader') return -Infinity;
  if (NOT_FOR_SEALED.has(card.id)) return -1;
  // A card whose effect the simulator cannot run yet is not worth a slot (an Event would be dead).
  if (!playsFully(automation(card, SCRIPTED_IDS))) return card.category === 'Character' ? 0.5 : -1;
  const role = ROLE_VALUE[roleOf(card)];
  const hasEffect = (card.effectText ?? '').trim() !== '' ? 0.6 : 0;
  if (card.category !== 'Character') {
    const counter = card.category === 'Event' ? eventCounterOf(card.id) / 1000 : 0;
    return 1 + role + hasEffect + Math.min(counter, 4) * 0.5 - (card.cost ?? 0) * 0.15;
  }
  const cost = card.cost ?? 0;
  const power = (card.power ?? 0) / 1000;
  const body = 3 + (power - (cost + 2)) * 0.8;
  const counter = (card.counter ?? 0) / 1000;
  const keywords = card.keywords.reduce((s, k) => s + (KEYWORD_VALUE[k] ?? 0), 0);
  return body + counter + keywords + role + hasEffect;
}

export interface SealedBuild {
  /** The deck: `SEALED_DECK_SIZE` card numbers when the pool allows, one per copy. */
  main: string[];
  /** The cards left out, best first. */
  bench: string[];
  /** Cards per curve step, in `CURVE` order. */
  curve: number[];
  counters: number;
  blockers: number;
  nonCharacters: number;
}

/**
 * The deck: best cards first, each cost step filled to what the curve wants, then the best of what
 * is left. Leaders in the pool are never played (the Leader is the event Leader).
 */
export function buildSealedDeck(
  pool: readonly string[],
  cards: ReadonlyMap<string, Card>,
  size: number = SEALED_DECK_SIZE,
): SealedBuild {
  const stepOf = (c: Card) => CURVE.findIndex((s) => (c.cost ?? 0) <= s.upTo);
  // One entry per copy, best first; ties by card number so the same pool gives the same deck.
  const ranked = pool
    .map((id, i) => ({ id, i, card: cards.get(id) }))
    .filter(
      (x): x is { id: string; i: number; card: Card } => !!x.card && x.card.category !== 'Leader',
    )
    .map((x) => ({ ...x, value: sealedValue(x.card) }))
    .sort((a, b) => b.value - a.value || (a.id < b.id ? -1 : a.id > b.id ? 1 : a.i - b.i));
  const taken = new Set<number>();
  const curve = CURVE.map(() => 0);
  let nonCharacters = 0;
  const main: string[] = [];
  const take = (x: (typeof ranked)[number]) => {
    taken.add(x.i);
    main.push(x.id);
    curve[stepOf(x.card)]!++;
    if (x.card.category !== 'Character') nonCharacters++;
  };
  // First pass: the curve, with the cap on Events and Stages, and nothing the simulator cannot run.
  for (const x of ranked) {
    if (main.length >= size) break;
    if (x.value <= 0) continue;
    if (curve[stepOf(x.card)]! >= CURVE[stepOf(x.card)]!.want) continue;
    if (x.card.category !== 'Character' && nonCharacters >= MAX_NON_CHARACTERS) continue;
    take(x);
  }
  // Second pass: the best of the rest, whatever its cost (Characters before more Events).
  for (const pass of [true, false])
    for (const x of ranked) {
      if (main.length >= size) break;
      if (taken.has(x.i)) continue;
      if (pass && (x.card.category !== 'Character' || x.value <= 0)) continue;
      take(x);
    }
  const inDeck = main.map((id) => cards.get(id)!);
  return {
    main,
    bench: ranked.filter((x) => !taken.has(x.i)).map((x) => x.id),
    curve,
    counters: inDeck.filter((c) => (c.counter ?? 0) > 0 || eventCounterOf(c.id) > 0).length,
    blockers: inDeck.filter((c) => c.keywords.includes('Blocker')).length,
    nonCharacters,
  };
}

/** "Cost 1 or less: 7 · 2: 7 · ... · 22 cards with a Counter · 4 Blockers": the build in words. */
export function buildWords(b: SealedBuild): string {
  const steps = CURVE.map((s, i) => {
    const from = i === 0 ? null : CURVE[i - 1]!.upTo + 1;
    const label =
      from === null ? `${s.upTo} or less` : s.upTo >= 99 ? `${from} or more` : `${s.upTo}`;
    return `${label}: ${b.curve[i]}`;
  });
  return `By cost, ${steps.join(' · ')}. ${b.counters} cards with a Counter (Counter Events included), ${b.blockers} Blocker${b.blockers === 1 ? '' : 's'}, ${b.nonCharacters} that ${b.nonCharacters === 1 ? 'is an Event or a Stage' : 'are Events or Stages'}.`;
}
