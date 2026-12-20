/**
 * ST07-008 Charlotte Pudding (Yellow Character, cost 2, 3000, Counter +2000, {Big Mom Pirates}).
 * "[On Play] Look at up to 1 card from the top of your or your opponent's Life cards, and place it at the top or
 *  bottom of the Life cards."
 */
import { describe, expect, it } from 'vitest';
import { atMain, kind, LIFE, option, playFromHand, pos, chars } from './helpers-st0109-ind-g4.ts';

const U = 'ST07-008';
const OPP = ['OP01-023', 'OP02-006', 'OP01-018'] as const;
const ids = (g: ReturnType<typeof pos>, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.card);

function game() {
  const g = pos({ hand: [U], life: [...LIFE] }, { life: [...OPP] });
  playFromHand(g, U);
  return g;
}

describe('ST07-008 Charlotte Pudding', () => {
  it('own top Life card placed at the bottom', () => {
    const g = game();
    option(g, 'you');
    option(g, 'bottom');
    expect(ids(g, 'p1')).toEqual([LIFE[1], LIFE[2], LIFE[0]]);
    expect(ids(g, 'p2')).toEqual([...OPP]);
  });

  it('own top Life card placed at the top: unchanged', () => {
    const g = game();
    option(g, 'you');
    option(g, 'top');
    expect(ids(g, 'p1')).toEqual([...LIFE]);
  });

  it("the opponent's top Life card placed at the bottom", () => {
    const g = game();
    option(g, 'opponent');
    option(g, 'bottom');
    expect(ids(g, 'p2')).toEqual([OPP[1], OPP[2], OPP[0]]);
    expect(ids(g, 'p1')).toEqual([...LIFE]);
  });

  it("the opponent's top Life card placed at the top: unchanged", () => {
    const g = game();
    option(g, 'opponent');
    option(g, 'top');
    expect(ids(g, 'p2')).toEqual([...OPP]);
  });

  it('"up to 1": looking at nothing changes nothing', () => {
    const g = game();
    option(g, 'none');
    expect(ids(g, 'p1')).toEqual([...LIFE]);
    expect(ids(g, 'p2')).toEqual([...OPP]);
    expect(atMain(g)).toBe(true);
  });

  it('only the TOP card is moved: the other Life cards keep their order', () => {
    const g = game();
    option(g, 'opponent');
    option(g, 'bottom');
    expect(ids(g, 'p2').slice(0, 2)).toEqual([OPP[1], OPP[2]]);
  });

  it('the number of Life cards never changes', () => {
    const g = game();
    option(g, 'you');
    option(g, 'bottom');
    expect(ids(g, 'p1')).toHaveLength(3);
    expect(ids(g, 'p2')).toHaveLength(3);
  });

  it('gives no [Rush] and nothing else: Pudding cannot attack the turn it is played', () => {
    const g = game();
    option(g, 'none');
    expect(chars(g)).toEqual([U]);
    expect(g.card(g.find('p1', 'characters', U)).keywords).not.toContain('Rush');
    expect(kind(g)).toBe('main');
  });

  it('does not fire when Pudding is already on the field', () => {
    const g = pos({ characters: [U], life: [...LIFE] }, { life: [...OPP] });
    expect(kind(g)).toBe('main');
    expect(ids(g, 'p1')).toEqual([...LIFE]);
  });
});
