/** P-043 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, game, hand, none, PLAIN_BLUE, pick, play, V } from './helpers.ts';
import { canPick } from './helpers-w5c1.ts';

const ID = 'P-043';

describe("P-043 Monkey.D.Luffy: [On Play] return up to 1 Character with a cost of 3 or less to the owner's hand", () => {
  const start = () =>
    game(
      {
        leader: PLAIN_BLUE,
        hand: [ID],
        characters: [V.c2, V.c4],
        costArea: { active: 7, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c3, V.c5] },
    );

  it("returns an opponent's Character with cost 3 or less to the opponent's hand", () => {
    const g = start();
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // cost 5
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(hand(g, 'p2')).toEqual([V.c3]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c5]);
  });

  it('may also return one of your own Characters (to your hand); cost 4 is not eligible', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('Luffy himself (cost 7) is not eligible', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
  });

  it('"up to 1": may return nothing', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toHaveLength(0);
    expect(hand(g, 'p2')).toHaveLength(0);
  });

  it('with no eligible Character nothing is asked', () => {
    const g = game(
      { leader: PLAIN_BLUE, hand: [ID], costArea: { active: 7, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c5] },
    );
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
  });
});
