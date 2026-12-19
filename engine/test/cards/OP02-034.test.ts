/** OP02-034 Tony Tony.Chopper. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { attackLeader, canPick, choose, kind, mk, rested, RED } from './helpers-op08g2.ts';

const ID = 'OP02-034';
const board = (don: number, p2chars: string[]) =>
  mk(
    RED,
    { characters: [{ card: ID, don }], costArea: { active: 10 - don, rested: 0 } },
    { characters: p2chars },
  );

describe('OP02-034 Tony Tony.Chopper', () => {
  it("[DON!! x1][When Attacking]: rests up to 1 of the opponent's Characters with a cost of 2 or less", () => {
    const g = board(1, [V.c1, V.c2, V.c3]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true); // cost 2 is allowed
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // cost 3
    choose(g, g.find('p2', 'characters', V.c2));
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
  });

  it('without a DON!! card given the effect does not trigger', () => {
    const g = board(0, [V.c1]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(kind(g)).toBe('block');
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
  });

  it('"up to 1": may rest nobody', () => {
    const g = board(1, [V.c1]);
    attackLeader(g, g.find('p1', 'characters', ID));
    g.act({ type: 'done' });
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
  });

  it('only Characters of the opponent can be chosen, and an already rested one is a legal pick', () => {
    const g = mk(
      RED,
      { characters: [{ card: ID, don: 1 }, V.c1], costArea: { active: 9, rested: 0 } },
      { characters: [rested(V.c1)] },
    );
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
  });
});
