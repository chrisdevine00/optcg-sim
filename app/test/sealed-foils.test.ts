/** Which foil a card of a pack wears (owner, 2026-12-17): by rarity and printing, none below Rare. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { alternateKind, PACKS, pullArts, openPacks, type Card } from '@optcg/cards';
import { finishOf, tierOf } from '../src/sealed/hit-fx.ts';
import { nextInt, seedRng } from '@optcg/engine';

const file = fileURLToPath(new URL('../../cards/data/sets/OP-18.json', import.meta.url));
const cards = new Map(
  (JSON.parse(readFileSync(file, 'utf8')) as { cards: Card[] }).cards.map((c) => [c.id, c]),
);
const card = (id: string) => cards.get(id);
const art = (id: string, label: RegExp) =>
  card(id)!.artworks.find((a) => label.test(a.label ?? ''))!.artworkId;

describe('the foil of a card', () => {
  it('follows its rarity', () => {
    const of = (r: string) => finishOf([...cards.values()].find((c) => c.rarity === r));
    expect(['C', 'UC', 'R', 'L', 'SR', 'SEC'].map(of)).toEqual([
      null,
      null,
      'rare',
      null,
      'super',
      'secret',
    ]);
  });
  it('and its printing', () => {
    expect(finishOf(card('OP18-034'), art('OP18-034', /alternate/i))).toBe('alt');
    expect(finishOf(card('OP18-084'), art('OP18-084', /^SP$/))).toBe('special');
    expect(finishOf(card('OP18-049'), art('OP18-049', /^TR$/))).toBe('special');
    expect(finishOf(card('OP18-031'), art('OP18-031', /manga/i))).toBe('manga');
    expect(finishOf(card('OP18-118'), art('OP18-118', /alternate/i))).toBe('secret');
  });
  it('bursts on the 12th card only, at most once a pack, at the same rates per box', () => {
    const spec = PACKS['OP-18']!;
    // The engine's generator, as the app opens packs: a plain LCG's low bits never reach the
    // 12th card's narrow Leader range.
    let rng = seedRng(11);
    const draw = (n: number) => {
      let v: number;
      [v, rng] = nextInt(rng, n);
      return v;
    };
    const n = 6000;
    const packs = openPacks(spec, draw, n);
    const arts = pullArts(spec, packs, cards, draw, true);
    let alternates = 0;
    let leaders = 0;
    packs.forEach((p, i) =>
      p.forEach((id, k) => {
        const a = arts[i]![k] ?? undefined;
        if (k < 11) expect(tierOf(card(id), a), `${id} at ${k + 1}`).toBeNull();
        const c = card(id)!;
        if (
          alternateKind(
            c,
            c.artworks.find((x) => x.artworkId === a),
          )
        )
          alternates++;
      }),
    );
    // A plain Leader is never last and has no foil; a Leader last is always an alternate art.
    packs.forEach((p, i) => {
      const c = card(p[11]!)!;
      if (c.category === 'Leader') {
        leaders++;
        expect(finishOf(c, arts[i]![11] ?? undefined)).not.toBeNull();
      }
      p.slice(0, 7).forEach((id, k) => {
        if (card(id)!.category === 'Leader')
          expect(finishOf(card(id), arts[i]![k] ?? undefined)).toBeNull();
      });
    });
    // About 1.8 rarer printings in a 24-pack box, the Leaders' alternate arts included.
    expect((alternates / n) * 24).toBeGreaterThan(1.5);
    expect((alternates / n) * 24).toBeLessThan(2.2);
    expect(leaders).toBeGreaterThan(0);
  });
  it('is on the last two cards of a pack, and on no other', () => {
    const spec = PACKS['OP-18']!;
    let s = 5;
    const draw = (n: number) => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) % n;
    const packs = openPacks(spec, draw, 300);
    const arts = pullArts(spec, packs, cards, draw, true);
    packs.forEach((p, i) =>
      p.forEach((id, k) =>
        expect(finishOf(card(id), arts[i]![k] ?? undefined) !== null, `${id} at ${k + 1}`).toBe(
          k >= 10,
        ),
      ),
    );
  });
});
