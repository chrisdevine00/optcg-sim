/** OP06-041 The Ark Noah. */
import { describe, expect, it } from 'vitest';
import { expectDecision, play, V } from './helpers.ts';
import { damageGame, mk, RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-041';

describe('OP06-041 The Ark Noah', () => {
  it("[On Play] rests all of your opponent's Characters, no choice", () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1, V.c6, { card: V.c3, rested: true }] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters').every((c) => c.rested)).toBe(true);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([ID]);
  });

  it('does not rest your own Characters or the opponent Leader', () => {
    const g = mk({ hand: [ID], characters: [V.c2] }, { characters: [V.c1] });
    play(g, ID);
    expect(g.card(g.find('p1', 'characters', V.c2)).rested).toBe(false);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });

  it('with no opponent Characters nothing happens', () => {
    const g = mk({ hand: [ID] }, {});
    play(g, ID);
    expectDecision(g, 'main', 'p1');
  });

  it('[Trigger] plays this card, and its [On Play] rests the opponent Characters', () => {
    const g = damageGame(ID, { leader: RED_LEADER }, { characters: [V.c1] });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([ID]);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(true);
  });
});
