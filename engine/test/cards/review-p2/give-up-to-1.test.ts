/**
 * Review m6b-P2: "Give up to 1 rested DON!! card to your Leader or 1 of your Characters" (P-069,
 * P-075; the text of EB01-007) may give none. With n 1 and an exact target the engine asks the
 * target as a min-0 pick, so `done` gives nothing (DECISIONS, OP14-R4). Neither card's author or
 * independent tests checked the decline.
 */
import { describe, expect, it } from 'vitest';
import { don, game, none, PLAIN_BLUE, play, V } from '../helpers.ts';

describe('review P2: "give up to 1 rested DON!!" can be declined', () => {
  it('P-075 [On Play]: done gives no DON!!', () => {
    const g = game(
      {
        leader: PLAIN_BLUE,
        hand: ['P-075'],
        characters: [V.c1],
        costArea: { active: 7, rested: 2 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'P-075');
    none(g);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(0);
    expect(g.card(g.find('p1', 'characters', 'P-075')).don).toBe(0);
    // The 7 active paid Luffy's cost; the 2 rested stay in the cost area.
    expect(don(g, 'p1')).toMatchObject({ rested: 9 });
  });

  it('P-069 [Activate: Main]: done gives no DON!! and the [Once Per Turn] is spent', () => {
    const g = game(
      { leader: PLAIN_BLUE, characters: ['P-069', V.c1], costArea: { active: 3, rested: 2 } },
      { leader: PLAIN_BLUE },
    );
    const koala = g.find('p1', 'characters', 'P-069');
    g.act({ type: 'activate', card: koala, ability: 'give-don' });
    none(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
    expect(g.legal().some((a) => a.type === 'activate' && a.card === koala)).toBe(false);
  });
});
