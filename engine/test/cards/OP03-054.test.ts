/** OP03-054 Usopp's Rubber Band of Doom!!!. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  BLUE,
  decline,
  endCounter,
  expectDecision,
  hand,
  pick,
  takeDamage,
  trash,
  V,
} from './helpers.ts';
import { ca, counterStep, damageGame, RED_LEADER, useCounter } from './helpers-op03g3.ts';

const ID = 'OP03-054';
const DECK = [V.c1, V.c2, V.c3, V.c4];
const start = () =>
  counterStep(
    { leader: RED_LEADER, hand: [ID], characters: [V.c3], deck: DECK, costArea: ca(3) },
    {},
    V.c4,
  );

describe("OP03-054 Usopp's Rubber Band of Doom!!!", () => {
  it('[Counter] +2000 power to a Leader or Character during this battle, then you may trash 1 from the top of your deck', () => {
    const g = start();
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(trash(g, 'p1')).toEqual([V.c1, ID]);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
    endCounter(g);
    expect(g.life('p1')).toBe(3); // 7000 stops the 6000 attacker
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('QA-OP03 Q25: you may give the +2000 and decline the deck trash', () => {
    const g = start();
    useCounter(g, ID);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(7000);
    decline(g);
    expect(g.zone('p1', 'deck')).toHaveLength(4);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('[Trigger] draws 1 card, then you may trash 1 from the top of your deck', () => {
    const g = damageGame(ID, { leader: RED_LEADER, deck: DECK });
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([V.c1]); // the draw is not optional
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(trash(g, 'p1')).toEqual([ID, V.c2]);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
    takeDamage(g);
  });

  it('QA-OP03 Q26: the draw is mandatory once the [Trigger] is activated; only the trash is optional', () => {
    const g = damageGame(ID, { leader: RED_LEADER, deck: DECK });
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([V.c1]);
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('with an empty deck nothing is trashed and nothing breaks', () => {
    const g = damageGame(ID, { leader: RED_LEADER, deck: [BLUE] });
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([BLUE]);
    if (g.legal().some((a) => a.type === 'optional')) accept(g);
    expect(g.zone('p1', 'deck')).toHaveLength(0);
  });
});
