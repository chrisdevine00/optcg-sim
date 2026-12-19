/**
 * OP01-022 Brook (Red Character, cost 4, 5000, Counter +1000, {Straw Hat Crew}, Slash).
 * "[DON!! x1] [When Attacking] Give up to 2 of your opponent's Characters -2000 power during this turn."
 * Official Q&A: you cannot give 1 Character -2000 twice (a total of -4000); choose up to 2 different Characters.
 */
import { describe, expect, it } from 'vitest';
import { act, endTurn } from '../helpers.ts';
import {
  at,
  attack,
  choices,
  choose,
  chooseNone,
  endBattle,
  kind,
  NF,
  pos,
  pw,
} from './helpers-op01-ind-g2.ts';

const B = 'OP01-022';

function swing(don: number, p2chars: string[] = [NF.p5000, NF.p6000]) {
  const g = pos({ characters: [{ card: B, don }, NF.p4000] }, { characters: p2chars });
  attack(g, at(g, 'p1', 'characters', B), g.leader('p2'));
  return g;
}

describe('OP01-022 Brook', () => {
  it('with 1 DON!!: two of the opponent’s Characters each get -2000', () => {
    const g = swing(1);
    const [a, b] = [at(g, 'p2', 'characters', NF.p5000), at(g, 'p2', 'characters', NF.p6000)];
    choose(g, [a, b]);
    expect(pw(g, a)).toBe(3000);
    expect(pw(g, b)).toBe(4000);
  });

  it('with no DON!! given the effect does not fire (no decision, the attack proceeds)', () => {
    const g = swing(0);
    expect(kind(g)).not.toBe('choose');
    expect(pw(g, at(g, 'p2', 'characters', NF.p5000))).toBe(5000);
    expect(pw(g, at(g, 'p2', 'characters', NF.p6000))).toBe(6000);
  });

  it('[DON!! x1] is 1 or more: 2 DON!! given also fires', () => {
    const g = swing(2);
    const a = at(g, 'p2', 'characters', NF.p5000);
    choose(g, [a]);
    expect(pw(g, a)).toBe(3000);
  });

  it('Q&A: the same Character cannot be chosen twice: after picking it, it is not offered again', () => {
    const g = swing(1);
    const a = at(g, 'p2', 'characters', NF.p5000);
    act(g, { type: 'pick', choice: a });
    expect(choices(g)).not.toContain(a);
    act(g, { type: 'done' });
    expect(pw(g, a)).toBe(3000);
  });

  it('"up to 2": choosing a single Character gives only that one -2000', () => {
    const g = swing(1);
    const [a, b] = [at(g, 'p2', 'characters', NF.p5000), at(g, 'p2', 'characters', NF.p6000)];
    choose(g, [b]);
    expect(pw(g, b)).toBe(4000);
    expect(pw(g, a)).toBe(5000);
  });

  it('"up to 2": choosing nobody changes nothing', () => {
    const g = swing(1);
    chooseNone(g);
    expect(pw(g, at(g, 'p2', 'characters', NF.p5000))).toBe(5000);
    expect(pw(g, at(g, 'p2', 'characters', NF.p6000))).toBe(6000);
  });

  it('only the opponent’s Characters are offered: not their Leader, not my own Characters', () => {
    const g = swing(1);
    const offered = choices(g);
    expect(offered.sort()).toEqual(
      [at(g, 'p2', 'characters', NF.p5000), at(g, 'p2', 'characters', NF.p6000)].sort(),
    );
    expect(offered).not.toContain(g.leader('p2'));
    expect(offered).not.toContain(at(g, 'p1', 'characters', NF.p4000));
  });

  it('with three opposing Characters any two may be chosen but not three', () => {
    const g = swing(1, [NF.p4000, NF.p5000, NF.p6000]);
    const all = [NF.p4000, NF.p5000, NF.p6000].map((c) => at(g, 'p2', 'characters', c));
    choose(g, [all[0]!, all[2]!]);
    expect(kind(g)).not.toBe('choose');
    expect(pw(g, all[0]!)).toBe(2000);
    expect(pw(g, all[1]!)).toBe(5000);
    expect(pw(g, all[2]!)).toBe(4000);
  });

  it('the -2000 lasts this turn only: back to full power on the opponent’s turn', () => {
    const g = swing(1);
    const a = at(g, 'p2', 'characters', NF.p5000);
    choose(g, [a]);
    endBattle(g);
    expect(pw(g, a)).toBe(3000);
    endTurn(g);
    expect(pw(g, at(g, 'p2', 'characters', NF.p5000))).toBe(5000);
  });
});
