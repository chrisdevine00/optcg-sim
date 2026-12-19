/**
 * OP01-007 Caribou (Character, Red, cost 3, 4000, Counter +1000, {Caribou Pirates}/{Supernovas}).
 * "[On K.O.] K.O. up to 1 of your opponent's Characters with 4000 power or less."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  choiceCards,
  choose,
  chooseNone,
  count,
  kind,
  noDefence,
  rested,
  SG,
  side,
  theirTurn,
  trash,
} from './helpers-op01-ind-g1.ts';

const C = 'OP01-007';

/** p2 (attacker) hits my rested Caribou with `attacker`; p2 also has `others` on the field. */
function game(attacker: string, others: (string | object)[] = []) {
  return theirTurn(
    side(SG.blueLeader, SG.blue1, { characters: [rested(C)] }),
    side(SG.redLeader, SG.red1, { characters: [attacker, ...others] as never }),
  );
}

describe('OP01-007 Caribou: [On K.O.] K.O. up to 1 opposing Character with 4000 power or less', () => {
  it('K.O.’d in battle, it K.O.s a 4000 power Character (boundary)', () => {
    const g = game(SG.red4, [SG.red2]);
    attack(g, g.find('p2', 'characters', SG.red4), g.find('p1', 'characters', C));
    noDefence(g);
    choose(g, [g.find('p2', 'characters', SG.red2)]);
    expect(trash(g, 'p1')).toEqual([C]);
    expect(trash(g, 'p2')).toEqual([SG.red2]);
  });

  it('a 5000 power Character is not offered', () => {
    const g = game(SG.red4, [SG.red3, SG.red1]);
    attack(g, g.find('p2', 'characters', SG.red4), g.find('p1', 'characters', C));
    noDefence(g);
    expect(choiceCards(g)).toEqual([SG.red1]);
  });

  it('the attacker itself can be the target if it has 4000 power or less', () => {
    const g = game(SG.red2);
    attack(g, g.find('p2', 'characters', SG.red2), g.find('p1', 'characters', C));
    noDefence(g);
    // Sai (4000) ties Caribou (4000): Caribou is K.O.’d and may K.O. Sai back.
    choose(g, [g.find('p2', 'characters', SG.red2)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
  });

  it('"up to 1": choosing none K.O.s nothing', () => {
    const g = game(SG.red4, [SG.red1]);
    attack(g, g.find('p2', 'characters', SG.red4), g.find('p1', 'characters', C));
    noDefence(g);
    chooseNone(g);
    expect(count(g, 'p2', 'characters')).toBe(2);
    expect(trash(g, 'p1')).toEqual([C]);
  });

  it('only 1 Character is K.O.’d even if two qualify', () => {
    const g = game(SG.red4, [SG.red1, SG.red2]);
    attack(g, g.find('p2', 'characters', SG.red4), g.find('p1', 'characters', C));
    noDefence(g);
    choose(g, [g.find('p2', 'characters', SG.red1)]);
    expect(count(g, 'p2', 'characters')).toBe(2);
  });

  it('it does not trigger if Caribou survives the battle (the attacker has less power)', () => {
    const g = game(SG.red1, [SG.red2]); // Komachiyo 3000 attacks Caribou 4000
    attack(g, g.find('p2', 'characters', SG.red1), g.find('p1', 'characters', C));
    noDefence(g);
    expect(count(g, 'p1', 'characters')).toBe(1);
    expect(count(g, 'p2', 'characters')).toBe(2);
    expect(kind(g)).toBe('main');
  });

  it('with no Character of 4000 or less to K.O., the K.O. of Caribou still happens', () => {
    const g = game(SG.red4, [SG.red3]);
    attack(g, g.find('p2', 'characters', SG.red4), g.find('p1', 'characters', C));
    noDefence(g);
    if (kind(g) === 'choose') chooseNone(g);
    expect(trash(g, 'p1')).toEqual([C]);
    expect(count(g, 'p2', 'characters')).toBe(2);
  });

  it('the opposing Leader is never a target (Characters only)', () => {
    const g = game(SG.red4, [SG.red1]);
    attack(g, g.find('p2', 'characters', SG.red4), g.find('p1', 'characters', C));
    noDefence(g);
    expect(choiceCards(g)).toEqual([SG.red1]);
  });

  it('when every other Character has more than 4000 power, none is offered', () => {
    const g = game(SG.red4, [SG.red3]);
    attack(g, g.find('p2', 'characters', SG.red4), g.find('p1', 'characters', C));
    noDefence(g);
    expect(choiceCards(g)).toEqual([]);
  });
});
