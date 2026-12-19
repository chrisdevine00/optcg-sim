/** OP07-056 Slave Arrow. */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, decline, dec, expectDecision, hand, pick, times } from './helpers.ts';
import {
  BLUE_LEADER,
  canPick,
  cardsOf,
  counterStep,
  damageWithP2,
  finishOrder,
  useCounter,
  V,
} from './helpers-op07g1.ts';

const ID = 'OP07-056';

const start = (mine: string[] = [V.c1, V.c3, V.c5]) =>
  counterStep({
    leader: BLUE_LEADER,
    hand: [ID],
    characters: mine,
    costArea: { active: 3, rested: 0 },
  });

describe('OP07-056 Slave Arrow', () => {
  it("[Counter] you may return 1 of your Characters with a cost of 2 or more to the owner's hand: up to 1 of your Leader or Character gains +4000 power during this battle", () => {
    const g = start();
    useCounter(g, ID);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false); // cost 1
    pick(g, [g.find('p1', 'characters', V.c5)]);
    expect(hand(g, 'p1')).toEqual([V.c5]);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('the Character that was returned is not a target; another Character may get the +4000', () => {
    const g = start();
    useCounter(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c5)]);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c1, V.c3].sort());
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(9000);
  });

  it('declining the return: nothing is returned and nobody gets +4000 (the Event is already played)', () => {
    const g = start();
    useCounter(g, ID);
    decline(g);
    expect(g.zone('p1', 'characters')).toHaveLength(3);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(ID);
  });

  it('with only Characters of cost 1 the return cannot be paid, so the effect cannot be used', () => {
    const g = start([V.c1]);
    useCounter(g, ID);
    if (dec(g)?.kind === 'optional') {
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(g);
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: draw 2 cards and place 2 cards from your hand at the bottom of your deck', () => {
    const g = damageWithP2(ID, {
      leader: BLUE_LEADER,
      hand: [V.c4],
      deck: [V.c6, V.c7, ...times(4, BLUE)],
    });
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1').sort()).toEqual([V.c4, V.c6, V.c7].sort());
    pick(g, [g.find('p1', 'hand', V.c4), g.find('p1', 'hand', V.c6)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([V.c7]);
    expect(cardsOf(g, 'p1', 'deck').slice(-2).sort()).toEqual([V.c4, V.c6].sort());
  });
});
