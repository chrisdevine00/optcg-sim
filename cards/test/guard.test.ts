/** A bad or missing upstream must never damage the cards we already have (design 2026-12-24). */
import { describe, expect, it } from 'vitest';
import type { Card } from '../src/schema.ts';
import { guard, MAX_CHANGED, sameManifest, unflattened } from '../scripts/guard.ts';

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

/** Update run 52354860797 (PR 21): the source joined lines, and dropped notes it no longer needed. */
describe('what a refresh must not change (guard)', () => {
  const TEXT =
    '[Main] You may give 2 active DON!! cards to 1 of your [Silvers Rayleigh]: Your opponent cannot activate [Blocker] when the card given these DON!! cards attacks during this turn.\n[Counter] Up to 1 of your Characters or [Silvers Rayleigh] gains +2000 power during this battle.';
  const fix = (field: 'cost' | 'types', from: string, to: string) =>
    ({ field, kind: 'override', from, to }) as const;
  const had = card('OP12-016', {
    effectText: TEXT,
    verified: true,
    textFixes: [fix('cost', 'null', '0'), fix('types', '[]', '["Former Roger Pirates"]')],
    fetchedAt: '2026-11-28T01:52:57.905Z',
  });
  /** As the source has it now: the columns are right again, so no fix is recorded. */
  const now = card('OP12-016', {
    effectText: TEXT.replace('\n', ''),
    verified: true,
    textFixes: [],
    fetchedAt: '2026-12-28T18:10:49.260Z',
  });

  it('a lost line break, though the notes on our repairs went with it', () => {
    expect(run([had], [now]).cards.get('OP12-016')).toEqual(had);
    expect(run([had], [now], [], ['OP12-016']).heldText).toEqual([]);
  });

  it('only the notes and the fetch time: the card as it was', () => {
    const noted = { ...had, textFixes: [fix('types', '["Giant"]', '["Former Roger Pirates"]')] };
    expect(run([had], [{ ...noted, fetchedAt: now.fetchedAt }]).cards.get('OP12-016')).toBe(had);
  });

  it('lost apostrophes and line breaks do not count as a broken source', () => {
    const before = many(100, { name: "Kami's", effectText: 'one.\ntwo.' });
    const after = before.map((c) => ({ ...c, name: 'Kamis', effectText: 'one.two.' }));
    after[0] = { ...after[0]!, power: 2000 };
    const out = run(before, after);
    expect(out.degraded).toBeNull();
    expect(out.cards.get('OP01-001')).toMatchObject({
      power: 2000,
      name: "Kami's",
      effectText: 'one.\ntwo.',
    });
    expect(out.cards.get('OP01-002')).toBe(before[1]);
  });

  it('real errata come through, and so does a line break the source puts back', () => {
    const errata = { ...now, effectText: now.effectText.replace('+2000', '+3000') };
    expect(run([had], [errata]).cards.get('OP12-016')!.effectText).toBe(errata.effectText);
    const flat = { ...had, effectText: now.effectText };
    expect(run([flat], [had]).cards.get('OP12-016')!.effectText).toBe(TEXT);
    expect(unflattened("Kami's Island", 'Kamis Island')).toBe("Kami's Island");
    expect(unflattened('Kamis Island', "Kami's Island")).toBe("Kami's Island");
  });

  it('a manifest that differs only in its own notes is the old one', () => {
    const old = { cardCount: 1, sets: [], fetchedAt: 'a', generatedAt: 'a', repairs: { x: 1 } };
    const fresh = { ...old, fetchedAt: 'b', generatedAt: 'b', repairs: { x: 2 } };
    expect(sameManifest(old, fresh)).toBe(true);
    expect(sameManifest(old, { ...fresh, cardCount: 2 })).toBe(false);
  });
});

describe('after review', () => {
  it('a note on a value we already had is not a correction by hand, now or later', () => {
    const note = { field: 'types', kind: 'override', from: '[]', to: '["Test"]' } as const;
    const had = card('OP01-001');
    const noted = { ...had, textFixes: [note] };
    expect(run([had], [noted]).cards.get('OP01-001')).toBe(had);
    const later = run([had], [{ ...noted, effectText: 'new words' }], [], ['OP01-001']);
    expect(later.heldText).toEqual(['OP01-001']);
  });

  it('an apostrophe lost as a line break is gained is still lost', () => {
    const had = "Your opponent's A.\n[Counter] B.";
    expect(unflattened(had, 'Your opponents A.\n\n[Counter] B.')).toBe(had);
  });
});
