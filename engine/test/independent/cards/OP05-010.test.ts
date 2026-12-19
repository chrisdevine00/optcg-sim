/**
 * OP05-010 Nico Robin (Character, Red, cost 1, 2000, Counter +1000, Straw Hat Crew).
 *
 * Card text: "[On Play] K.O. up to 1 of your opponent's Characters with 1000 power or less."
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { accept, choose, chooseNone, choices, kind, offered } from './kit.ts';
import { mg, SC, sorted, VAN } from './helpers-op05-ind-g1.ts';

function playRobin(o: Record<string, unknown> = {}, m: Record<string, unknown> = {}) {
  const g = mg(SC.luffy, { hand: [SC.robin], costArea: { active: 3, rested: 0 }, ...m }, o);
  play(g, g.find('p1', 'hand', SC.robin));
  if (offered(g, 'p1')) accept(g);
  return g;
}

describe('OP05-010 Nico Robin: [On Play] K.O. up to 1 opposing Character with 1000 power or less', () => {
  it('K.O.s a 1000-power Character (the boundary)', () => {
    const g = playRobin({ characters: [SC.queen1] });
    choose(g, [g.find('p2', 'characters', SC.queen1)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
    expect(sorted(g, 'p2', 'trash')).toEqual([SC.queen1]);
  });

  it('K.O.s a 0-power Character', () => {
    const g = playRobin({ characters: [SC.tohToh] });
    choose(g, [g.find('p2', 'characters', SC.tohToh)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
  });

  it('a 2000-power Character is over the limit and is not offered', () => {
    const g = playRobin({ characters: [SC.robin, SC.queen1] });
    expect(choices(g)).toEqual([g.find('p2', 'characters', SC.queen1)]);
  });

  it('a 3000-power Character cannot be targeted: nothing to choose and nothing is K.O.’d', () => {
    const g = playRobin({ characters: [VAN.sunny] });
    expect(kind(g)).toBe('main');
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.sunny]);
  });

  it('"up to 1": choosing none K.O.s nothing', () => {
    const g = playRobin({ characters: [SC.queen1] });
    chooseNone(g);
    expect(sorted(g, 'p2', 'characters')).toEqual([SC.queen1]);
  });

  it('never more than 1 even with two eligible Characters', () => {
    const g = playRobin({ characters: [SC.queen1, SC.tohToh] });
    choose(g, [g.find('p2', 'characters', SC.queen1)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([SC.tohToh]);
  });

  it('my own 1000-power Character and the opposing Leader are not offered', () => {
    const g = playRobin({ characters: [SC.queen1] }, { characters: [SC.queen1] });
    expect(choices(g)).toEqual([g.find('p2', 'characters', SC.queen1)]);
  });

  it('current power counts: a 3000 Character reduced by Koala (−3000) to 0 can be K.O.’d', () => {
    const g = mg(
      SC.dragon,
      { hand: [SC.koala, SC.robin], costArea: { active: 3, rested: 0 } },
      { characters: [VAN.sunny] },
    );
    play(g, g.find('p1', 'hand', SC.koala));
    if (offered(g, 'p1')) accept(g);
    choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    play(g, g.find('p1', 'hand', SC.robin));
    if (offered(g, 'p1')) accept(g);
    choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
  });

  it('the Leader is never a target', () => {
    const g = playRobin({});
    expect(kind(g)).toBe('main');
    expect(g.zone('p2', 'leader')).toHaveLength(1);
  });
});
