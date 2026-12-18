/**
 * Booster packs for sealed play (cards/src/packs.ts): the OP-18 pack file matches the set, a pack
 * holds what its slots say, and the same numbers open the same packs.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openPack, openPacks, PACKS, perPack, type Draw } from '../src/packs.ts';
import type { SetFile } from '../src/schema.ts';

const spec = PACKS['OP-18']!;
const set = JSON.parse(
  readFileSync(fileURLToPath(new URL('../data/sets/OP-18.json', import.meta.url)), 'utf8'),
) as SetFile;
const rarityOf = new Map(set.cards.map((c) => [c.id, c.rarity]));

/** A small seeded generator: tests need repeatable numbers, not the engine's. */
function seeded(seed: number): Draw {
  let s = seed >>> 0;
  return (n) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s % n;
  };
}

describe('the OP-18 pack file', () => {
  it('lists every card of the set once, under its rarity', () => {
    const listed = Object.entries(spec.cards).flatMap(([r, ids]) => ids.map((id) => [id, r]));
    expect(listed).toHaveLength(set.cards.length);
    expect(new Set(listed.map(([id]) => id)).size).toBe(set.cards.length);
    for (const [id, r] of listed) expect(rarityOf.get(id!), id).toBe(r);
  });

  it('is 12 cards a pack, 6 packs a player, and says its odds are an estimate', () => {
    expect(spec.cardsPerPack).toBe(12);
    expect(spec.slots.reduce((s, x) => s + x.count, 0)).toBe(12);
    expect(spec.packsPerPlayer).toBe(6);
    expect(spec.estimate).toBe(true);
    expect(spec.source).toMatch(/does not publish/);
  });

  it('averages 7 Commons or Leaders and 3 Uncommons a pack, and about 4 Leaders a box', () => {
    expect(perPack(spec, 'C') + perPack(spec, 'L')).toBeCloseTo(7, 1);
    expect(perPack(spec, 'UC')).toBe(3);
    expect(perPack(spec, 'L') * 24).toBeCloseTo(4, 1);
    expect(perPack(spec, 'SR') * 24).toBeCloseTo(7, 1);
    expect(perPack(spec, 'SEC') * 24).toBeCloseTo(0.6, 1);
  });
});

describe('opening packs', () => {
  it('a pack is 12 different cards: 7 Commons (one may be a Leader), 3 Uncommons, 2 Rares or better', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const pack = openPack(spec, seeded(seed));
      expect(pack).toHaveLength(12);
      expect(new Set(pack).size).toBe(12);
      const r = pack.map((id) => rarityOf.get(id));
      expect(r.slice(0, 7).every((x) => x === 'C' || x === 'L')).toBe(true);
      expect(r.slice(7, 10)).toEqual(['UC', 'UC', 'UC']);
      expect(r.slice(10).every((x) => x !== 'C' && x !== 'UC')).toBe(true);
    }
  });

  it('the 11th card is a Rare; only the 12th can be above Rare (owner, 2026-12-17)', () => {
    const last = new Set<string>();
    const leaderAt = new Set<number>();
    for (let seed = 1; seed <= 1500; seed++) {
      const pack = openPack(spec, seeded(seed));
      expect(rarityOf.get(pack[10]!), `pack ${seed}`).toBe('R');
      last.add(rarityOf.get(pack[11]!)!);
      pack.forEach((id, i) => rarityOf.get(id) === 'L' && leaderAt.add(i));
    }
    expect([...last].sort()).toEqual(['L', 'R', 'SEC', 'SR']);
    // A Leader comes in place of the 7th Common, or as the 12th card (where it is an alternate art).
    expect([...leaderAt].sort((a, b) => a - b)).toEqual([6, 11]);
  });

  it('the same numbers open the same six packs; other numbers open others', () => {
    const a = openPacks(spec, seeded(42));
    expect(a).toHaveLength(6);
    expect(openPacks(spec, seeded(42))).toEqual(a);
    expect(openPacks(spec, seeded(43))).not.toEqual(a);
  });

  it('over many packs the rare slots follow their odds', () => {
    const seen: Record<string, number> = {};
    const draw = seeded(7);
    const packs = 4000;
    for (let i = 0; i < packs; i++)
      for (const id of openPack(spec, draw)) {
        const r = rarityOf.get(id)!;
        seen[r] = (seen[r] ?? 0) + 1;
      }
    for (const r of ['R', 'SR', 'L', 'SEC'])
      expect(seen[r]! / packs, r).toBeCloseTo(perPack(spec, r), 1);
  });
});
