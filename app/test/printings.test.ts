/** Which printing is drawn (owner, 2026-12-15): a deck's choice, the default, and a sealed pool's. */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { alternateKind, type Card, type SetFile } from '@optcg/cards';
import { artworkIn, firstArt, printingsOf, setDefaultArt } from '../src/art/artChoice.tsx';
import { hitWord, tierOf } from '../src/sealed/hit-fx.ts';
import { artsOf, packsFor, poolArt } from '../src/sealed/model.ts';
import type { SealedEvent } from '../src/sealed/store.ts';

const cards = new Map<string, Card>();
const dir = new URL('../../cards/data/sets/', import.meta.url);
for (const f of readdirSync(dir))
  for (const c of (JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as SetFile).cards)
    cards.set(c.id, c);

const store = new Map<string, string>();
Object.assign(globalThis, {
  window: Object.assign(globalThis, {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    },
  }),
});

describe('the printing drawn', () => {
  const luffy = cards.get('OP18-118')!;
  const [base, alt] = luffy.artworks;

  it('is the deck’s, else the default, else the first', () => {
    expect(artworkIn(luffy, {})).toBe(base);
    setDefaultArt(luffy.id, alt!.artworkId);
    expect(artworkIn(luffy, {})).toBe(alt);
    // A deck can still ask for the base printing.
    expect(artworkIn(luffy, { [luffy.id]: base!.artworkId })).toBe(base);
    // An id the data does not have falls through.
    expect(artworkIn(luffy, { [luffy.id]: 'OP18-118_p99' })).toBe(alt);
    setDefaultArt(luffy.id, null);
    expect(artworkIn(luffy, {})).toBe(base);
  });

  it('a card whose first printing has no scan shows one that has, and offers only those', () => {
    const c = cards.get('P-014')!;
    expect(c.artworks[0]!.imageUrls.full).toBeUndefined();
    const seen = c.artworks.filter((a) => a.imageUrls.full);
    expect(firstArt(c)).toBe(seen[0] ?? c.artworks[0]);
    expect(printingsOf(c)).toEqual(seen.length ? seen : c.artworks.slice(0, 1));
  });
});

describe('the printings of a sealed pool', () => {
  const event = (seed: number): SealedEvent =>
    ({
      id: 't',
      set: 'OP-18',
      seed,
      tier: 'easy',
      packs: packsFor(seed),
      alternates: true,
      opened: 0,
    }) as unknown as SealedEvent;
  // The first seed whose first pack holds an alternate of a Super Rare.
  const found = (() => {
    for (let seed = 1; seed < 5000; seed++) {
      const e = event(seed);
      const at = artsOf(e, cards)[0]!.findIndex((a, i) => {
        const c = cards.get(e.packs[0]![i]!)!;
        return (
          c.rarity === 'SR' &&
          alternateKind(
            c,
            c.artworks.find((x) => x.artworkId === a),
          ) === 'alt'
        );
      });
      if (at >= 0) return { e, at };
    }
    throw new Error('no seed');
  })();

  it('are the same each time, and an event from before has none', () => {
    const { e } = found;
    expect(artsOf(e, cards)).toEqual(artsOf(e, cards));
    const { alternates: _new, ...old } = e;
    expect(
      artsOf(old, cards)
        .flat()
        .every((a) => a === null),
    ).toBe(true);
    expect(poolArt({ ...old, opened: 6 }, cards)).toEqual({});
  });

  it('count from the packs opened so far, and get the bigger show', () => {
    const { e, at } = found;
    const id = e.packs[0]![at]!;
    const art = artsOf(e, cards)[0]![at]!;
    expect(poolArt({ ...e, opened: 0 }, cards)).toEqual({});
    expect(poolArt({ ...e, opened: 1 }, cards)[id]).toBe(art);
    expect(tierOf(cards.get(id))).toBe('super');
    expect(tierOf(cards.get(id), art)).toBe('alt');
    expect(hitWord(cards.get(id), art)).toBe('Alternate art');
  });
});
