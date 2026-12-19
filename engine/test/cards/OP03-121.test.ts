/** OP03-121 Thunder Bolt. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { ca, canPick, mk, TRIG_CARD, triggerGame, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-121';
const start = (life: string[] = [V.c1, V.c2, V.c3]) => {
  const g = mk({ hand: [ID], costArea: ca(2), life }, { characters: [V.c4, V.c5, V.c6] });
  play(g, ID);
  return g;
};

describe('OP03-121 Thunder Bolt', () => {
  it('[Main] trash 1 card from the top of your Life: K.O. up to 1 opposing Character with cost 5 or less', () => {
    const g = start();
    accept(g);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c2, V.c3]);
    expect(zoneIds(g, 'p1', 'trash')).toContain(V.c1);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c4, V.c6]);
  });

  it('the trashed Life card is not damage: its [Trigger] is not offered and it is not added to the hand', () => {
    const g = start([TRIG_CARD, V.c2, V.c3]);
    accept(g);
    expect(dec(g)?.kind).toBe('choose');
    expect(hand(g, 'p1')).toEqual([]);
    expect(zoneIds(g, 'p1', 'trash')).toContain(TRIG_CARD);
  });

  it('may be declined: no Life card is trashed and nothing is K.O.’d', () => {
    const g = start();
    decline(g);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c4, V.c5, V.c6]);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": the Life card is trashed but nobody need be K.O.’d', () => {
    const g = start();
    accept(g);
    none(g);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c2, V.c3]);
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c4, V.c5, V.c6]);
  });

  it('[Trigger]: K.O. up to 1 opposing Character with cost 5 or less (no cost)', () => {
    const g = triggerGame(ID, {}, [V.c4, V.c6]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c7, V.c6]);
  });
});
