/** EB01-028 Gum-Gum Champion Rifle. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, PLAIN_BLUE, V } from './helpers.ts';
import { counterGame, ids, IMPEL_LEADER, offeredPicks } from './helpers-eb01g1.ts';
import { triggerHit } from './helpers-robin.ts';

const ID = 'EB01-028';
const start = (leader: string, p2chars: string[]) =>
  counterGame(ID, { leader, hand: [ID] }, p2chars);

describe('EB01-028 Gum-Gum Champion Rifle', () => {
  it('[Counter]: with an {Impel Down} Leader, +2000 this battle, then the opponent returns 1 of their active Characters', () => {
    const g = start(IMPEL_LEADER, [V.c1, V.c2]);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    // QA-EB01 EB01-028 Q10: the opponent chooses, among their active Characters (the attacker is rested)
    expectDecision(g, 'choose', 'p2');
    expect(offeredPicks(g).sort()).toEqual(
      [g.find('p2', 'characters', V.c1), g.find('p2', 'characters', V.c2)].sort(),
    );
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(hand(g, 'p2')).toEqual([V.c2]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c5, V.c1]);
  });

  it('QA-EB01 EB01-028 Q10: the opponent chooses which active Character returns', () => {
    const g = start(IMPEL_LEADER, [V.c1, V.c2]);
    pick(g, [g.leader('p1')]);
    expectDecision(g, 'choose', 'p2');
    expect(dec(g)?.player).toBe('p2');
  });

  it('QA-EB01 EB01-028 Q11: with a Leader that is not {Impel Down}, nothing happens (no boost, no return)', () => {
    const g = start(PLAIN_BLUE, [V.c1]);
    expect(dec(g)?.kind).toBe('counter');
    expect(ids(g, 'p2', 'characters')).toEqual([V.c5, V.c1]);
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('R4: the +2000 target is "up to 1": declining it still returns the Character', () => {
    const g = start(IMPEL_LEADER, [V.c1]);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    // a lone active Character is returned without a question
    expect(hand(g, 'p2')).toEqual([V.c1]);
  });

  it('only active Characters are returned: with none active (the attacker is rested) nothing is returned', () => {
    const g = start(IMPEL_LEADER, []);
    pick(g, [g.leader('p1')]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c5]);
    expect(hand(g, 'p2')).toEqual([]);
  });

  it("[Trigger]: returns a Character with a cost of 3 or less to the bottom of its owner's deck", () => {
    const g = triggerHit(ID, {}, [V.c3, V.c4]);
    g.act({ type: 'trigger', activate: true });
    expect(offeredPicks(g)).toEqual([g.find('p2', 'characters', V.c3)]);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'deck').at(-1)).toBe(V.c3);
    expect(ids(g, 'p2', 'characters')).not.toContain(V.c3);
  });
});
