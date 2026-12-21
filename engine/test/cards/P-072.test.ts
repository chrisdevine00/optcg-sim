/** P-072 Ryuma. */
import { describe, expect, it } from 'vitest';
import { expectDecision, game, none, pick, PLAIN_BLUE, PLAIN_PURPLE, play, V } from './helpers.ts';
import { cards } from '../fixtures/index.ts';
import { canPick, koBy } from './helpers-w3s.ts';

const ID = 'P-072';
const mk = (p1: Parameters<typeof game>[0] extends infer T ? Partial<T> : never = {}) =>
  game(
    { leader: PLAIN_PURPLE, hand: [ID], costArea: { active: 4, rested: 0 }, ...p1 },
    { leader: PLAIN_BLUE, characters: [V.c4, V.c5, { card: V.c3, rested: true }] },
  );

describe('P-072 Ryuma', () => {
  it("[On Play] rests up to 1 of your opponent's Characters with a cost of 4 or less", () => {
    const g = mk();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(false);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": may rest none', () => {
    const g = mk();
    play(g, ID);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
  });

  it('[On K.O.] does the same', () => {
    const g = mk({ hand: [], characters: [ID] });
    koBy(g, 'p1', ID, 'p2');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
  });

  it("only the opponent's Characters are candidates, never your own", () => {
    const g = mk({ characters: [V.c1] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true); // already rested: still a legal pick
  });

  it('the type is {MONSTERS} (override fix)', () => {
    expect(cards()(ID)!.types).toEqual(['MONSTERS']);
  });
});
