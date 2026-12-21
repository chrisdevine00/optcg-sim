/** P-105 Sabo. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  don,
  expectDecision,
  game,
  hand,
  option,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'P-105';
const RA_LEADER = 'OP07-001'; // {Revolutionary Army}
const mk = (leader = PLAIN_PURPLE, extra: object = {}) =>
  game(
    {
      leader,
      hand: [ID],
      costArea: { active: 8, rested: 0 },
      life: [V.c1, V.c2, V.c3],
      ...extra,
    },
    { leader: PLAIN_BLUE },
  );

describe('P-105 Sabo', () => {
  it('with a {Revolutionary Army} Leader it gains [Blocker] and +4 cost', () => {
    const g = mk(RA_LEADER, { characters: [ID], hand: [] });
    const c = g.card(g.find('p1', 'characters', ID));
    expect(c.keywords).toContain('Blocker');
    expect(c.cost).toBe(8);
  });

  it('with any other Leader it has neither', () => {
    const g = mk(PLAIN_PURPLE, { characters: [ID], hand: [] });
    const c = g.card(g.find('p1', 'characters', ID));
    expect(c.keywords).not.toContain('Blocker');
    expect(c.cost).toBe(4);
  });

  it('[On Play] you may add 1 card from the top or bottom of your Life to your hand: give up to 1 rested DON!! to your Leader or a Character', () => {
    const g = mk(PLAIN_PURPLE, { characters: [V.c3] });
    play(g, ID);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    option(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([V.c1, V.c2]);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.card(g.find('p1', 'characters', V.c3)).don).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ given: 1 });
  });

  it('may take the top Life card instead', () => {
    const g = mk();
    play(g, ID);
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.life('p1')).toBe(2);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
  });

  it('"you may": declined, no Life card is taken and nothing is given', () => {
    const g = mk();
    play(g, ID);
    decline(g);
    expect(g.life('p1')).toBe(3);
    expect(don(g, 'p1')).toMatchObject({ given: 0 });
    expectDecision(g, 'main', 'p1');
  });

  it('with no Life cards the cost cannot be paid', () => {
    const g = mk(PLAIN_PURPLE, { life: [] });
    play(g, ID);
    // A cost that cannot be paid: the ability is not offered, nothing is given.
    expectDecision(g, 'main', 'p1');
    expect(don(g, 'p1')).toMatchObject({ given: 0 });
    expect(hand(g, 'p1')).toEqual([]);
  });
});
