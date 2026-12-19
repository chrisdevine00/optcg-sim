/** OP04-108 Charlotte Moscato. */
import { describe, expect, it } from 'vitest';
import { hand, pick, V } from './helpers.ts';
import { mk } from './helpers-a09g1.ts';
import { cardsOf, trigGame } from './helpers-a10g4.ts';

const ID = 'OP04-108';
const hasBanish = (don: number) => {
  const g = mk({
    characters: [{ card: ID, don } as never],
    costArea: { active: 10 - don, rested: 0 },
  });
  return g.card(g.find('p1', 'characters', ID)).keywords.includes('Banish');
};

describe('OP04-108 Charlotte Moscato', () => {
  it('[DON!! x1]: gains [Banish]', () => {
    expect(hasBanish(1)).toBe(true);
  });

  it('without a DON!! given it has no [Banish]', () => {
    expect(hasBanish(0)).toBe(false);
  });

  it('[Trigger]: trash 1 card from your hand: play this card', () => {
    const g = trigGame(ID, { hand: [V.c1, V.c2] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(cardsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('with an empty hand the [Trigger] cannot be paid', () => {
    const g = trigGame(ID, { hand: [] });
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
  });
});
