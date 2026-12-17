/** Which foil a card of a pack wears (owner, 2026-12-17): by rarity and printing, none below Rare. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PACKS, pullArts, openPacks, type Card } from '@optcg/cards';
import { finishOf } from '../src/sealed/hit-fx.ts';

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
      'leader',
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
  it('is on the last two cards of a pack, and on no other', () => {
    const spec = PACKS['OP-18']!;
    let s = 5;
    const draw = (n: number) => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) % n;
    const packs = openPacks(spec, draw, 300);
    const arts = pullArts(spec, packs, cards, draw);
    packs.forEach((p, i) =>
      p.forEach((id, k) =>
        expect(finishOf(card(id), arts[i]![k] ?? undefined) !== null, `${id} at ${k + 1}`).toBe(
          k >= 10,
        ),
      ),
    );
  });
});
