/**
 * OP08-006 Chessmarimo (Character, Red, cost 5, 6000, Counter +1000, types Ranged/Strike, type Drum Kingdom).
 *
 * Card text (cards/data):
 *   "[Your Turn] If you have [Kuromarimo] and [Chess] in your trash, this Character gains +2000 power."
 *
 * Rules: [Your Turn] is a condition holding on my turn only (CR 8-3-2-4); both exact names must be
 * in my trash (CR 2-1-2; QA-OP08 Q2: matched by name); a permanent effect is re-read continuously
 * (CR 8-1-3-3); cards elsewhere (hand, field, opponent's trash) do not count.
 */
import { describe, expect, it } from 'vitest';
import { endTurn } from '../helpers.ts';
import { myTurn, RED, SC, side } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const CHESSMARIMO = 'OP08-006';
const KURO = 'OP08-004';
const CHESS = 'OP08-005';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.luffy, RED, { characters: [CHESSMARIMO], ...p1 }),
    side(SC.crocodile, 'OP02-060', p2),
  );
}

const pow = (g: TestGame) => g.power(g.find('p1', 'characters', CHESSMARIMO));

describe('OP08-006 Chessmarimo: [Your Turn] +2000 while Kuromarimo and Chess are both in my trash', () => {
  it('with both in my trash it has 8000 power on my turn', () => {
    const g = game({ trash: [KURO, CHESS] });
    expect(pow(g)).toBe(8000);
  });

  it('QA-OP08 Q2: the names are what counts: extra other cards in the trash change nothing', () => {
    const g = game({ trash: [SC.sai, KURO, SC.marco, CHESS] });
    expect(pow(g)).toBe(8000);
  });

  it('with neither in the trash it has its printed 6000', () => {
    const g = game();
    expect(pow(g)).toBe(6000);
  });

  it('with only Kuromarimo in the trash it has 6000', () => {
    const g = game({ trash: [KURO] });
    expect(pow(g)).toBe(6000);
  });

  it('with only Chess in the trash it has 6000', () => {
    const g = game({ trash: [CHESS] });
    expect(pow(g)).toBe(6000);
  });

  it('two copies of one name do not stand in for the other name', () => {
    const g = game({ trash: [CHESS, CHESS] });
    expect(pow(g)).toBe(6000);
  });

  it('[Your Turn]: on the opponent’s turn it is back to 6000', () => {
    const g = game({ trash: [KURO, CHESS] });
    endTurn(g);
    expect(pow(g)).toBe(6000);
  });

  it('and it is 8000 again on my next turn', () => {
    const g = game({ trash: [KURO, CHESS] });
    endTurn(g);
    endTurn(g);
    expect(pow(g)).toBe(8000);
  });

  it('they must be in my trash: both in my hand, or on the field, give no bonus', () => {
    const g = game({ hand: [KURO, CHESS], characters: [CHESSMARIMO, KURO, CHESS] });
    expect(pow(g)).toBe(6000);
  });

  it('the opponent’s trash does not count', () => {
    const g = game({}, { trash: [KURO, CHESS] });
    expect(pow(g)).toBe(6000);
  });
});
