/** Test support: what no message may hold before the game is over. */
import { summaryHash, type CardLookup } from '@optcg/engine';
import { internals } from '../../../engine/src/testing.ts';
import { positionsOf, type Line, type Setup } from './twin.ts';

/** Field names of the record, the saved game and the generator. (The skeleton's `key`s are blank.) */
const FIELDS =
  /"(?:entropy|record|versions|seed|snapshots|final|hash|stream|pos|rewinds|undone|intents|token)":|"(?:rng|idRng)":(?!0[,}])|"key":"[^"]/;

/**
 * Looks for this game's secrets in a message: its entropy and seed (and so its generator, which
 * carries the entropy), the hash of any position on the way, the engine's own card ids, and any
 * field that belongs to the record. Returns what it found, or null.
 */
export function secretFinder(
  setup: Setup,
  lines: readonly Line[],
  lookup: CardLookup,
): (text: string) => string | null {
  const hashes = new Set<string>();
  const ids = new Set<string>();
  for (const line of lines)
    for (const state of positionsOf(setup, line, lookup)) {
      hashes.add(summaryHash(state));
      for (const id of Object.keys(internals(state).cards)) ids.add(id);
    }
  return (text) => {
    const field = FIELDS.exec(text);
    if (field) return `the field ${field[0]}`;
    if (setup.entropy && text.includes(setup.entropy)) return 'the entropy';
    if (text.includes(String(setup.seed))) return 'the seed';
    for (const hash of hashes) if (text.includes(hash)) return `the state hash ${hash}`;
    for (const [id] of text.matchAll(/\$[a-z0-9]{7}/g)) if (ids.has(id)) return `the card id ${id}`;
    return null;
  };
}
