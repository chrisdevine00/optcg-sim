/** ST09-014 Narikabura Arrow. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  acceptTrigger,
  canPick,
  counterGame,
  finishCounter,
  hand,
  none,
  pick,
  trash,
  trigGame,
  V,
} from './helpers-st0109g6.ts';

const ID = 'ST09-014';
const start = (life: string[]) => counterGame(ID, { life }, [V.c2]);

describe('ST09-014 Narikabura Arrow', () => {
  it('[Counter] with 2 Life: -3000 power to an opponent Character (until the end of the turn)', () => {
    const g = start([V.c1, V.c2]);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.power(g.find('p2', 'characters', V.c2))).toBe(1000);
    finishCounter(g);
  });

  it('it can lower the opponent Leader, and the attacker (the battle in progress)', () => {
    const g = start([V.c1]);
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]); // the 5000 attacker becomes 2000
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(2000);
    finishCounter(g);
    expect(g.life('p1')).toBe(1); // 2000 against a 5000 Leader: the attack fails
  });

  it('with 3 Life cards the effect does nothing (no target is asked)', () => {
    const g = start([V.c1, V.c2, V.c3]);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    expect(g.power(g.find('p2', 'characters', V.c2))).toBe(4000);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start([V.c1, V.c2]);
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c2))).toBe(4000);
    finishCounter(g);
  });

  it('[Trigger] trash 2 cards from your hand: add the top deck card to the top of your Life', () => {
    const g = trigGame(ID, { hand: [V.c1, V.c2, V.c3], deck: [V.c4, V.c5] });
    acceptTrigger(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    accept(g);
    expect(trash(g, 'p1')).toEqual(expect.arrayContaining([V.c1, V.c2]));
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c4);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(false);
  });

  it('[Trigger] needs 2 cards in hand: with 1 card it cannot be activated', () => {
    const g = trigGame(ID, { hand: [V.c1] });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([V.c1, ID]);
  });
});
