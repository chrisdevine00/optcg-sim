/**
 * OP05-020 Four Thousand-Brick Fist (Event, Red, cost 2, Fish-Man / Revolutionary Army).
 *
 * Card text: "[Main] Up to 1 of your Leader or Character cards gains +2000 power during this turn.
 * Then, K.O. up to 1 of your opponent's Characters with 2000 power or less."
 * "[Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, fill, passBlock, play } from '../helpers.ts';
import { accept, choose, chooseNone, choices, kind, offered, VAN } from './kit.ts';
import { endTurn, mg, og, SC, sorted } from './helpers-op05-ind-g1.ts';

const EVT = 'OP05-020';

function cast(opp: string[], mine: string[] = []) {
  const g = mg(
    SC.dragon,
    { hand: [EVT], characters: mine, costArea: { active: 2, rested: 0 } },
    { characters: opp },
  );
  play(g, g.find('p1', 'hand', EVT));
  if (offered(g, 'p1')) accept(g);
  return g;
}

describe('OP05-020 Four Thousand-Brick Fist: [Main] +2000 to my Leader or a Character, then K.O. an opposing Character with 2000 power or less', () => {
  it('+2000 to my Leader (5000 to 7000)', () => {
    const g = cast([]);
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('+2000 to one of my Characters instead (Marco 5000 to 7000)', () => {
    const g = cast([], [VAN.marco]);
    const marco = g.find('p1', 'characters', VAN.marco);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(7000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the +2000 target is one of my Leader or Characters only', () => {
    const g = cast([VAN.marco], [VAN.sai]);
    expect(choices(g).sort()).toEqual([g.leader('p1'), g.find('p1', 'characters', VAN.sai)].sort());
  });

  it('then K.O.s an opposing 2000-power Character (the boundary)', () => {
    const g = cast([SC.robin]);
    choose(g, [g.leader('p1')]);
    choose(g, [g.find('p2', 'characters', SC.robin)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
    expect(sorted(g, 'p2', 'trash')).toEqual([SC.robin]);
  });

  it('a 3000-power Character is not offered for the K.O.', () => {
    const g = cast([VAN.sunny, SC.robin]);
    choose(g, [g.leader('p1')]);
    expect(choices(g)).toEqual([g.find('p2', 'characters', SC.robin)]);
  });

  it('"up to 1": the K.O. can be declined', () => {
    const g = cast([SC.robin]);
    choose(g, [g.leader('p1')]);
    chooseNone(g);
    expect(sorted(g, 'p2', 'characters')).toEqual([SC.robin]);
  });

  it('only 1 Character is K.O.’d with two eligible', () => {
    const g = cast([SC.robin, SC.tohToh]);
    choose(g, [g.leader('p1')]);
    choose(g, [g.find('p2', 'characters', SC.robin)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([SC.tohToh]);
  });

  it('with no opposing Character the +2000 still applies and the turn goes on', () => {
    const g = cast([]);
    choose(g, [g.leader('p1')]);
    expect(kind(g)).toBe('main');
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('"during this turn": the +2000 is gone on the opponent’s turn', () => {
    const g = cast([]);
    choose(g, [g.leader('p1')]);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});

describe('OP05-020 Four Thousand-Brick Fist: [Trigger] +1000 power only', () => {
  function lifeGame() {
    return og(SC.dragon, { life: [EVT, ...fill('P-015', 3)] }, { characters: [SC.robin] });
  }

  it('activating gives my Leader +1000 (5000 to 6000) and K.O.s nothing', () => {
    const g = lifeGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(sorted(g, 'p2', 'characters')).toEqual([SC.robin]);
  });
});
