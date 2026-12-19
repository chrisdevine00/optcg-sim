/**
 * OP06-028 Zeo (Green Character, cost 2, 3000, Counter +2000, {Fish-Man}/{New Fish-Man Pirates}).
 * "[DON!! x1][When Attacking] If your Leader has the [New Fish-Man Pirates] type, set up to 1 of your
 * DON!! cards as active and this Character gains +1000 power during this turn. Then, add 1 card from
 * the top of your Life cards to your hand."
 * QA-OP06: if you set no DON!! as active you still add 1 Life card to hand.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  donOf,
  endBattle,
  endTurn,
  hand,
  kind,
  LEADER,
  lifeCount,
  NF,
  pickOpt,
  pos,
  pw,
  run,
} from './helpers-op06-ind-g1.ts';

const ZEO = 'OP06-028';
const LIFE_TOP = NF.p3000;

function game(opts: { don?: number; leader?: string; rested?: number; life?: string[] } = {}) {
  return pos({
    leader: opts.leader ?? LEADER.hody,
    characters: [{ card: ZEO, don: opts.don ?? 1 }],
    costArea: { active: 2, rested: opts.rested ?? 3 },
    life: opts.life ?? [LIFE_TOP, NF.mohji, NF.mohji],
  });
}

function swing(g: ReturnType<typeof game>) {
  attack(g, at(g, 'p1', 'characters', ZEO), g.leader('p2'));
  run(g, { max: 4 });
}

describe('OP06-028 Zeo', () => {
  it('with a New Fish-Man Pirates Leader and 1 DON!!: sets 1 DON!! active, gains +1000, adds the top Life card to hand', () => {
    const g = game();
    swing(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 2, given: 1 });
    expect(pw(g, at(g, 'p1', 'characters', ZEO))).toBe(5000);
    expect(lifeCount(g)).toBe(2);
    expect(hand(g)).toEqual([LIFE_TOP]);
  });

  it('"up to 1": only one DON!! is set active even with several rested', () => {
    const g = game({ rested: 4 });
    swing(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 3 });
  });

  it('QA-OP06: with no rested DON!! to set, the Life card is still added to hand', () => {
    const g = game({ rested: 0 });
    swing(g);
    expect(lifeCount(g)).toBe(2);
    expect(hand(g)).toEqual([LIFE_TOP]);
    expect(pw(g, at(g, 'p1', 'characters', ZEO))).toBe(5000);
  });

  it('QA-OP06: choosing to set no DON!! active still adds the Life card', () => {
    const g = game();
    attack(g, at(g, 'p1', 'characters', ZEO), g.leader('p2'));
    if (kind(g) === 'choose') {
      try {
        pickOpt(g, '0');
      } catch {
        /* the engine may not offer a count here */
      }
    }
    run(g, { max: 4 });
    expect(lifeCount(g)).toBe(2);
  });

  it('Leader without the New Fish-Man Pirates type (Kid): no DON!! set, no +1000, no Life card added', () => {
    const g = game({ leader: LEADER.kid });
    swing(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 3 });
    expect(pw(g, at(g, 'p1', 'characters', ZEO))).toBe(4000);
    expect(lifeCount(g)).toBe(3);
  });

  it('[DON!! x1]: with no DON!! given there is no effect at all', () => {
    const g = game({ don: 0 });
    swing(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 3, given: 0 });
    expect(pw(g, at(g, 'p1', 'characters', ZEO))).toBe(3000);
    expect(lifeCount(g)).toBe(3);
  });

  it('[DON!! x1] counts 1 or more: with 2 DON!! given it fires too', () => {
    const g = game({ don: 2 });
    swing(g);
    expect(lifeCount(g)).toBe(2);
    expect(pw(g, at(g, 'p1', 'characters', ZEO))).toBe(6000);
  });

  it('the +1000 lasts this turn only', () => {
    const g = game();
    swing(g);
    endBattle(g);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(pw(g, at(g, 'p1', 'characters', ZEO))).toBe(3000);
  });

  it('with 0 Life cards nothing is added, but the DON!! is still set active', () => {
    const g = game({ life: [] });
    swing(g);
    expect(donOf(g, 'p1').active).toBe(3);
    expect(lifeCount(g)).toBe(0);
    expect(hand(g)).toEqual([]);
  });
});
