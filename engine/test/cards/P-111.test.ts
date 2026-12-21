/** P-111 Nico Robin. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  don,
  expectDecision,
  game,
  payDon,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  trash,
  V,
} from './helpers.ts';
import { koBy } from './helpers-w3s.ts';
import { plantRun } from './helpers-w5c1.ts';

const ID = 'P-111';
const JINBE = 'OP02-033'; // {Straw Hat Crew}, cost 2
const mk = (p1: object = {}) =>
  game(
    {
      leader: PLAIN_PURPLE,
      characters: [ID, JINBE, V.c2],
      costArea: { active: 3, rested: 0 },
      ...p1,
    },
    { leader: PLAIN_BLUE },
  );
const chars = (g: ReturnType<typeof mk>) => g.zone('p1', 'characters').map((c) => c.card);

describe('P-111 Nico Robin', () => {
  it("[Once Per Turn] instead of your {Straw Hat Crew} Character being removed by your opponent's effect, you may rest 1 of your DON!!", () => {
    const g = mk();
    koBy(g, 'p1', JINBE, 'p2');
    expectDecision(g, 'optional', 'p1');
    accept(g);
    payDon(g);
    expect(chars(g)).toContain(JINBE);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('"you may": declined, the Character is K.O.d and no DON!! is rested', () => {
    const g = mk();
    koBy(g, 'p1', JINBE, 'p2');
    decline(g);
    expect(chars(g)).not.toContain(JINBE);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });

  it('reading R8: Nico Robin herself is covered (she is {Straw Hat Crew})', () => {
    const g = mk();
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    payDon(g);
    expect(chars(g)).toContain(ID);
    expect(don(g, 'p1').rested).toBe(1);
  });

  it('[Once Per Turn]: a second removal the same turn is not replaced', () => {
    const g = mk({ characters: [ID, JINBE, JINBE] });
    koBy(g, 'p1', JINBE, 'p2', 0);
    accept(g);
    payDon(g);
    koBy(g, 'p1', JINBE, 'p2', 1);
    expect(expectDecision(g, 'main', 'p1')).toBeTruthy();
    expect(chars(g).filter((c) => c === JINBE)).toHaveLength(1);
  });

  it("does not replace your own effect's K.O., or a Character that is not {Straw Hat Crew}", () => {
    const g = mk();
    koBy(g, 'p1', JINBE, 'p1');
    expectDecision(g, 'main', 'p1');
    expect(chars(g)).not.toContain(JINBE);
    const h = mk();
    koBy(h, 'p1', V.c2, 'p2');
    expectDecision(h, 'main', 'p1');
    expect(chars(h)).not.toContain(V.c2);
    expect(don(h, 'p1').rested).toBe(0);
  });

  it("a return to hand by the opponent's effect is covered too (any removal by the opponent's effect)", () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID, JINBE], costArea: { active: 3, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c3] },
      { turn: 4, activePlayer: 'p2' },
    );
    plantRun(g, 'p2', V.c3, [
      {
        do: {
          move: {
            what: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } },
            to: { zone: 'hand' },
          },
        },
      },
    ]);
    pick(g, [g.find('p1', 'characters', JINBE)]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    payDon(g);
    expect(chars(g)).toContain(JINBE);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(don(g, 'p1').rested).toBe(1);
  });

  it('needs an active DON!! card to rest: with none the replacement is not offered', () => {
    const g = mk({ costArea: { active: 0, rested: 3 } });
    koBy(g, 'p1', JINBE, 'p2');
    expectDecision(g, 'main', 'p1');
    expect(chars(g)).not.toContain(JINBE);
  });
});
