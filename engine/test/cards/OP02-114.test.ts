/** OP02-114 Borsalino. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { game, PLAIN_BLUE } from './helpers.ts';
import { RED } from './helpers-op02g5.ts';

const ID = 'OP02-114';
const mk = (opp: boolean) =>
  game(
    { leader: RED, characters: [ID] },
    { leader: PLAIN_BLUE },
    opp ? { turn: 4, activePlayer: 'p2' } : {},
  );
const id = (g: ReturnType<typeof mk>) => g.find('p1', 'characters', ID);
const koBy = (g: ReturnType<typeof mk>, by: 'p1' | 'p2') => {
  g.state = applyOp(g.state, { op: 'ko', card: id(g), by }).state;
  return g.zone('p1', 'characters').length === 0;
};

describe('OP02-114 Borsalino', () => {
  it('has [Blocker]', () => {
    expect(mk(false).card(id(mk(false))).keywords).toContain('Blocker');
  });

  it("[Opponent's Turn]: +1000 power", () => {
    const g = mk(true);
    expect(g.power(id(g))).toBe(6000);
  });

  it('on your own turn it has its printed 5000', () => {
    const g = mk(false);
    expect(g.power(id(g))).toBe(5000);
  });

  it("[Opponent's Turn]: an opponent effect cannot K.O. it", () => {
    expect(koBy(mk(true), 'p2')).toBe(false);
  });

  it('on your own turn the K.O. protection is off (R15)', () => {
    expect(koBy(mk(false), 'p1')).toBe(true);
  });
});
