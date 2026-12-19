/**
 * OP01-013 Sanji (Character, Red, cost 2, 3000, Counter +2000, {Straw Hat Crew}).
 * "[Activate: Main] [Once Per Turn] You may add 1 card from your Life area to your hand: This
 * Character gains +2000 power during this turn. Then, give this Character up to 2 rested DON!! cards."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  count,
  don,
  endTurn,
  hand,
  kind,
  myTurn,
  pickOpt,
  SG,
  side,
} from './helpers-op01-ind-g1.ts';

const S = 'OP01-013';

function game(life: string[], rested: number, fresh = false, active = 0) {
  return myTurn(
    side(SG.redLeader, SG.red1, {
      life,
      characters: [fresh ? { card: S, playedThisTurn: true } : S] as never,
      costArea: { active, rested },
    }),
    side(SG.blueLeader, SG.blue1),
  );
}

/** Activate Sanji and answer a "how many DON!!" question with `n` if one is asked. */
function run(g: ReturnType<typeof game>, n = 2) {
  activate(g, g.find('p1', 'characters', S));
  if (kind(g) === 'choose') pickOpt(g, String(n));
}

describe('OP01-013 Sanji: [Activate: Main] [Once Per Turn] Life to hand: +2000, then give up to 2 rested DON!!', () => {
  it('adds a Life card to hand, gains +2000 and takes 2 rested DON!!', () => {
    const g = game([SG.red1, SG.red2, SG.red3], 3);
    const s = g.find('p1', 'characters', S);
    run(g);
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(don(g, 'p1').given).toBe(2);
    expect(don(g, 'p1').rested).toBe(1);
    // 3000 base, +2000 from the effect, +1000 per DON!! given during my turn
    expect(g.power(s)).toBe(7000);
  });

  it('the DON!! given are the rested ones, the active ones stay put', () => {
    const g = game([SG.red1, SG.red2], 2, false, 3);
    run(g);
    expect(don(g, 'p1').given).toBe(2);
    expect(don(g, 'p1').rested).toBe(0);
    expect(don(g, 'p1').active).toBe(3);
  });

  it('"up to 2": with only 1 rested DON!! only 1 is given', () => {
    const g = game([SG.red1, SG.red2], 1, false, 2);
    run(g, 1);
    expect(don(g, 'p1').given).toBe(1);
    expect(don(g, 'p1').active).toBe(2);
  });

  it('with no rested DON!! the +2000 still happens and no DON!! is given', () => {
    const g = game([SG.red1, SG.red2], 0, false, 2);
    const s = g.find('p1', 'characters', S);
    run(g, 0);
    expect(don(g, 'p1').given).toBe(0);
    expect(g.power(s)).toBe(5000);
  });

  it('[Once Per Turn]: it cannot be activated a second time', () => {
    const g = game([SG.red1, SG.red2, SG.red3], 4);
    run(g);
    expect(kind(g)).toBe('main');
    expect(abilities(g, g.find('p1', 'characters', S))).toEqual([]);
    expect(count(g, 'p1', 'life')).toBe(2);
  });

  it('with no Life cards the cost cannot be paid: it is not offered', () => {
    const g = game([], 3);
    expect(abilities(g, g.find('p1', 'characters', S))).toEqual([]);
  });

  it('it can be activated the turn Sanji is played (no attack is involved)', () => {
    const g = game([SG.red1, SG.red2], 2, true);
    run(g);
    expect(count(g, 'p1', 'life')).toBe(1);
    expect(g.power(g.find('p1', 'characters', S))).toBe(7000);
  });

  it('only 1 Life card is added', () => {
    const g = game([SG.red1, SG.red2, SG.red3, SG.red4], 2);
    run(g);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('the +2000 ends with the turn', () => {
    const g = game([SG.red1, SG.red2], 0, false, 2);
    const s = g.find('p1', 'characters', S);
    run(g, 0);
    expect(g.power(s)).toBe(5000);
    endTurn(g);
    endTurn(g);
    expect(g.power(s)).toBe(3000);
  });
});
