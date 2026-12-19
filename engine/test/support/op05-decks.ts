/**
 * Review m6b-OP-05: random decks built from OP-05 cards (Leader and main deck), for the property
 * tests with OP-05 forced in. Deterministic from the seed. The OP05-060 Luffy Leader is drawn three
 * times as often as the others, and every Luffy deck carries 4 OP05-119 Monkey.D.Luffy (G6, the
 * extra turn), 4 OP05-074 Kid (a DON!! return watcher that the DON!! −10 cost fires), 4 OP05-073 and
 * 4 OP05-077. The other Leaders carry the wave cards of their colours four times: Sabo 4 OP05-080
 * (G5), 4 OP05-087 and 4 OP05-007; Belo Betty and Enel 4 OP05-100 (parked), 4 OP05-107 (G4),
 * 4 OP05-111 (parked) and 4 OP05-103; Rosinante 4 OP05-040 Birdcage (G2), 4 OP05-030, 4 OP05-032
 * and 4 OP05-053 (G3); Sakazuki 4 OP05-053, 4 OP05-080, 4 OP05-087 and 4 OP05-096. Every other card
 * is drawn from the Leader's colours in OP-05.
 */
import { readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const set = JSON.parse(
  readFileSync(new URL('../../../cards/data/sets/OP-05.json', import.meta.url), 'utf8'),
) as { cards: Card[] };
const BASE = set.cards.filter((c) => c.category === 'Leader');
const LUFFY = BASE.find((c) => c.id === 'OP05-060')!;
const LEADERS = [...BASE, LUFFY, LUFFY];
const OTHERS = set.cards.filter((c) => c.category !== 'Leader');
const FORCED: Record<string, string[]> = {
  'OP05-001': ['OP05-080', 'OP05-087', 'OP05-007'],
  'OP05-002': ['OP05-100', 'OP05-107', 'OP05-111', 'OP05-103'],
  'OP05-022': ['OP05-040', 'OP05-030', 'OP05-032', 'OP05-053'],
  'OP05-041': ['OP05-053', 'OP05-080', 'OP05-087', 'OP05-096'],
  'OP05-060': ['OP05-119', 'OP05-074', 'OP05-073', 'OP05-077'],
  'OP05-098': ['OP05-100', 'OP05-107', 'OP05-111', 'OP05-103'],
};

export function op05Deck(rng: number): { deck: NamedDeck; rng: number } {
  let li: number;
  [li, rng] = nextInt(rng, LEADERS.length);
  const leader = LEADERS[li]!;
  const cands = OTHERS.filter((c) => c.colors.every((x) => leader.colors.includes(x)));
  const main: string[] = [];
  for (const id of FORCED[leader.id] ?? []) main.push(id, id, id, id);
  const counts = new Map<string, number>(main.map((id) => [id, 4]));
  while (main.length < 50) {
    let i: number;
    [i, rng] = nextInt(rng, cands.length);
    const c = cands[i]!;
    const n = counts.get(c.id) ?? 0;
    if (n >= 4) continue;
    counts.set(c.id, n + 1);
    main.push(c.id);
  }
  return { deck: { name: `OP-05 ${leader.id}`, leader: leader.id, main }, rng };
}

export function op05DecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = op05Deck(seedRng(seed ^ 0x0b05c0de));
  const b = op05Deck(a.rng);
  return [a.deck, b.deck];
}

/** A fixed list of OP-05 decks, for tests that index `metaDecks()`. */
export function op05MetaDecks(n = 24): NamedDeck[] {
  const out: NamedDeck[] = [];
  for (let i = 0; out.length < n; i++) out.push(...op05DecksFor(i + 1));
  return out.slice(0, n);
}
