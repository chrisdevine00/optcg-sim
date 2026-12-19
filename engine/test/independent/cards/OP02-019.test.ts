/**
 * OP02-019 Rakuyo (Character, Red, cost 3, 4000, Counter +1000, {Whitebeard Pirates}).
 * "[DON!! x1] [Your Turn] All of your Characters with a type including "Whitebeard Pirates" gain
 * +1000 power."
 * Rules: a DON!! given to a card gives +1000 power during its controller's turn (CR 6-5-5-2).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act } from '../helpers.ts';
import { myTurn, placed, SC, side, theirTurn } from './helpers-op02-ind-g1.ts';

const RK = 'OP02-019';
const KD = 'OP02-006'; // Kingdew, 7000, Whitebeard Pirates
const SQ = 'OP02-009'; // Squard, 5000, Whitebeard Pirates Allies
const NG = 'OP02-001';

function game(don: number, p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(NG, SC.c1, { characters: [placed(RK, { don }), KD, SC.c2], ...p1 }),
    side(SC.croc, SC.mohji, { characters: [KD] }),
  );
}

describe('OP02-019 Rakuyo: [DON!! x1] [Your Turn] my Whitebeard Pirates Characters gain +1000', () => {
  it('with 1 DON!! on my turn, another Whitebeard Pirates Character gets +1000', () => {
    const g = game(1);
    expect(g.power(g.find('p1', 'characters', KD))).toBe(8000);
  });

  it('Rakuyo itself gains it (4000 + 1000 for the DON!! + 1000)', () => {
    const g = game(1);
    expect(g.power(g.find('p1', 'characters', RK))).toBe(6000);
  });

  it('without DON!! there is no bonus (Rakuyo is plain 4000, Kingdew 7000)', () => {
    const g = game(0);
    expect(g.power(g.find('p1', 'characters', RK))).toBe(4000);
    expect(g.power(g.find('p1', 'characters', KD))).toBe(7000);
  });

  it('a Character whose type merely includes Whitebeard Pirates ({Whitebeard Pirates Allies}) gains +1000', () => {
    const g = game(1, { characters: [placed(RK, { don: 1 }), SQ] });
    expect(g.power(g.find('p1', 'characters', SQ))).toBe(6000);
  });

  it('a Character of another type is not boosted', () => {
    const g = game(1);
    expect(g.power(g.find('p1', 'characters', SC.c2))).toBe(4000);
  });

  it('the opponent’s Whitebeard Pirates Characters are not boosted', () => {
    const g = game(1);
    expect(g.power(g.find('p2', 'characters', KD))).toBe(7000);
  });

  it('my Leader is not boosted even though it is a Whitebeard Pirates card ("Characters")', () => {
    const g = game(1);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('it is a [Your Turn] effect: on the opponent’s turn there is no bonus', () => {
    const g = theirTurn(
      side(NG, SC.c1, { characters: [placed(RK, { don: 1 }), KD] }),
      side(SC.croc, SC.mohji),
    );
    expect(g.power(g.find('p1', 'characters', KD))).toBe(7000);
  });

  it('2 DON!! given still gives +1000, not +2000 (Rakuyo 4000 + 2000 DON!! + 1000)', () => {
    const g = game(2);
    expect(g.power(g.find('p1', 'characters', RK))).toBe(7000);
    expect(g.power(g.find('p1', 'characters', KD))).toBe(8000);
  });

  it('two Rakuyo each give +1000 (the bonuses stack)', () => {
    const g = game(1, { characters: [placed(RK, { don: 1 }), placed(RK, { don: 1 }), KD] });
    expect(g.power(g.find('p1', 'characters', KD))).toBe(9000);
  });

  it('the bonus is gone again on the opponent’s turn after it ends my turn', () => {
    const g = game(1);
    act(g, { type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', KD))).toBe(7000);
  });
});
