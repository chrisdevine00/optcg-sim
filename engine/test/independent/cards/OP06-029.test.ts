/**
 * OP06-029 Daruma (Green Character, cost 3, 4000, Counter +1000, {Fish-Man}/{New Fish-Man Pirates}).
 * "[DON!! x1][When Attacking][Once Per Turn] If your Leader has the [New Fish-Man Pirates] type, set
 * this Character as active and this Character gains +1000 power during this turn. Then, add 1 card
 * from the top of your Life cards to your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  attackTargets,
  endBattle,
  endTurn,
  act,
  hand,
  LEADER,
  lifeCount,
  NF,
  pos,
  pw,
  restedOf,
  run,
} from './helpers-op06-ind-g1.ts';

const DARUMA = 'OP06-029';
const LIFE_TOP = NF.p3000;

function game(opts: { don?: number; leader?: string; life?: string[] } = {}) {
  return pos({
    leader: opts.leader ?? LEADER.hody,
    characters: [{ card: DARUMA, don: opts.don ?? 1 }],
    life: opts.life ?? [LIFE_TOP, NF.mohji, NF.mohji],
  });
}

function swing(g: ReturnType<typeof game>) {
  attack(g, at(g, 'p1', 'characters', DARUMA), g.leader('p2'));
  run(g, { max: 4 });
  endBattle(g);
}

describe('OP06-029 Daruma', () => {
  it('after attacking it is set active again (not rested)', () => {
    const g = game();
    swing(g);
    expect(restedOf(g, at(g, 'p1', 'characters', DARUMA))).toBe(false);
  });

  it('it can attack a second time in the same turn', () => {
    const g = game();
    swing(g);
    expect(attackTargets(g, at(g, 'p1', 'characters', DARUMA)).length).toBeGreaterThan(0);
  });

  it('gains +1000 this turn and adds the top Life card to hand', () => {
    const g = game();
    attack(g, at(g, 'p1', 'characters', DARUMA), g.leader('p2'));
    run(g, { max: 4 });
    expect(pw(g, at(g, 'p1', 'characters', DARUMA))).toBe(6000);
    expect(lifeCount(g)).toBe(2);
    expect(hand(g)).toEqual([LIFE_TOP]);
  });

  it('[Once Per Turn]: on a second attack there is no second effect: it stays rested and no second Life card is added', () => {
    const g = game();
    swing(g);
    swing(g);
    expect(lifeCount(g)).toBe(2);
    expect(restedOf(g, at(g, 'p1', 'characters', DARUMA))).toBe(true);
    expect(pw(g, at(g, 'p1', 'characters', DARUMA))).toBe(6000);
    expect(attackTargets(g, at(g, 'p1', 'characters', DARUMA))).toEqual([]);
  });

  it('Leader without the New Fish-Man Pirates type (Kid): stays rested, no +1000, no Life card', () => {
    const g = game({ leader: LEADER.kid });
    swing(g);
    expect(restedOf(g, at(g, 'p1', 'characters', DARUMA))).toBe(true);
    expect(pw(g, at(g, 'p1', 'characters', DARUMA))).toBe(5000);
    expect(lifeCount(g)).toBe(3);
  });

  it('[DON!! x1]: with no DON!! given nothing happens', () => {
    const g = game({ don: 0 });
    swing(g);
    expect(restedOf(g, at(g, 'p1', 'characters', DARUMA))).toBe(true);
    expect(lifeCount(g)).toBe(3);
    expect(pw(g, at(g, 'p1', 'characters', DARUMA))).toBe(4000);
  });

  it('with 0 Life cards it is still set active and gains +1000', () => {
    const g = game({ life: [] });
    swing(g);
    expect(restedOf(g, at(g, 'p1', 'characters', DARUMA))).toBe(false);
    expect(pw(g, at(g, 'p1', 'characters', DARUMA))).toBe(6000);
    expect(hand(g)).toEqual([]);
  });

  it('adds exactly 1 Life card, the TOP one', () => {
    const g = game({ life: [NF.p4000, NF.p5000, NF.p6000] });
    swing(g);
    expect(hand(g)).toEqual([NF.p4000]);
    expect(lifeCount(g)).toBe(2);
  });

  it('[Once Per Turn] resets: on my next turn (DON!! given again) the effect works again', () => {
    const g = game({ life: [NF.p4000, NF.p5000, NF.p6000, NF.p3000] });
    swing(g);
    expect(lifeCount(g)).toBe(3);
    endTurn(g);
    endTurn(g);
    expect(g.decider).toBe('p1');
    const d = at(g, 'p1', 'characters', DARUMA);
    act(g, { type: 'giveDon', target: d });
    swing(g);
    expect(lifeCount(g)).toBe(2);
    expect(restedOf(g, at(g, 'p1', 'characters', DARUMA))).toBe(false);
  });
});
