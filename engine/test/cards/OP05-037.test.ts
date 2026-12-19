/** OP05-037 Because the Side of Justice Will Be Whichever Side Wins!!. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  canPick,
  counterStep,
  damageWithP2,
  decline,
  expectDecision,
  hand,
  isRested,
  none,
  offeredAb,
  pick,
  trash,
  V,
  BLUE,
} from './helpers-op05g2.ts';

const ID = 'OP05-037';

describe('OP05-037 Because the Side of Justice Will Be Whichever Side Wins!!', () => {
  const counter = () => {
    const g = counterStep({ leader: 'ST01-001', hand: [ID, BLUE, V.c1] });
    g.act({ type: 'activate', card: g.find('p1', 'hand', ID), ability: 'counter' });
    return g;
  };

  it('[Counter]: trash 1 card from your hand: up to 1 Leader or Character gains +3000 power during this battle', () => {
    const g = counter();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(trash(g, 'p1')).toContain(BLUE);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('the cost may be declined: nothing is trashed and no power is given', () => {
    const g = counter();
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(hand(g, 'p1').sort()).toEqual([BLUE, V.c1].sort());
  });

  it('"up to 1": the target may be skipped after the cost is paid', () => {
    const g = counter();
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(trash(g, 'p1')).toContain(BLUE);
  });

  it('the boost lasts the battle only', () => {
    const g = counter();
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    pick(g, [g.leader('p1')]);
    g.act({ type: 'endCounter' });
    while (g.legal().some((a) => a.type === 'trigger')) g.act({ type: 'trigger', activate: false });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("[Trigger]: rests up to 1 of your opponent's Characters with a cost of 4 or less", () => {
    const g = damageWithP2(ID, {}, [V.c7, V.c4, V.c5]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, at(g, 'p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c5))).toBe(false); // cost 5
    expect(canPick(g, at(g, 'p2', 'characters', V.c7))).toBe(false); // cost 7
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(true);
  });

  it('must not be a [Counter] with an empty hand beyond the Event itself (the cost cannot be paid)', () => {
    const g = counterStep({ leader: 'ST01-001', hand: [ID] });
    if (offeredAb(g, g.find('p1', 'hand', ID), 'counter')) {
      g.act({ type: 'activate', card: g.find('p1', 'hand', ID), ability: 'counter' });
      if (g.legal().some((a) => a.type === 'optional')) {
        expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      }
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
