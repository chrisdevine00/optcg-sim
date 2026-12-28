/** Random legal decks from cards already loaded: no files are read here, so the server's tests can too. */
import { SCRIPTED_IDS, type Card } from '@optcg/cards';
import { cardMatchesDeckFilter, deckRulesOf } from '../../src/deck.ts';
import { deckIssues, nextInt, type CardLookup, type DeckSpec } from '../../src/index.ts';

export interface NamedDeck extends DeckSpec {
  name: string;
}

export type RandomFormat = 'standard' | 'extra';

export interface DeckPool {
  leaders: Card[];
  others: Card[];
}
const playable = (c: Card, format: RandomFormat): boolean =>
  c.legality[format].status === 'legal' || c.legality[format].status === 'restricted';

/** The cards of `sets` a random deck of this format is drawn from. */
export function deckPool(sets: readonly { cards: Card[] }[], format: RandomFormat): DeckPool {
  // Preview cards stay out: they come and go before release, and every change to the pool reshuffles
  // the fixed games that seeded tests replay.
  const legal = sets.flatMap((set) => set.cards.filter((c) => !c.preview && playable(c, format)));
  return {
    leaders: legal.filter((c) => c.category === 'Leader'),
    others: legal.filter((c) => c.category !== 'Leader'),
  };
}

/** Scripted cards are drawn this many times as often as unscripted ones. */
const SCRIPTED_WEIGHT = 6;

/** `randomDeck` from cards already loaded (see `randomStandardDeck` in decks.ts for how it is drawn). */
export function randomDeckFrom(
  { leaders, others }: DeckPool,
  lookup: CardLookup,
  rng: number,
  format: RandomFormat,
): { deck: NamedDeck; rng: number } {
  for (let attempt = 0; attempt < 200; attempt++) {
    let li: number;
    [li, rng] = nextInt(rng, leaders.length);
    const leader = leaders[li]!;
    const rules = deckRulesOf(leader.id);
    const cands = others.filter(
      (c) =>
        c.colors.every((x) => leader.colors.includes(x)) &&
        !rules.some((r) => 'deckRestriction' in r && cardMatchesDeckFilter(c, r.deckRestriction)) &&
        !(c.legality[format].bannedWith ?? []).includes(leader.id) &&
        !(leader.legality[format].bannedWith ?? []).includes(c.id),
    );
    if (cands.length < 13) continue;
    const weight = (c: Card): number => (SCRIPTED_IDS.has(c.id) ? SCRIPTED_WEIGHT : 1);
    const total = cands.reduce((s, c) => s + weight(c), 0);
    const counts = new Map<string, number>();
    const main: string[] = [];
    let tries = 0;
    while (main.length < 50 && tries++ < 5000) {
      let v: number;
      [v, rng] = nextInt(rng, total);
      let c = cands[0]!;
      for (const x of cands) {
        v -= weight(x);
        if (v < 0) {
          c = x;
          break;
        }
      }
      const std = c.legality[format];
      const unlimited = deckRulesOf(c.id).some((r) => 'anyNumberInDeck' in r);
      const limit = unlimited ? 50 : std.status === 'restricted' ? Math.min(4, std.limit ?? 1) : 4;
      const have = counts.get(c.id) ?? 0;
      if (have >= limit) continue;
      if (have === 0) {
        const conflicts = (std.bannedWith ?? []).some((o) => counts.has(o));
        const reverse = [...counts.keys()].some((o) =>
          (lookup(o)?.legality[format].bannedWith ?? []).includes(c.id),
        );
        if (conflicts || reverse) continue;
      }
      // Copies come in bunches of 1 to 4 so decks mix full playsets with singletons.
      let k: number;
      [k, rng] = nextInt(rng, 4);
      const add = Math.min(k + 1, limit - have, 50 - main.length);
      for (let i = 0; i < add; i++) main.push(c.id);
      counts.set(c.id, have + add);
    }
    if (main.length !== 50) continue;
    const deck = { leader: leader.id, main };
    if (deckIssues(deck, lookup, format).some((i) => i.severity === 'error')) continue;
    return { deck: { ...deck, name: `${format} ${leader.id}` }, rng };
  }
  throw new Error(`randomDeck: no legal ${format} deck found`);
}
