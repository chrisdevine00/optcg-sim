/**
 * OP05-014 Pell (Character, Red, cost 3, 4000, Counter +1000, Alabasta).
 *
 * Card text: "[DON!! x1][When Attacking] Give up to 1 of your opponent's Characters −2000 power
 * during this turn."
 */
import { describe, expect, it } from 'vitest';
import { attack, passBlock, passCounter } from '../helpers.ts';
import { choose, chooseNone, choices, kind, VAN } from './kit.ts';
import { endTurn, mg, SC, sorted } from './helpers-op05-ind-g1.ts';

const PELL = 'OP05-014';

function game(don: number, o: Record<string, unknown> = {}) {
  return mg(
    SC.dragon,
    { characters: [{ card: PELL, don }] },
    { characters: [VAN.marco, VAN.sai], ...o },
  );
}
const pell = (g: ReturnType<typeof game>) => g.find('p1', 'characters', PELL);

describe('OP05-014 Pell: [DON!! x1][When Attacking] an opposing Character gets −2000', () => {
  it('with 1 DON!!: attacking offers the −2000 and Marco goes from 5000 to 3000', () => {
    const g = game(1);
    attack(g, pell(g), g.leader('p2'));
    const marco = g.find('p2', 'characters', VAN.marco);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(3000);
  });

  it('only the chosen Character changes', () => {
    const g = game(1);
    attack(g, pell(g), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.power(g.find('p2', 'characters', VAN.sai))).toBe(4000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('without a DON!! given to Pell the effect does not trigger', () => {
    const g = game(0);
    attack(g, pell(g), g.leader('p2'));
    expect(kind(g)).not.toBe('choose');
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(5000);
  });

  it('only opposing Characters are offered (not the Leader, not mine)', () => {
    const g = game(1);
    attack(g, pell(g), g.leader('p2'));
    expect(choices(g).sort()).toEqual(
      [g.find('p2', 'characters', VAN.marco), g.find('p2', 'characters', VAN.sai)].sort(),
    );
  });

  it('"up to 1": choosing none leaves the opposing powers unchanged', () => {
    const g = game(1);
    attack(g, pell(g), g.leader('p2'));
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', VAN.sai))).toBe(4000);
  });

  it('a 1000-power Character drops below 0 and stays on the field (no K.O.)', () => {
    const g = game(1, { characters: [SC.queen1] });
    attack(g, pell(g), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', SC.queen1)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([SC.queen1]);
    expect(g.power(g.find('p2', 'characters', SC.queen1))!).toBeLessThanOrEqual(0);
  });

  it('works when Pell attacks an opposing rested Character instead of the Leader', () => {
    const g = game(1, { characters: [{ card: VAN.sai, rested: true }, VAN.marco] });
    attack(g, pell(g), g.find('p2', 'characters', VAN.sai));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(3000);
  });

  it('with no opposing Character the attack simply proceeds', () => {
    const g = game(1, { characters: [] });
    attack(g, pell(g), g.leader('p2'));
    expect(kind(g)).toBe('block');
  });

  it('"during this turn": Marco is back to 5000 on the opponent’s turn', () => {
    const g = game(1);
    attack(g, pell(g), g.leader('p2'));
    const marco = g.find('p2', 'characters', VAN.marco);
    choose(g, [marco]);
    passBlock(g);
    passCounter(g);
    endTurn(g);
    expect(g.power(marco)).toBe(5000);
  });
});
