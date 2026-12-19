/**
 * OP07-011 Bluejam (Character, Red, cost 4, 5000, Counter +1000, Goa Kingdom / Bluejam Pirates).
 *
 * Card text (cards/data):
 *   "[DON!! x1][When Attacking] K.O. up to 1 of your opponent's Characters with 2000 power or less."
 *
 * Rules relied on: [DON!! xN] needs N or more DON!! given to the card (CR 10-2-12); "up to 1" may
 * be none; the K.O. is by effect and happens when the attack is declared, before the Block Step.
 */
import { describe, expect, it } from 'vitest';
import { attack, noDefence } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  game,
  kind,
  SC,
  sortedIds,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-011';
const DEUCE = 'OP07-013'; // 2000
const MODA = 'OP07-014'; // 0
const PORCHEMY = 'OP07-012'; // 3000

function setup(don: number, oppChars: (string | { card: string; rested?: boolean })[]) {
  return game(
    { costArea: { active: 2, rested: 0 }, characters: [{ card: ME, don }] },
    { characters: oppChars },
  );
}

describe('OP07-011 Bluejam: [DON!! x1][When Attacking] K.O. up to 1 Character with ≤2000 power', () => {
  it('happy path: with 1 DON!! attached, attacking K.O.s a 2000-power Character', () => {
    const g = setup(1, [DEUCE]);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', DEUCE)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(sortedIds(g, 'p2', 'trash')).toEqual([DEUCE]);
  });

  it('the power limit is inclusive: 0 and 2000 are offered, 3000 is not', () => {
    const g = setup(1, [DEUCE, MODA, PORCHEMY]);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    expect(choiceCards(g)).toEqual([DEUCE, MODA].sort());
  });

  it('[DON!! x1]: with no DON!! attached nothing happens on attack', () => {
    const g = setup(0, [DEUCE]);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    expect(kind(g)).toBe('block');
    noDefence(g);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([DEUCE]);
  });

  it('[DON!! x1]: 2 DON!! attached also satisfy the condition (x1 means 1 or more)', () => {
    const g = setup(2, [DEUCE]);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    expect(choiceCards(g)).toEqual([DEUCE]);
  });

  it('"up to 1": choosing none K.O.s nobody and the attack goes on', () => {
    const g = setup(1, [DEUCE]);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    chooseNone(g);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([DEUCE]);
    expect(kind(g)).toBe('block');
  });

  it('only 1 Character is K.O.’d even if two qualify', () => {
    const g = setup(1, [DEUCE, MODA]);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', MODA)]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([DEUCE]);
  });

  it('a rested qualifying Character can be K.O.’d too', () => {
    const g = setup(1, [{ card: DEUCE, rested: true }]);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', DEUCE)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('no qualifying Character (only 3000-power ones): no choice, the attack proceeds to the Block Step', () => {
    const g = setup(1, [SC.c1p3, PORCHEMY]);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('block');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('the attack still resolves afterwards: 6000 power (5000 + 1 DON!!) takes a Life', () => {
    const g = setup(1, [DEUCE]);
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', DEUCE)]);
    noDefence(g);
    expect(g.life('p2')).toBe(3);
  });
});
