/** Deck insight (slice 15, D9): the cost curve and the playstyle tags, worked out from the list. */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Card, SetFile } from '@optcg/cards';
import {
  costCurve,
  CURVE_TOP,
  curveWords,
  playstyleTags,
  TAG_MEANING,
  TAG_OVERRIDES,
  TAGS,
} from '../src/decks/insight.ts';
import { DECKS } from '../src/play/setup/decks.ts';

const byId = new Map<string, Card>();
const dir = new URL('../../cards/data/sets/', import.meta.url);
for (const f of readdirSync(dir))
  for (const c of (JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as SetFile).cards)
    byId.set(c.id, c);
const lookup = (id: string) => byId.get(id);
const PACES = ['Aggressive', 'Midrange', 'Control'];
const tagsOf = (leaderName: string, build?: string) => {
  const d = DECKS.find((x) => x.name === leaderName && (!build || x.build === build))!;
  return playstyleTags(d.spec.main, lookup, d.id);
};

describe('the cost curve', () => {
  it('has a bar for every cost from 0 to 8+, and counts every card of every shipped deck', () => {
    for (const d of DECKS) {
      const bars = costCurve(d.spec.main, lookup);
      expect(bars.map((b) => b.label)).toEqual(['0', '1', '2', '3', '4', '5', '6', '7', '8+']);
      expect(bars.reduce((s, b) => s + b.count, 0)).toBe(d.spec.main.length);
      for (const b of bars) expect(b.characters).toBeLessThanOrEqual(b.count);
    }
  });
  it('puts a card of 8 or more in the last bar, and leaves out a card that did not load', () => {
    const big = [...byId.values()].find((c) => (c.cost ?? 0) >= 9 && c.category !== 'Leader')!;
    const bars = costCurve([big.id, big.id, 'NOPE-000'], lookup);
    expect(bars[CURVE_TOP]!.count).toBe(2);
    expect(bars.reduce((s, b) => s + b.count, 0)).toBe(2);
  });
  it('says the curve in words', () => {
    const d = DECKS[0]!;
    expect(curveWords(costCurve(d.spec.main, lookup))).toMatch(
      /^Average cost \d\.\d; the most cards \(\d+\) cost \d\+?\.$/,
    );
    expect(curveWords(costCurve([], lookup))).toBe('No costs to show.');
  });
});

describe('playstyle tags', () => {
  it('every shipped deck gets one or two tags: its pace, then at most one trait', () => {
    for (const d of DECKS) {
      const tags = playstyleTags(d.spec.main, lookup, d.id);
      expect(tags.length, d.id).toBeGreaterThanOrEqual(1);
      expect(tags.length, d.id).toBeLessThanOrEqual(2);
      expect(PACES, d.id).toContain(tags[0]);
      if (tags[1]) expect(PACES, d.id).not.toContain(tags[1]);
      for (const t of tags) expect(TAG_MEANING[t]).toBeTruthy();
    }
  });
  it('reads the decks the way a player would', () => {
    expect(tagsOf('Luffy & Ace')).toEqual(['Aggressive']);
    expect(tagsOf('Kaido')).toEqual(['Control', 'Big bodies']);
    expect(tagsOf('Sabo', 'Counter-heavy')).toEqual(['Aggressive', 'Wide board']);
    expect(tagsOf('Kalgara')).toEqual(['Midrange']);
    expect(tagsOf('Spandam')).toEqual(['Control', 'Big bodies']);
  });
  it('a high average with nothing at the top is Midrange, not Control', () => {
    const five = [...byId.values()].find((c) => c.cost === 5 && c.category === 'Character')!;
    expect(playstyleTags(Array<string>(50).fill(five.id), lookup)[0]).toBe('Midrange');
  });
  it('an empty or unloaded list has no tags', () => {
    expect(playstyleTags([], lookup)).toEqual([]);
    expect(playstyleTags(['NOPE-000'], lookup)).toEqual([]);
  });
  it('the hand-written overrides name real tags, two at most', () => {
    for (const tags of Object.values(TAG_OVERRIDES)) {
      expect(tags.length).toBeLessThanOrEqual(2);
      for (const t of tags) expect(TAGS).toContain(t);
    }
  });
});
