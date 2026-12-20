/** ST02-008 Scratchmen Apoo. */
import { describe, expect, it } from 'vitest';
import { dec, don, expectDecision, game, PLAIN_BLUE, PLAIN_PURPLE } from './helpers.ts';

const ID = 'ST02-008';
const start = (donGiven: number, oppActive = 4, oppRested = 0) => {
  const g = game(
    {
      leader: PLAIN_PURPLE,
      characters: [{ card: ID, don: donGiven }],
      costArea: { active: 5, rested: 0 },
    },
    { leader: PLAIN_BLUE, costArea: { active: oppActive, rested: oppRested } },
  );
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  return g;
};

describe('ST02-008 Scratchmen Apoo', () => {
  it("[DON!! x1] [When Attacking]: rests up to 1 of your opponent's DON!!", () => {
    const g = start(1);
    expectDecision(g, 'choose', 'p1');
    g.act({ type: 'pick', choice: { from: 'costActive' } });
    expect(don(g, 'p2')).toMatchObject({ active: 3, rested: 1 });
  });

  it('"up to 1": may rest none', () => {
    const g = start(1);
    g.act({ type: 'done' });
    expect(don(g, 'p2')).toMatchObject({ active: 4, rested: 0 });
  });

  it('must not fire with no DON!! given', () => {
    const g = start(0);
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p2')).toMatchObject({ active: 4, rested: 0 });
  });

  it('Q22: only active DON!! can be chosen: with none active nothing is asked', () => {
    const g = start(1, 0, 3);
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p2')).toMatchObject({ active: 0, rested: 3 });
  });

  it("Q23: a DON!! given to the opponent's Character is not in the cost area: it cannot be chosen", () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [{ card: ID, don: 1 }],
        costArea: { active: 5, rested: 0 },
      },
      {
        leader: PLAIN_BLUE,
        costArea: { active: 0, rested: 0 },
        characters: [{ card: 'OP02-084', don: 2 }],
      },
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    expect(dec(g)?.kind).toBe('block');
    expect(g.card(g.find('p2', 'characters', 'OP02-084')).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', 'OP02-084')).don).toBe(2);
  });
});
