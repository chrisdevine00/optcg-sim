/** OP04-010 Tony Tony.Chopper. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, ids, mk } from './helpers-a09g1.ts';

const ID = 'OP04-010';
const BLUGORI = 'OP02-084'; // {Animal}, 3000
const MOMOO = 'OP03-035'; // {Animal}, 4000
const SPHINX = 'OP02-088'; // {Animal}, 6000
const SANJI = 'OP04-007'; // {Alabasta}, 3000, not {Animal}
const EVENT = 'OP03-056';

describe('OP04-010 Tony Tony.Chopper', () => {
  it('[On Play]: plays up to 1 {Animal} Character card with 3000 power or less from your hand', () => {
    const g = mk({ hand: [ID, BLUGORI, V.c3] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', BLUGORI)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID, BLUGORI]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('only {Animal} Characters of 3000 power or less are offered', () => {
    const g = mk({ hand: [ID, BLUGORI, MOMOO, SPHINX, SANJI, EVENT] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', BLUGORI))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', MOMOO))).toBe(false); // 4000
    expect(canPick(g, g.find('p1', 'hand', SPHINX))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', SANJI))).toBe(false); // not {Animal}
    expect(canPick(g, g.find('p1', 'hand', EVENT))).toBe(false);
  });

  it('"up to 1": may play nothing', () => {
    const g = mk({ hand: [ID, BLUGORI] });
    play(g, ID);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([BLUGORI]);
  });

  it('with no candidate in hand the prompt is still asked (max 0), never gated on the hand', () => {
    const g = mk({ hand: [ID, SANJI] });
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max ?? 1).toBeGreaterThanOrEqual(0);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('plays only 1 even with several candidates', () => {
    const g = mk({ hand: [ID, BLUGORI, BLUGORI] });
    play(g, ID);
    pick(g, [g.find('p1', 'hand', BLUGORI)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID, BLUGORI]);
    expect(hand(g, 'p1')).toEqual([BLUGORI]);
  });
});
