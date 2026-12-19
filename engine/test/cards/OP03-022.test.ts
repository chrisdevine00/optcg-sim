/** OP03-022 Arlong (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, expectDecision, hand, none, pick, V } from './helpers.ts';
import { finishBattle, ids, mk, PLAIN_BLUE, TRIGGER_RED } from './helpers-op03g1.ts';

const ID = 'OP03-022';
const TRIGGER_5 = 'OP05-105'; // a cost 5 Character with a [Trigger]
const pos = (don = 2, hand: string[] = [TRIGGER_RED, V.c1, TRIGGER_5]) =>
  mk(
    { leader: { card: ID, don }, hand, costArea: { active: 8, rested: 0 } },
    { leader: PLAIN_BLUE, characters: [V.c3] },
  );
const attack = (g: ReturnType<typeof pos>) =>
  g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });

describe('OP03-022 Arlong', () => {
  it('[DON!! x2][When Attacking]: rest 1 DON!!: play up to 1 Character with cost 4 or less and a [Trigger] from your hand', () => {
    const g = pos();
    attack(g);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', TRIGGER_RED)]);
    expect(ids(g, 'p1', 'characters')).toEqual([TRIGGER_RED]);
    expect(don(g, 'p1')).toMatchObject({ active: 7, rested: 1 });
  });

  it('only a Character with a [Trigger] and a cost of 4 or less is offered', () => {
    const g = pos();
    attack(g);
    accept(g);
    const offered = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(offered).toEqual([g.find('p1', 'hand', TRIGGER_RED)]); // not the vanilla, not cost 5
  });

  it('"up to 1": may play nothing (the DON!! stays rested)', () => {
    const g = pos();
    attack(g);
    accept(g);
    none(g);
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(don(g, 'p1')).toMatchObject({ rested: 1 });
  });

  it('the cost may be declined: nothing is played and no DON!! is rested', () => {
    const g = pos();
    attack(g);
    decline(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(don(g, 'p1')).toMatchObject({ active: 8, rested: 0 });
  });

  it('with only 1 DON!! given the ability does not fire', () => {
    const g = pos(1);
    attack(g);
    expect(dec(g)?.kind).toBe('block');
  });

  it('no prompt depends on the hand: with no card to play the "up to 1" is still asked at max 0', () => {
    const g = pos(2, [V.c1]);
    attack(g);
    accept(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    finishBattle(g);
  });
});
