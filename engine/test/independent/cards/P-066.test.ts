/**
 * P-066 Boa Hancock (Blue Character, cost 4, 5000, Counter +1000, {Kuja Pirates}/{The Seven Warlords of the Sea}).
 * "[Your Turn] If you have 5 or less cards in your hand, all of your [Kuja Pirates] type Characters gain +1000 power."
 */
import { describe, expect, it } from 'vitest';
import { at, endTurn, playFromHand, pos, S, times, VN } from './helpers-p2-ind-g2.ts';

const H = 'P-066';

function game(
  hand: number,
  extra: Parameters<typeof pos>[0] = {},
  opp: Parameters<typeof pos>[1] = {},
) {
  return pos({ characters: [H, S.kuja, VN.c3], hand: times(hand, VN.gordon), ...extra }, opp);
}
const pw = (g: ReturnType<typeof game>, p: 'p1' | 'p2', c: string) =>
  g.power(at(g, p, 'characters', c));

describe('P-066 Boa Hancock', () => {
  it('5 cards in hand: all my {Kuja Pirates} Characters get +1000, herself included', () => {
    const g = game(5);
    expect(pw(g, 'p1', H)).toBe(6000);
    expect(pw(g, 'p1', S.kuja)).toBe(2000);
  });

  it('6 cards in hand: no bonus', () => {
    const g = game(6);
    expect(pw(g, 'p1', H)).toBe(5000);
    expect(pw(g, 'p1', S.kuja)).toBe(1000);
  });

  it('0 cards in hand: bonus', () => {
    const g = game(0);
    expect(pw(g, 'p1', H)).toBe(6000);
  });

  it('Characters that are not {Kuja Pirates} get nothing', () => {
    const g = game(3);
    expect(pw(g, 'p1', VN.c3)).toBe(5000);
  });

  it('my Leader gets nothing, even a {Kuja Pirates} one', () => {
    const g = game(3, { leader: 'OP07-038' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the opponent’s {Kuja Pirates} Characters get nothing', () => {
    const g = game(3, {}, { characters: [S.kuja] });
    expect(pw(g, 'p2', S.kuja)).toBe(1000);
  });

  it('it is checked live: playing a card from a 6 card hand turns the bonus on', () => {
    const g = game(6);
    expect(pw(g, 'p1', H)).toBe(5000);
    playFromHand(g, VN.gordon);
    expect(g.zone('p1', 'hand')).toHaveLength(5);
    expect(pw(g, 'p1', H)).toBe(6000);
    expect(pw(g, 'p1', S.kuja)).toBe(2000);
  });

  it('[Your Turn] only: in the opponent’s turn there is no bonus', () => {
    const g = game(3);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(pw(g, 'p1', H)).toBe(5000);
    expect(pw(g, 'p1', S.kuja)).toBe(1000);
  });

  it('two Hancocks: each [Your Turn] effect gives +1000, so each Kuja gets +2000', () => {
    const g = pos({ characters: [H, H, S.kuja], hand: times(2, VN.gordon) }, {});
    expect(pw(g, 'p1', H)).toBe(7000);
    expect(pw(g, 'p1', S.kuja)).toBe(3000);
  });
});
