/** P-085 Jewelry Bonney. */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
  expectDecision,
  game,
  none,
  option,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  times,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'P-085';
const SUPERNOVAS = 'OP01-002'; // Trafalgar Law, {Supernovas}
const mk = (leader: string, myLife = 3, theirLife = 3) =>
  game(
    {
      leader,
      hand: [ID],
      costArea: { active: 5, rested: 0 },
      life: times(myLife, BLUE),
    },
    { leader: PLAIN_BLUE, characters: [V.c4, V.c5], life: times(theirLife, V.c1) },
  );

describe('P-085 Jewelry Bonney', () => {
  it("[On Play] with a {Supernovas} Leader and Life <= the opponent's: moves an opposing Character with cost 4 or less to the top or bottom of its owner's Life, face-up", () => {
    const g = mk(SUPERNOVAS);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    option(g, 'top');
    const life = g.zone('p2', 'life');
    expect(life).toHaveLength(4);
    expect(life[0]!.card).toBe(V.c4);
    expect(life[0]!.faceUp).toBe(true);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c5]);
    expectDecision(g, 'main', 'p1');
  });

  it('may be added to the bottom; fewer Life than the opponent qualifies', () => {
    const g = mk(SUPERNOVAS, 2, 3);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    option(g, 'bottom');
    const life = g.zone('p2', 'life');
    expect(life[life.length - 1]!.card).toBe(V.c4);
    expect(life[life.length - 1]!.faceUp).toBe(true);
  });

  it('with more Life than the opponent nothing happens', () => {
    const g = mk(SUPERNOVAS, 4, 3);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('with a Leader that is not {Supernovas} nothing happens', () => {
    const g = mk(PLAIN_PURPLE);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": may choose none', () => {
    const g = mk(SUPERNOVAS);
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });
});
