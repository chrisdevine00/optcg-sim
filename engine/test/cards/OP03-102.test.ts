/** OP03-102 Sanji. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, hand, option, V, BLUE } from './helpers.ts';
import { attack, ca, finishBattle, mk, TRIG_CARD, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-102';
const start = (givenDon = 2, life: string[] = [V.c1, V.c2, V.c3]) =>
  mk({ characters: [{ card: ID, don: givenDon }], costArea: ca(3), life, deck: [BLUE, V.c4] });
const sanji = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP03-102 Sanji', () => {
  it('[DON!! x2][When Attacking]: add the top Life card to your hand: add the top deck card to the top of your Life', () => {
    const g = start();
    attack(g, sanji(g));
    accept(g);
    option(g, 'top');
    accept(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([BLUE, V.c2, V.c3]);
    expect(zoneIds(g, 'p1', 'deck')).toEqual([V.c4]);
    finishBattle(g);
  });

  it('the Life card may come from the bottom instead', () => {
    const g = start();
    attack(g, sanji(g));
    accept(g);
    option(g, 'bottom');
    accept(g);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([BLUE, V.c1, V.c2]);
    finishBattle(g);
  });

  it('the Life card added to the hand is not damage: its [Trigger] is not offered', () => {
    const g = start(2, [TRIG_CARD, V.c2]);
    attack(g, sanji(g));
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([TRIG_CARD]);
    expect(dec(g)?.kind).not.toBe('trigger');
    finishBattle(g);
  });

  it('"up to 1": the deck card may be left where it is (the Life card is still added to the hand)', () => {
    const g = start();
    attack(g, sanji(g));
    accept(g);
    option(g, 'top');
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c2, V.c3]);
    expect(zoneIds(g, 'p1', 'deck')).toEqual([BLUE, V.c4]);
    finishBattle(g);
  });

  it('may be declined: nothing moves', () => {
    const g = start();
    attack(g, sanji(g));
    decline(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
    finishBattle(g);
  });

  it('with only 1 DON!! given the ability does not trigger', () => {
    const g = start(1);
    attack(g, sanji(g));
    expect(dec(g)?.kind).not.toBe('optional');
    finishBattle(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
  });
});
