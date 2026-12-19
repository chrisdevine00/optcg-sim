/**
 * OP06-030 Dosun (Green Character, cost 3, 4000, Counter +1000, {Fish-Man}/{New Fish-Man Pirates}).
 * "[When Attacking] If your Leader has the [New Fish-Man Pirates] type, this Character cannot be
 * K.O.'d in battle and gains +2000 power until the start of your next turn. Then, add 1 card from the
 * top of your Life cards to your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  chars,
  endBattle,
  endTurn,
  hand,
  LEADER,
  lifeCount,
  lightning,
  NF,
  pos,
  pw,
  run,
  trash,
} from './helpers-op06-ind-g1.ts';

const DOSUN = 'OP06-030';
const LIFE_TOP = NF.p3000;

function game(opts: { leader?: string; life?: string[]; p2?: Parameters<typeof pos>[1] } = {}) {
  return pos(
    {
      leader: opts.leader ?? LEADER.hody,
      characters: [DOSUN],
      life: opts.life ?? [LIFE_TOP, NF.mohji, NF.mohji],
    },
    opts.p2 ?? {},
  );
}

function swing(g: ReturnType<typeof game>) {
  attack(g, at(g, 'p1', 'characters', DOSUN), g.leader('p2'));
  run(g, { max: 4 });
  endBattle(g);
}

describe('OP06-030 Dosun', () => {
  it('gains +2000 power and adds the top Life card to hand when attacking (no DON!! needed)', () => {
    const g = game();
    attack(g, at(g, 'p1', 'characters', DOSUN), g.leader('p2'));
    run(g, { max: 4 });
    expect(pw(g, at(g, 'p1', 'characters', DOSUN))).toBe(6000);
    expect(lifeCount(g)).toBe(2);
    expect(hand(g)).toEqual([LIFE_TOP]);
  });

  it('Leader without the New Fish-Man Pirates type (Kid): no +2000, no Life card', () => {
    const g = game({ leader: LEADER.kid });
    swing(g);
    expect(pw(g, at(g, 'p1', 'characters', DOSUN))).toBe(4000);
    expect(lifeCount(g)).toBe(3);
  });

  it("the +2000 lasts until the start of my next turn: still there on the opponent's turn, gone on mine", () => {
    const g = game();
    swing(g);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(pw(g, at(g, 'p1', 'characters', DOSUN))).toBe(6000);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(pw(g, at(g, 'p1', 'characters', DOSUN))).toBe(4000);
  });

  it("cannot be K.O.'d in battle during the opponent's turn (8000 attacker vs 6000 Dosun)", () => {
    const g = game({ p2: { characters: [NF.p8000] } });
    swing(g);
    endTurn(g);
    attack(g, at(g, 'p2', 'characters', NF.p8000), at(g, 'p1', 'characters', DOSUN));
    endBattle(g);
    expect(chars(g)).toEqual([DOSUN]);
    expect(trash(g)).toEqual([]);
  });

  it('control: without the effect (Kid Leader) the same attack K.O.s it', () => {
    const g = game({ leader: LEADER.kid, p2: { characters: [NF.p8000] } });
    swing(g);
    endTurn(g);
    attack(g, at(g, 'p2', 'characters', NF.p8000), at(g, 'p1', 'characters', DOSUN));
    endBattle(g);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([DOSUN]);
  });

  it('the protection is for battle only: an effect K.O. still removes it (Gum-Gum Lightning)', () => {
    const g = game({
      p2: { leader: LEADER.kaido, hand: ['OP09-077'], characters: [NF.p3000] },
    });
    swing(g);
    endTurn(g);
    lightning(g, at(g, 'p1', 'characters', DOSUN));
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([DOSUN]);
  });

  it('the +2000 is in place before the battle: attacking a rested 5000 Character, Dosun (6000) K.O.s it where 4000 would not', () => {
    const g = game({ p2: { characters: [{ card: NF.p5000, rested: true }] } });
    attack(g, at(g, 'p1', 'characters', DOSUN), at(g, 'p2', 'characters', NF.p5000));
    run(g, { max: 4 });
    endBattle(g);
    expect(trash(g, 'p2')).toEqual([NF.p5000]);
    expect(lifeCount(g)).toBe(2);
  });

  it('adds exactly the TOP Life card', () => {
    const g = game({ life: [NF.p4000, NF.p5000, NF.p6000] });
    swing(g);
    expect(hand(g)).toEqual([NF.p4000]);
  });

  it('with 0 Life cards it still gains +2000 and nothing is added', () => {
    const g = game({ life: [] });
    swing(g);
    expect(pw(g, at(g, 'p1', 'characters', DOSUN))).toBe(6000);
    expect(hand(g)).toEqual([]);
  });
});
