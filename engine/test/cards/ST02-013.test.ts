/** ST02-013 Eustass"Captain"Kid. */
import { describe, expect, it } from 'vitest';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

const ID = 'ST02-013';
const kid = (don: number, rested: boolean, others: { card: string; rested?: boolean }[] = []) =>
  game(
    {
      leader: PLAIN_PURPLE,
      characters: [{ card: ID, don, rested }, ...others],
      costArea: { active: 9, rested: 0 },
    },
    { leader: PLAIN_BLUE },
  );
const isRested = (g: ReturnType<typeof kid>) => g.card(g.find('p1', 'characters', ID)).rested;

describe('ST02-013 Eustass"Captain"Kid', () => {
  it('has [Blocker]', () => {
    const g = kid(0, false);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[DON!! x1] [End of Your Turn]: a rested Kid with 1 DON!! given is set active (Q31: mandatory)', () => {
    const g = kid(1, true);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(isRested(g)).toBe(false);
  });

  it('must not fire with no DON!! given: a rested Kid stays rested', () => {
    const g = kid(0, true);
    g.act({ type: 'endTurn' });
    expect(isRested(g)).toBe(true);
  });

  it('only sets this Character: another rested Character stays rested', () => {
    const g = kid(1, true, [{ card: V.c1, rested: true }]);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p1', 'characters', V.c1)).rested).toBe(true);
    expect(isRested(g)).toBe(false);
  });

  it('Q32: an active Kid with DON!! given: nothing is asked or changes', () => {
    const g = kid(1, false);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(isRested(g)).toBe(false);
  });
});
