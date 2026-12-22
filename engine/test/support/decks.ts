/** Real tournament lists, pinned in ai/test/fixtures/meta-lists.pinned.json (from docs/research/meta-lists.json), as engine deck specs. */
import { readdirSync, readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { seedRng } from '../../src/index.ts';
import { cards } from '../fixtures/index.ts';
import {
  deckPool,
  randomDeckFrom,
  type DeckPool,
  type NamedDeck,
  type RandomFormat,
} from './random-deck.ts';

export type { NamedDeck, RandomFormat };

interface MetaList {
  leader: string;
  main: { id: string; count: number }[];
  event: string;
}
interface MetaFile {
  archetypes: { leaderId: string; name: string; lists: MetaList[] }[];
}

let decks: NamedDeck[] | undefined;

export function metaDecks(): NamedDeck[] {
  if (!decks) {
    const file = JSON.parse(
      readFileSync(
        new URL('../../../ai/test/fixtures/meta-lists.pinned.json', import.meta.url),
        'utf8',
      ),
    ) as MetaFile;
    decks = file.archetypes.flatMap((a) =>
      a.lists.map((l, i) => ({
        name: `${a.name} ${a.leaderId} #${i + 1}`,
        leader: l.leader,
        main: l.main.flatMap((c) => Array.from({ length: c.count }, () => c.id)),
      })),
    );
  }
  return decks;
}

// ---- Random Standard decks ------------------------------------------------------------------

const pools = new Map<RandomFormat, DeckPool>();

function standardPool(format: RandomFormat): DeckPool {
  let pool = pools.get(format);
  if (!pool) {
    const dir = new URL('../../../cards/data/sets/', import.meta.url);
    const sets = readdirSync(dir)
      .sort()
      .map((file) => JSON.parse(readFileSync(new URL(file, dir), 'utf8')) as { cards: Card[] });
    pool = deckPool(sets, format);
    pools.set(format, pool);
  }
  return pool;
}

/**
 * A seeded, deterministic, Standard-legal deck: a legal or restricted Leader and 50 Standard-legal
 * non-Leader cards in its colours, weighted toward scripted cards (unscripted and keyword-only
 * cards still appear). Respects 4 copies, restricted limits, `anyNumberInDeck`, the Leader's
 * `deckRestriction` and banned pairs; checked with `deckIssues(.., 'standard')`, retrying until
 * clean. `rng` is an engine RNG state, as from `seedRng`.
 */
export function randomStandardDeck(rng: number): { deck: NamedDeck; rng: number } {
  return randomDeck(rng, 'standard');
}

/** As `randomStandardDeck`, for either format: `extra` draws from every set, block 1 included. */
export function randomDeck(rng: number, format: RandomFormat): { deck: NamedDeck; rng: number } {
  return randomDeckFrom(standardPool(format), cards(), rng, format);
}

/** Both seats' decks for a seed, from the seed alone (stable across runs). */
export function standardDecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = randomStandardDeck(seedRng(seed ^ 0x51d3c0de));
  const b = randomStandardDeck(a.rng);
  return [a.deck, b.deck];
}

/** Both seats' Extra Regulation decks for a seed, from the seed alone. */
export function extraDecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = randomDeck(seedRng(seed ^ 0x3e7a0c0d), 'extra');
  const b = randomDeck(a.rng, 'extra');
  return [a.deck, b.deck];
}
