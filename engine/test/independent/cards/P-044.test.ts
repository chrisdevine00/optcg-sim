/**
 * P-044 Sabo (Red Character, cost 3, 4000, Counter +1000, {Revolutionary Army}).
 * "[DON!! x1] If you have 4 or less cards in your hand, this Character gains +2000 power."
 *
 * Power reading: a DON!! given to a Character adds +1000 on its owner's turn only (CR 6-5-5-2).
 * [DON!! x1] needs at least 1 DON!! given to this Character, in any turn.
 */
import { describe, expect, it } from 'vitest';
import { at, endTurn, playFromHand, pos, times, VN, LD } from './helpers-p2-ind-g2.ts';

const SABO = 'P-044';
const FILL = VN.gordon;

function game(opts: { don: number; hand: number; leaderDon?: number }) {
  return pos({
    leader: opts.leaderDon ? { card: LD.luffy, don: opts.leaderDon } : LD.luffy,
    characters: [{ card: SABO, don: opts.don }],
    hand: times(opts.hand, FILL),
    costArea: { active: 9 - opts.don, rested: 0 },
  });
}
const sabo = (g: ReturnType<typeof game>) => at(g, 'p1', 'characters', SABO);

describe('P-044 Sabo', () => {
  it('1 DON!! and 4 cards in hand: +2000 (4000 + 1000 DON!! + 2000)', () => {
    const g = game({ don: 1, hand: 4 });
    expect(g.power(sabo(g))).toBe(7000);
  });

  it('1 DON!! and 5 cards in hand: no bonus (4000 + 1000)', () => {
    const g = game({ don: 1, hand: 5 });
    expect(g.power(sabo(g))).toBe(5000);
  });

  it('0 cards in hand is "4 or less": +2000', () => {
    const g = game({ don: 1, hand: 0 });
    expect(g.power(sabo(g))).toBe(7000);
  });

  it('no DON!! given: no bonus even with a small hand', () => {
    const g = game({ don: 0, hand: 2 });
    expect(g.power(sabo(g))).toBe(4000);
  });

  it('2 DON!! given still count as [DON!! x1]: bonus applies once (4000 + 2000 + 2000)', () => {
    const g = game({ don: 2, hand: 3 });
    expect(g.power(sabo(g))).toBe(8000);
  });

  it('a DON!! on the Leader does not satisfy this Character [DON!! x1]', () => {
    const g = game({ don: 0, hand: 3, leaderDon: 1 });
    expect(g.power(sabo(g))).toBe(4000);
  });

  it('it follows the hand size: playing a card from a 5 card hand turns the bonus on', () => {
    const g = game({ don: 1, hand: 5 });
    expect(g.power(sabo(g))).toBe(5000);
    playFromHand(g, FILL);
    expect(g.zone('p1', 'hand')).toHaveLength(4);
    expect(g.power(sabo(g))).toBe(7000);
  });

  it("in the opponent's turn the DON!! adds no power but [DON!! x1] is met: 4000 + 2000", () => {
    const g = game({ don: 1, hand: 3 });
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(g.power(sabo(g))).toBe(6000);
  });

  it('with 6 cards in hand in the opponent’s turn: base 4000 only', () => {
    const g = game({ don: 1, hand: 6 });
    endTurn(g);
    expect(g.power(sabo(g))).toBe(4000);
  });
});
