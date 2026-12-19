/** OP03-115 Streusen. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { ca, canPick, mk, TRIG_CARD, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-115';
const start = (hand: string[] = [ID, V.c2, TRIG_CARD], opp: string[] = [V.c1, V.c2, V.c3]) => {
  const g = mk({ hand, costArea: ca(1) }, { characters: opp });
  play(g, ID);
  return g;
};

describe('OP03-115 Streusen', () => {
  it('[On Play] trash 1 card with a [Trigger] from your hand: K.O. up to 1 opposing Character with cost 1 or less', () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p1', 'hand', TRIG_CARD)]);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c2, V.c3]);
    expect(zoneIds(g, 'p1', 'trash')).toEqual([TRIG_CARD]);
  });

  it('only a card with a [Trigger] can be paid for the cost', () => {
    const g = start();
    accept(g);
    expect(canPick(g, g.find('p1', 'hand', TRIG_CARD))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c2))).toBe(false);
  });

  it('"up to 1": the cost is paid but nobody need be K.O.’d', () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p1', 'hand', TRIG_CARD)]);
    none(g);
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c1, V.c2, V.c3]);
    expect(zoneIds(g, 'p1', 'trash')).toEqual([TRIG_CARD]);
  });

  it('may be declined: nothing is trashed or K.O.’d', () => {
    const g = start();
    decline(g);
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c1, V.c2, V.c3]);
    expect(zoneIds(g, 'p1', 'trash')).toEqual([]);
    expectDecision(g, 'main', 'p1');
  });

  it('with no [Trigger] card in hand the cost cannot be paid and no Character is K.O.’d', () => {
    const g = start([ID, V.c2]);
    if (dec(g)?.kind === 'optional') {
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(g);
    }
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c1, V.c2, V.c3]);
  });
});
