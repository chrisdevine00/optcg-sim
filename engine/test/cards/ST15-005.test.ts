/** ST15-005 Portgas.D.Ace. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, pick, V } from './helpers.ts';
import { cardsIn, mk, plantLeaderEffect, PLAIN_BLUE, WHITEBEARD_LEADER } from './helpers-prbst.ts';

const ID = 'ST15-005';
const KO = { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } };

describe('ST15-005 Portgas.D.Ace', () => {
  it('with a Leader whose type includes "Whitebeard Pirates": gains [Rush]', () => {
    const g = mk({ leader: WHITEBEARD_LEADER, characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Rush');
  });

  it('a Leader of another type: no [Rush]', () => {
    const g = mk({ leader: PLAIN_BLUE, characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Rush');
  });

  it('has a Counter of 1000 (printed)', () => {
    const g = mk({ hand: [ID] });
    expect(g.card(g.find('p1', 'hand', ID)).counter).toBe(1000);
  });

  const byOpponent = (action: Record<string, unknown>, chars: string[] = [ID, V.c1]) => {
    const g = mk({ characters: chars }, {}, { turn: 4, activePlayer: 'p2' });
    plantLeaderEffect(g, action);
    return g;
  };
  const ace = (g: ReturnType<typeof mk>) => g.find('p1', 'characters', ID);

  it("instead of being removed by the opponent's effect, you may give it -2000 power this turn", () => {
    const g = byOpponent(KO);
    pick(g, [ace(g)]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID, V.c1]);
    expect(g.power(ace(g))).toBe(4000);
  });

  it('declined: the Character is removed', () => {
    const g = byOpponent(KO);
    pick(g, [ace(g)]);
    decline(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([V.c1]);
  });

  it('Once Per Turn: the second removal in a turn is not replaced', () => {
    const g = byOpponent(KO);
    pick(g, [ace(g)]);
    accept(g);
    plantLeaderEffect(g, KO);
    pick(g, [ace(g)]);
    expect(dec(g)?.kind).toBe('main');
    expect(cardsIn(g, 'p1', 'characters')).toEqual([V.c1]);
  });

  it('does not fire for another of your Characters', () => {
    const g = byOpponent(KO);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.power(ace(g))).toBe(6000);
  });
});
