/**
 * OP05-023 Vergo (Character, Green, cost 3, 4000, Counter +1000, Donquixote Pirates / Navy).
 *
 * Card text: "[DON!! x1][When Attacking] K.O. up to 1 of your opponent's rested Characters with a cost
 * of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import { choose, chooseNone, choices, kind, VAN } from './kit.ts';
import { mg, SC, sorted } from './helpers-op05-ind-g1.ts';

const VERGO = 'OP05-023';

function game(don: number, opp: (string | { card: string; rested: boolean })[]) {
  return mg(SC.kid, { characters: [{ card: VERGO, don }] }, { characters: opp });
}
const vergo = (g: ReturnType<typeof game>) => g.find('p1', 'characters', VERGO);
const rested = (card: string) => ({ card, rested: true });

describe('OP05-023 Vergo: [DON!! x1][When Attacking] K.O. up to 1 opposing rested Character with cost 3 or less', () => {
  it('K.O.s a rested cost-3 Character (the boundary): Marco', () => {
    const g = game(1, [rested(VAN.marco)]);
    attack(g, vergo(g), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
    expect(sorted(g, 'p2', 'trash')).toEqual([VAN.marco]);
  });

  it('a rested cost-4 Character is not offered', () => {
    const g = game(1, [rested(VAN.hajrudin), rested(VAN.sai)]);
    attack(g, vergo(g), g.leader('p2'));
    expect(choices(g)).toEqual([g.find('p2', 'characters', VAN.sai)]);
  });

  it('an active Character with cost 3 or less is not offered', () => {
    const g = game(1, [VAN.marco, rested(VAN.sai)]);
    attack(g, vergo(g), g.leader('p2'));
    expect(choices(g)).toEqual([g.find('p2', 'characters', VAN.sai)]);
  });

  it('with only active or too-expensive Characters nothing is asked', () => {
    const g = game(1, [VAN.marco, rested(VAN.hajrudin)]);
    attack(g, vergo(g), g.leader('p2'));
    expect(kind(g)).toBe('block');
    expect(sorted(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('without a DON!! given to Vergo the effect does not trigger', () => {
    const g = game(0, [rested(VAN.marco)]);
    attack(g, vergo(g), g.leader('p2'));
    expect(kind(g)).not.toBe('choose');
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.marco]);
  });

  it('"up to 1": choosing none K.O.s nothing', () => {
    const g = game(1, [rested(VAN.marco)]);
    attack(g, vergo(g), g.leader('p2'));
    chooseNone(g);
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.marco]);
  });

  it('only 1 Character is K.O.’d with two eligible', () => {
    const g = game(1, [rested(VAN.marco), rested(VAN.sai)]);
    attack(g, vergo(g), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.sai]);
  });

  it('the opposing Leader is never a target and my own rested Characters are not offered', () => {
    const g = mg(
      SC.kid,
      { characters: [{ card: VERGO, don: 1 }, rested(VAN.sai)] },
      { characters: [rested(VAN.sunny)] },
    );
    attack(g, vergo(g), g.leader('p2'));
    expect(choices(g)).toEqual([g.find('p2', 'characters', VAN.sunny)]);
  });

  it('Vergo attacking an opposing rested Character can also use the effect before the battle', () => {
    const g = game(1, [rested(VAN.sai), rested(SC.tohToh)]);
    attack(g, vergo(g), g.find('p2', 'characters', VAN.sai));
    choose(g, [g.find('p2', 'characters', SC.tohToh)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.sai]);
  });
});
