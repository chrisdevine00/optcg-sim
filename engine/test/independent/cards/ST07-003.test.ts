/**
 * ST07-003 Charlotte Katakuri (Yellow Character, cost 4, 6000, {Big Mom Pirates}).
 * "[On Play] Look at up to 1 card from the top of your or your opponent's Life cards, and place it at the top or
 *  bottom of the Life cards. Then, if you have less Life cards than your opponent, this Character gains [Rush] during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  canAttackAny,
  endTurn,
  kind,
  LIFE,
  option,
  playFromHand,
  pos,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST07-003';
const OPP = ['OP01-023', 'OP02-006', 'OP01-018', 'OP02-007'] as const;
const ids = (g: ReturnType<typeof pos>, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.card);

function game(mine: string[], theirs: string[]) {
  const g = pos({ hand: [U], life: mine }, { life: theirs });
  playFromHand(g, U);
  return g;
}

describe('ST07-003 Charlotte Katakuri', () => {
  it('looks at my own top Life card and places it at the bottom', () => {
    const g = game([LIFE[0], LIFE[1]], [...OPP]);
    option(g, 'you');
    option(g, 'bottom');
    expect(ids(g, 'p1')).toEqual([LIFE[1], LIFE[0]]);
    expect(ids(g, 'p2')).toEqual([...OPP]);
  });

  it('looks at my own top Life card and puts it back on top (order unchanged)', () => {
    const g = game([LIFE[0], LIFE[1]], [...OPP]);
    option(g, 'you');
    option(g, 'top');
    expect(ids(g, 'p1')).toEqual([LIFE[0], LIFE[1]]);
  });

  it("looks at the opponent's top Life card and places it at the bottom", () => {
    const g = game([...LIFE], [...OPP]);
    option(g, 'opponent');
    option(g, 'bottom');
    expect(ids(g, 'p2')).toEqual([OPP[1], OPP[2], OPP[3], OPP[0]]);
    expect(ids(g, 'p1')).toEqual([...LIFE]);
  });

  it('"up to 1": looking at nothing leaves both Life areas unchanged', () => {
    const g = game([...LIFE], [...OPP]);
    option(g, 'none');
    expect(ids(g, 'p1')).toEqual([...LIFE]);
    expect(ids(g, 'p2')).toEqual([...OPP]);
  });

  it('fewer Life than the opponent (2 vs 4): gains [Rush] and can attack this turn', () => {
    const g = game([LIFE[0], LIFE[1]], [...OPP]);
    option(g, 'you');
    option(g, 'top');
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).toContain('Rush');
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it('equal Life (3 vs 3): no [Rush], it cannot attack the turn it is played', () => {
    const g = game([...LIFE], [LIFE[0], LIFE[1], LIFE[2]]);
    option(g, 'you');
    option(g, 'top');
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).not.toContain('Rush');
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(false);
  });

  it('more Life than the opponent (4 vs 2): no [Rush]', () => {
    const g = game([...OPP], [LIFE[0], LIFE[1]]);
    option(g, 'you');
    option(g, 'top');
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).not.toContain('Rush');
  });

  it('the [Rush] half does not depend on looking: choosing nobody still gives [Rush] when behind on Life', () => {
    const g = game([LIFE[0]], [...OPP]);
    option(g, 'none');
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).toContain('Rush');
  });

  it('[Rush] lasts "during this turn" only', () => {
    const g = game([LIFE[0]], [...OPP]);
    option(g, 'none');
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).toContain('Rush');
    endTurn(g);
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).not.toContain('Rush');
  });
});
