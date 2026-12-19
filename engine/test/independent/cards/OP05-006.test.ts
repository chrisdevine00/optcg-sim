/**
 * OP05-006 Koala (Character, Red, cost 2, 3000, Counter +2000, Revolutionary Army).
 *
 * Card text: "[On Play] If your Leader has the [Revolutionary Army] type, give up to 1 of your
 * opponent's Characters −3000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { accept, choose, chooseNone, choices, kind, offered } from './kit.ts';
import { endTurn, mg, SC, sorted, VAN } from './helpers-op05-ind-g1.ts';

function playKoala(leader: string, o: Record<string, unknown> = {}) {
  const g = mg(leader, { hand: [SC.koala], costArea: { active: 2, rested: 0 } }, o);
  play(g, g.find('p1', 'hand', SC.koala));
  if (offered(g, 'p1')) accept(g);
  return g;
}

describe('OP05-006 Koala: [On Play] with an RA Leader, an opposing Character gets −3000', () => {
  it('Marco (5000) becomes 2000', () => {
    const g = playKoala(SC.dragon, { characters: [VAN.marco] });
    const marco = g.find('p2', 'characters', VAN.marco);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(2000);
  });

  it('only opposing Characters are offered, not the Leader and not my own Characters', () => {
    const g = playKoala(SC.dragon, { characters: [VAN.marco, VAN.sai] });
    expect(choices(g).sort()).toEqual(
      [g.find('p2', 'characters', VAN.marco), g.find('p2', 'characters', VAN.sai)].sort(),
    );
  });

  it('only the chosen Character changes', () => {
    const g = playKoala(SC.dragon, { characters: [VAN.marco, VAN.sai] });
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.power(g.find('p2', 'characters', VAN.sai))).toBe(4000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('a 3000-power Character goes to 0 and stays on the field (power 0 is not a K.O.)', () => {
    const g = playKoala(SC.dragon, { characters: [VAN.sunny] });
    choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    expect(g.power(g.find('p2', 'characters', VAN.sunny))).toBe(0);
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.sunny]);
  });

  it('"up to 1": choosing none changes nothing', () => {
    const g = playKoala(SC.dragon, { characters: [VAN.marco] });
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(5000);
  });

  it('a non-RA Leader (Luffy): no effect and no target is asked', () => {
    const g = playKoala(SC.luffy, { characters: [VAN.marco] });
    expect(kind(g)).toBe('main');
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(5000);
  });

  it('with an RA Leader but no opposing Character, Koala still enters play', () => {
    const g = playKoala(SC.dragon);
    expect(sorted(g, 'p1', 'characters')).toEqual([SC.koala]);
  });

  it('"during this turn": Marco is back to 5000 on the opponent’s turn', () => {
    const g = playKoala(SC.dragon, { characters: [VAN.marco] });
    const marco = g.find('p2', 'characters', VAN.marco);
    choose(g, [marco]);
    endTurn(g);
    expect(g.power(marco)).toBe(5000);
  });

  it('a multicolored RA Leader (Belo Betty) also meets the condition', () => {
    const g = playKoala(SC.betty, { characters: [VAN.marco] });
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(2000);
  });
});
