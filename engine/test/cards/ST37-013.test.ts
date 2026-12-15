/** ST37-013 Nefeltari Vivi & Karoo. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, none, pick, PLAIN_BLUE, times, V } from './helpers.ts';
import { canActivate, char, field, koByBattle, mine, offered } from './helpers-st37.ts';

const ID = 'ST37-013';

describe('ST37-013 Nefeltari Vivi & Karoo', () => {
  const start = (theirHand: number, rested = 1) =>
    mine(
      { leader: PLAIN_BLUE, characters: [ID], hand: [BLUE], costArea: { active: 1, rested } },
      { hand: times(theirHand, V.c1) },
    );
  const act = (g: ReturnType<typeof start>) => {
    g.act({ type: 'activate', card: char(g, 'p1', ID), ability: 'activate' });
    pick(g, [g.find('p1', 'hand', BLUE)]);
  };
  it('[On K.O.] plays up to 1 Character with a cost of 5 or less from your hand', () => {
    const g = koByBattle({ leader: PLAIN_BLUE, hand: [V.c5, V.c6, 'ST37-016'] }, ID);
    expect(offered(g)).toEqual([V.c5]);
    pick(g, [g.find('p1', 'hand', V.c5)]);
    expect(field(g, 'p1')).toEqual([V.c5]);
  });
  it('trash 1 card: gives a rested DON!!, and an opponent with 5 cards in hand trashes 1 of their choice', () => {
    const g = start(5);
    act(g);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c1)]);
    expect(hand(g, 'p2')).toHaveLength(4);
    expect(canActivate(g, char(g, 'p1', ID), 'activate')).toBe(false);
  });
  it('an opponent with 4 cards trashes nothing', () => {
    const g = start(4);
    act(g);
    pick(g, [char(g, 'p1', ID)]);
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p2')).toHaveLength(4);
  });
  it('with no rested DON!! to give, the opponent still trashes', () => {
    const g = start(5, 0);
    act(g);
    if (g.decider === 'p1') none(g);
    expectDecision(g, 'choose', 'p2');
  });
});
