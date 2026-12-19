/** OP02-023 You May Be a Fool...but I Still Love You. */
import { describe, expect, it } from 'vitest';
import type { Ability } from '@optcg/cards';
import { withAbilities } from '../../src/testing.ts';
import { BLUE, play, V } from './helpers.ts';
import { mk, offeredAb, RED, trigStep } from './helpers-op08g2.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'OP02-023';
const PLANT = V.c3; // a vanilla given a planted [Activate: Main] whose cost adds a Life card to the hand

const plantLifeCost = (g: TestGame): void => {
  g.state = withAbilities(g.state, PLANT, [
    {
      id: 'l',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ lifeToHand: { from: 'top', n: 1 } }],
      effect: [],
    } as Ability,
  ]);
};
const board = (life: number) =>
  mk(RED, { hand: [ID], characters: [PLANT], life: Array.from({ length: life }, () => BLUE) });

describe('OP02-023 You May Be a Fool...but I Still Love You', () => {
  it('[Main]: with 3 Life, your own Life-to-hand costs cannot be paid this turn (Q14)', () => {
    const g = board(3);
    plantLifeCost(g);
    expect(offeredAb(g, g.find('p1', 'characters', PLANT), 'l')).toBe(true);
    play(g, ID);
    expect(offeredAb(g, g.find('p1', 'characters', PLANT), 'l')).toBe(false);
  });

  it('with 4 or more Life the effect can be activated but nothing happens (Q15)', () => {
    const g = board(4);
    plantLifeCost(g);
    play(g, ID);
    expect(offeredAb(g, g.find('p1', 'characters', PLANT), 'l')).toBe(true);
  });

  it('with 1 Life the condition holds ("3 or less" counts the current Life, Q13)', () => {
    const g = board(1);
    plantLifeCost(g);
    play(g, ID);
    expect(g.life('p1')).toBe(1);
    expect(offeredAb(g, g.find('p1', 'characters', PLANT), 'l')).toBe(false);
  });

  it('the bar lasts this turn only', () => {
    const g = board(3);
    plantLifeCost(g);
    play(g, ID);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(offeredAb(g, g.find('p1', 'characters', PLANT), 'l')).toBe(true);
  });

  it('[Trigger]: your Leader gains +1000 power during this turn', () => {
    const g = trigStep(ID);
    const before = g.power(g.leader('p1'))!;
    g.act({ type: 'trigger', activate: true });
    expect(g.power(g.leader('p1'))).toBe(before + 1000);
  });
});
