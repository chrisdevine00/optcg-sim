/**
 * OP06-023 Arlong (Green Character, cost 4, 6000, {Fish-Man}/{Arlong Pirates}/{East Blue}).
 * "[On Play] You may trash 1 card from your hand: Up to 1 of your opponent's rested Leader cannot
 * attack until the end of your opponent's next turn."
 * "[Trigger] Rest up to 1 of your opponent's Characters with a cost of 4 or less."
 * QA-OP06: the rested Leader still becomes active in the Refresh Phase, but cannot attack that turn.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  attackTargets,
  chars,
  endTurn,
  hand,
  kind,
  LEADER,
  NF,
  offered,
  passBlock,
  playFromHand,
  pos,
  restedOf,
  run,
  trash,
} from './helpers-op06-ind-g1.ts';

const ARLONG = 'OP06-023';
const restedLeader = { card: LEADER.luffy, rested: true };

describe('OP06-023 Arlong', () => {
  it('[On Play]: trashing 1 card stops the opposing rested Leader attacking on their next turn', () => {
    const g = pos(
      { hand: [ARLONG, NF.p3000] },
      { leader: restedLeader as never, characters: [NF.p4000] },
    );
    playFromHand(g, ARLONG);
    run(g, { prefer: [at(g, 'p1', 'hand', NF.p3000), g.leader('p2')] });
    expect(trash(g)).toEqual([NF.p3000]);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(restedOf(g, g.leader('p2'))).toBe(false);
    expect(attackTargets(g, g.leader('p2'))).toEqual([]);
    expect(attackTargets(g, at(g, 'p2', 'characters', NF.p4000)).length).toBeGreaterThan(0);
  });

  it('QA-OP06: the Leader does become active in the Refresh Phase, it just cannot attack', () => {
    const g = pos({ hand: [ARLONG, NF.p3000] }, { leader: restedLeader as never });
    playFromHand(g, ARLONG);
    run(g, { prefer: [at(g, 'p1', 'hand', NF.p3000), g.leader('p2')] });
    endTurn(g);
    expect(restedOf(g, g.leader('p2'))).toBe(false);
    expect(g.card(g.leader('p2')).cannotAttack).toBe(true);
  });

  it('"until the end of your opponent\'s next turn": the turn after that the Leader may attack again', () => {
    const g = pos({ hand: [ARLONG, NF.p3000] }, { leader: restedLeader as never });
    playFromHand(g, ARLONG);
    run(g, { prefer: [at(g, 'p1', 'hand', NF.p3000), g.leader('p2')] });
    endTurn(g);
    endTurn(g);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(attackTargets(g, g.leader('p2')).length).toBeGreaterThan(0);
  });

  it('only a RESTED Leader is a target: an active opposing Leader is unaffected', () => {
    const g = pos({ hand: [ARLONG, NF.p3000] }, { leader: LEADER.luffy });
    playFromHand(g, ARLONG);
    run(g, { prefer: [at(g, 'p1', 'hand', NF.p3000), g.leader('p2')] });
    endTurn(g);
    expect(attackTargets(g, g.leader('p2')).length).toBeGreaterThan(0);
  });

  it('it is a "you may" cost: declining trashes nothing and the Leader can still attack', () => {
    const g = pos({ hand: [ARLONG, NF.p3000] }, { leader: restedLeader as never });
    playFromHand(g, ARLONG);
    run(g, { say: 'no' });
    expect(trash(g)).toEqual([]);
    expect(hand(g)).toEqual([NF.p3000]);
    endTurn(g);
    expect(attackTargets(g, g.leader('p2')).length).toBeGreaterThan(0);
  });

  it('with an empty hand the cost cannot be paid and the Leader is not locked', () => {
    const g = pos({ hand: [ARLONG] }, { leader: restedLeader as never });
    playFromHand(g, ARLONG);
    run(g);
    endTurn(g);
    expect(attackTargets(g, g.leader('p2')).length).toBeGreaterThan(0);
  });

  it('any card can pay the cost, not only a particular type', () => {
    const g = pos({ hand: [ARLONG, 'OP01-028'] }, { leader: restedLeader as never });
    playFromHand(g, ARLONG);
    run(g, { prefer: [at(g, 'p1', 'hand', 'OP01-028'), g.leader('p2')] });
    expect(trash(g)).toEqual(['OP01-028']);
  });

  it('[Trigger]: rests an opposing Character with cost 4 or less (cost 5 not offered)', () => {
    const g = pos(
      { life: [ARLONG, NF.mohji, NF.mohji] },
      { characters: [NF.p7000, NF.p6000, NF.p5000] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', NF.p7000), g.leader('p1'));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(offered(g)).toEqual([NF.p5000, NF.p6000].sort());
    run(g, { who: 'p1', prefer: [NF.p6000] });
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p6000))).toBe(true);
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p5000))).toBe(false);
    expect(chars(g)).toEqual([]);
  });
});
