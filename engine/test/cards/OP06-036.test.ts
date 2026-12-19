/** OP06-036 Ryuma. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, koBy, mk } from './helpers-op06g2.ts';

const ID = 'OP06-036';
const R = (card: string) => ({ card, rested: true });

describe('OP06-036 Ryuma', () => {
  it('[On Play] K.O.s up to 1 rested opponent Character with a cost of 4 or less', () => {
    const g = mk({ hand: [ID] }, { characters: [R(V.c4), R(V.c5), V.c2] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c5, V.c2]);
  });

  it("[On K.O.] does the same when Ryuma is K.O.'d", () => {
    const g = mk({ characters: [ID] }, { characters: [R(V.c3), V.c1] });
    koBy(g, 'p1', ID, 'p2');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1]);
  });

  it('"up to 1": may be declined', () => {
    const g = mk({ hand: [ID] }, { characters: [R(V.c4)] });
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('does nothing when no opponent Character is rested', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});
