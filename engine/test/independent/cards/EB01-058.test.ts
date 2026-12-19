/**
 * EB01-058 Mont Blanc Cricket (Character, Yellow, cost 2, 3000, Counter +1000, {Strike}, {Monkey Mountain Alliance}).
 * "[DON!! x1] [Your Turn] If you have 2 or less Life cards, this Character gains +2000 power."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  fill,
  game,
  gameTheirs,
  LD,
  optionChoices,
  kind,
  play,
  VN,
  yesIfAsked,
} from './helpers-eb01-ind-g2.ts';

const C = 'EB01-058';

function cricket(don: number, lifeCount: number, turn: 'mine' | 'theirs' = 'mine') {
  const spec = {
    characters: [{ card: C, don }],
    life: fill(VN.mohji, lifeCount),
    costArea: { active: 10 - don, rested: 0 },
  };
  const g = turn === 'mine' ? game(LD.yamato, spec) : gameTheirs(LD.yamato, spec);
  return { g, id: g.find('p1', 'characters', C) };
}

describe('EB01-058 Mont Blanc Cricket', () => {
  it('1 DON!! and 2 Life: +2000 power (3000 + 1000 from the DON!! + 2000 = 6000)', () => {
    const { g, id } = cricket(1, 2);
    expect(g.power(id)).toBe(6000);
  });

  it('the DON!! itself adds +1000: without the DON!! x1 the bonus is off (3000)', () => {
    const { g, id } = cricket(0, 2);
    expect(g.power(id)).toBe(3000);
  });

  it('1 DON!! but 3 Life: no bonus (3000 + 1000 from the DON!!)', () => {
    const { g, id } = cricket(1, 3);
    expect(g.power(id)).toBe(4000);
  });

  it('boundary: 2 Life gives the bonus, 3 Life does not', () => {
    const two = cricket(1, 2);
    const three = cricket(1, 3);
    expect(two.g.power(two.id)).toBe(6000);
    expect(three.g.power(three.id)).toBe(4000);
  });

  it('"2 or less": 1 Life gives the bonus', () => {
    const { g, id } = cricket(1, 1);
    expect(g.power(id)).toBe(6000);
  });

  it('"2 or less": 0 Life gives the bonus', () => {
    const { g, id } = cricket(1, 0);
    expect(g.power(id)).toBe(6000);
  });

  it("[Your Turn]: on the opponent's turn there is no bonus (and a given DON!! adds nothing on the opponent's turn: 3000)", () => {
    const { g, id } = cricket(1, 2, 'theirs');
    expect(g.power(id)).toBe(3000);
  });

  it('2 DON!! given: still +2000 (DON!! x1 means at least 1): 3000 + 2000 + 2000', () => {
    const { g, id } = cricket(2, 2);
    expect(g.power(id)).toBe(7000);
  });

  it('the condition is live: losing a Life card mid-turn (Flampe adds one to the hand, 3 → 2) turns the bonus on', () => {
    const g = game(LD.yamato, {
      hand: ['EB01-056'],
      characters: [{ card: C, don: 1 }],
      life: fill(VN.mohji, 3),
      costArea: { active: 9, rested: 0 },
      deck: fill(VN.c1, 5),
    });
    const id = g.find('p1', 'characters', C);
    expect(g.power(id)).toBe(4000);
    play(g, g.find('p1', 'hand', 'EB01-056'));
    yesIfAsked(g);
    if (kind(g) === 'choose' && optionChoices(g).length)
      act(g, { type: 'pick', choice: { option: 'top' } });
    expect(g.power(id)).toBe(6000);
  });
});
