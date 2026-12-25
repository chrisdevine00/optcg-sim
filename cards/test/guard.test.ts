/** A bad or missing upstream must never damage the cards we already have (design 2026-12-24). */
import { describe, expect, it } from 'vitest';
import type { Card } from '../src/schema.ts';
import { guard, MAX_CHANGED } from '../scripts/guard.ts';

const card = (id: string, over: Partial<Card> = {}): Card =>
  ({
    id,
    name: id,
    category: 'Character',
    colors: ['Red'],
    cost: 1,
    power: 1000,
    counter: null,
    life: null,
    attributes: [],
    types: ['Test'],
    effectText: 'old words',
    triggerText: null,
    block: 4,
    artworks: [],
    ...over,
  }) as Card;

const map = (...cards: Card[]) => new Map(cards.map((c) => [c.id, c]));
const many = (n: number, over: Partial<Card> = {}) =>
  Array.from({ length: n }, (_, i) => card(`OP01-${String(i + 1).padStart(3, '0')}`, over));

const run = (prev: Card[], next: Card[], fatals: string[] = [], scripted: string[] = []) =>
  guard({ prev: map(...prev), next: map(...next), fatals, scripted: new Set(scripted) });

const BASE = many(100);
const changed = (i: number, over: Partial<Card>) =>
  BASE.map((c, n) => (n === i ? { ...c, ...over } : c));

describe('guard', () => {
  it('keeps the card we have when its new row cannot be read', () => {
    const out = run(BASE, changed(0, { power: 0 }), ['OP01-001: no-valid-row: shifted']);
    expect(out.cards.get('OP01-001')!.power).toBe(1000);
    expect(out.kept).toEqual(['OP01-001']);
    expect(out.fatals).toEqual([]);
  });

  it('keeps a card that vanished upstream', () => {
    const out = run(BASE, BASE.slice(1));
    expect(out.cards.size).toBe(100);
    expect(out.kept).toEqual(['OP01-001']);
  });

  it('skips a new card it cannot read, and takes the others', () => {
    const out = run(
      BASE,
      [...BASE, card('OP02-001'), card('OP02-002')],
      ['invalid: OP02-001: types empty'],
    );
    expect([...out.cards.keys()].filter((k) => k.startsWith('OP02'))).toEqual(['OP02-002']);
    expect(out.skipped).toEqual(['OP02-001']);
  });

  it("holds a scripted card's changed text, and takes an unscripted one's", () => {
    const next = BASE.map((c, n) => (n < 2 ? { ...c, effectText: 'new words' } : c));
    const out = run(BASE, next, [], ['OP01-001']);
    expect(out.cards.get('OP01-001')!.effectText).toBe('old words');
    expect(out.cards.get('OP01-002')!.effectText).toBe('new words');
    expect(out.heldText).toEqual(['OP01-001']);
  });

  it('takes a preview record over a scripted card: a person typed it', () => {
    const next = changed(0, { effectText: 'official words', preview: 'listed' });
    const out = run(BASE, next, [], ['OP01-001']);
    expect(out.cards.get('OP01-001')!.effectText).toBe('official words');
    expect(out.heldText).toEqual([]);
  });

  it(`takes new cards only when more than ${MAX_CHANGED} cards changed`, () => {
    const next = [
      ...BASE.map((c, n) => (n <= MAX_CHANGED ? { ...c, effectText: 'flat' } : c)),
      card('OP02-001'),
    ];
    const out = run(BASE, next);
    expect(out.degraded).toContain(`${MAX_CHANGED + 1} cards changed`);
    expect(out.cards.get('OP01-001')!.effectText).toBe('old words');
    expect(out.cards.has('OP02-001')).toBe(true);
  });

  it('keeps everything when a source is down', () => {
    const out = run(BASE, []);
    expect(out.cards.size).toBe(100);
    expect(out.degraded).toContain('100 of 100 cards missing');
  });

  it('keeps a block the run could not read', () => {
    expect(run(BASE, changed(0, { block: null })).cards.get('OP01-001')!.block).toBe(4);
  });

  it('leaves a fatal it cannot pin to a card', () => {
    expect(run(BASE, BASE, ['something broke']).fatals).toEqual(['something broke']);
  });

  it("takes a person's new override on a scripted card, and in a run that takes new cards only", () => {
    const fix = { field: 'effectText' as const, kind: 'override' as const, from: 'a', to: 'b' };
    const next = changed(0, { effectText: 'errata', textFixes: [fix] });
    expect(run(BASE, next, [], ['OP01-001']).cards.get('OP01-001')!.effectText).toBe('errata');
    const broken = next.map((c, n) => (n > 0 ? { ...c, effectText: 'flat' } : c));
    const out = run(BASE, broken);
    expect(out.degraded).not.toBeNull();
    expect(out.cards.get('OP01-001')!.effectText).toBe('errata');
    const verified = changed(0, { verified: true, power: 2000 });
    expect(run(BASE, verified.slice(0, 1)).cards.get('OP01-001')!.power).toBe(2000);
  });
});
