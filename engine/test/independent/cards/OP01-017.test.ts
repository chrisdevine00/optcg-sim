/**
 * OP01-017 Nico Robin (Character, Red, cost 3, 4000, Counter +1000, {Straw Hat Crew}).
 * "[DON!! x1] [When Attacking] K.O. up to 1 of your opponent's Characters with 3000 power or less."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  choiceCards,
  choose,
  chooseNone,
  count,
  kind,
  myTurn,
  rested,
  SG,
  side,
  trash,
} from './helpers-op01-ind-g1.ts';

const R = 'OP01-017';

function game(robinDon: number, opp: (string | object)[]) {
  return myTurn(
    side(SG.redLeader, SG.red1, { characters: [{ card: R, don: robinDon }] as never }),
    side(SG.blueLeader, SG.blue1, { characters: opp as never }),
  );
}
const swing = (g: ReturnType<typeof game>) =>
  attack(g, g.find('p1', 'characters', R), g.leader('p2'));

describe('OP01-017 Robin: [DON!! x1] [When Attacking] K.O. up to 1 opposing Character with 3000 power or less', () => {
  it('K.O.s a 3000 power Character when attacking (boundary)', () => {
    const g = game(1, [SG.blue1]);
    swing(g);
    choose(g, [g.find('p2', 'characters', SG.blue1)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
    expect(trash(g, 'p2')).toEqual([SG.blue1]);
  });

  it('a 4000 power Character is not offered', () => {
    const g = game(1, [SG.blue2, SG.blue1]);
    swing(g);
    expect(choiceCards(g)).toEqual([SG.blue1]);
  });

  it('without a DON!! card on Robin nothing is K.O.’d', () => {
    const g = game(0, [SG.blue1]);
    swing(g);
    expect(kind(g)).toBe('block');
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('"up to 1": choosing none K.O.s nothing', () => {
    const g = game(1, [SG.blue1]);
    swing(g);
    chooseNone(g);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('only 1 Character is K.O.’d even when 2 qualify', () => {
    const g = game(1, [SG.blue1, rested(SG.blue1)]);
    swing(g);
    choose(g, [g.find('p2', 'characters', SG.blue1)]);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('a rested Character is a legal target', () => {
    const g = game(1, [rested(SG.blue1)]);
    swing(g);
    choose(g, [g.find('p2', 'characters', SG.blue1)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
  });

  it('with only stronger Characters there is nothing to K.O. and the attack goes on', () => {
    const g = game(1, [SG.blue3]);
    swing(g);
    if (kind(g) === 'choose') chooseNone(g);
    expect(count(g, 'p2', 'characters')).toBe(1);
    expect(kind(g)).toBe('block');
  });

  it('it is a K.O.: the Character goes to its owner’s trash, not the opposing Leader', () => {
    const g = game(1, [SG.blue1]);
    swing(g);
    expect(choiceCards(g)).toEqual([SG.blue1]);
    expect(g.life('p2')).toBe(4);
  });

  it('it triggers on attacking a Leader or a Character alike (here: an attack on a rested Character)', () => {
    const g = game(1, [rested(SG.blue1), rested(SG.blue2)]);
    attack(g, g.find('p1', 'characters', R), g.find('p2', 'characters', SG.blue2));
    choose(g, [g.find('p2', 'characters', SG.blue1)]);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });
});
