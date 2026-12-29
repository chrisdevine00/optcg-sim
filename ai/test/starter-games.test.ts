/**
 * Every official starter deck (docs/research/starter-decks.json) starts and finishes games against
 * another, with the Pirate AI on both seats: no error, no fallback, no game cut short. Each deck
 * plays twice, once on each seat, against its neighbor in the list. `STARTER_PART=1/4` plays a
 * quarter of the games, for running the parts side by side.
 */
import { describe, expect, it, vi } from 'vitest';
import type { DeckSpec } from '@optcg/engine';
import file from '../../docs/research/starter-decks.json';
import { playMatch } from './support/match.ts';

vi.setConfig({ testTimeout: 600_000 });

const decks = (
  file as unknown as {
    decks: { set: string; leaders: { id: string }[]; main: Record<string, number> }[];
  }
).decks.flatMap((d) =>
  d.leaders.map((l): { name: string; spec: DeckSpec } => ({
    name: `${d.set} ${l.id}`,
    spec: {
      leader: l.id,
      main: Object.entries(d.main).flatMap(([id, n]) => Array.from({ length: n }, () => id)),
    },
  })),
);

const [part, parts] = (process.env.STARTER_PART ?? '1/1').split('/').map(Number) as [
  number,
  number,
];
const games = decks
  .map((d, i) => [i + 1, d.name, decks[(i + 1) % decks.length]!.name] as const)
  .filter(([seed]) => seed % parts === part % parts);
const spec = (name: string) => decks.find((d) => d.name === name)!.spec;

describe('games between the starter decks', () => {
  it.each(games)('seed %i: %s v %s finishes with no error and no fallback', (seed, a, b) => {
    const fallbacks: unknown[] = [];
    const onFallback = (e: unknown) => fallbacks.push(e);
    const r = playMatch({
      seed,
      decks: { p1: spec(a), p2: spec(b) },
      tiers: { p1: 'pirate', p2: 'pirate' },
      seats: { p1: { onFallback }, p2: { onFallback } },
    });
    expect(fallbacks.map(String)).toEqual([]);
    expect(r.capped).toBe(false);
    expect(r.result).not.toBeNull();
  });
});
