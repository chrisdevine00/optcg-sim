/** P-063 Jinbe. */
import { describe, expect, it } from 'vitest';
import { expectDecision, game, none, pick, play, PLAIN_BLUE, V } from './helpers.ts';
import { canPick, offered } from './helpers-st37.ts';

const ID = 'P-063';
const start = () =>
  game(
    { leader: PLAIN_BLUE, hand: [ID], characters: [V.c1], costArea: { active: 10, rested: 0 } },
    { leader: PLAIN_BLUE, characters: [V.c1, V.c2] },
  );

describe('P-063 Jinbe', () => {
  it("[On Play] rests up to 1 of your opponent's Characters with a cost of 1 or less", () => {
    const g = start();
    play(g, ID);
    expect(offered(g)).toEqual([V.c1]);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(true);
  });

  it('a Character with cost 2 cannot be chosen', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
  });

  it('"up to 1": may rest nobody', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
  });

  it("only the opponent's Characters: your own cost-1 Character is not a target", () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
  });

  it('with no legal target the effect ends at once', () => {
    const g = game(
      { leader: PLAIN_BLUE, hand: [ID], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c2] },
    );
    play(g, ID);
    expectDecision(g, 'main', 'p1');
  });
});
