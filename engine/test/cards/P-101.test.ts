/** P-101 Tony Tony.Chopper. */
import { describe, expect, it } from 'vitest';
import {
  don,
  expectDecision,
  game,
  none,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'P-101';
const mk = (extra: object = {}) =>
  game(
    { leader: PLAIN_PURPLE, hand: [ID], costArea: { active: 6, rested: 0 }, ...extra },
    { leader: PLAIN_BLUE },
  );

describe('P-101 Tony Tony.Chopper', () => {
  it('has [Blocker]', () => {
    const g = mk();
    play(g, ID);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Play] gives up to 1 rested DON!! card to your Leader', () => {
    const g = mk();
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 3, given: 1 });
    expect(g.power(g.leader('p1'))).toBe(6000);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": may give none', () => {
    const g = mk();
    play(g, ID);
    none(g);
    expect(don(g, 'p1')).toMatchObject({ rested: 4, given: 0 });
  });

  it('only your Leader is a candidate, not a Character', () => {
    const g = mk({ characters: [V.c3] });
    play(g, ID);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
  });

  it('adds to the DON!! the Leader already holds', () => {
    const g = mk({ leader: { card: PLAIN_PURPLE, don: 2 } });
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ given: 3 });
    expect(g.power(g.leader('p1'))).toBe(8000);
  });
});
