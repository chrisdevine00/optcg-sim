/**
 * OP04-043 Ulti (Blue Character, cost 3, 4000, Counter +1000, <Strike>, {Animal Kingdom Pirates}).
 * "[DON!! x1] [When Attacking] Return up to 1 Character with a cost of 2 or less to the owner's
 * hand or the bottom of their deck."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  choose,
  chooseNone,
  decision,
  kind,
  offeredIds,
  optionChoicesOf,
  pickOptionLabel,
  pos,
  S,
} from './helpers-op04-ind-g2.ts';

const U = 'OP04-043';

/** p1's Ulti (with `don1` DON!! attached) attacks p2's Leader. */
function ultiAttacks(p1Extra: object = {}, p2Chars: string[] = [S.c2, S.c3], don1 = 1) {
  const g = pos(
    {
      characters: [{ card: U, don: don1 }, ...((p1Extra as { chars?: string[] }).chars ?? [])],
      costArea: { active: 10 - don1, rested: 0 },
    },
    { characters: p2Chars },
  );
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
  return g;
}

describe('OP04-043 Ulti', () => {
  it('with 1 DON!!: returns an opposing cost-2 Character to its owner’s hand', () => {
    const g = ultiAttacks();
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', S.c2)]);
    pickOptionLabel(g, 'hand');
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([S.c3]);
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([S.c2]);
  });

  it('or to the bottom of the owner’s deck', () => {
    const g = ultiAttacks();
    const deckBefore = g.zone('p2', 'deck').length;
    choose(g, [at(g, 'p2', 'characters', S.c2)]);
    pickOptionLabel(g, 'bottom');
    expect(g.zone('p2', 'hand')).toHaveLength(0);
    const d = g.zone('p2', 'deck');
    expect(d).toHaveLength(deckBefore + 1);
    expect(d[d.length - 1]!.card).toBe(S.c2);
  });

  it('Q&A: the player who activated the effect (p1) chooses hand or bottom', () => {
    const g = ultiAttacks();
    choose(g, [at(g, 'p2', 'characters', S.c2)]);
    expect(decision(g)?.player).toBe('p1');
    expect(optionChoicesOf(g)).toHaveLength(2);
  });

  it('offers cost 2 or less only: cost 1 and 2 yes, cost 3 no', () => {
    const g = ultiAttacks({}, [S.c1, S.c2, S.c3]);
    expect(offeredIds(g)).toEqual([S.c1, S.c2].sort());
  });

  it('Q&A: can return your own Character', () => {
    const g = ultiAttacks({ chars: [S.c2] }, []);
    expect(offeredIds(g)).toEqual([S.c2]);
    choose(g, [at(g, 'p1', 'characters', S.c2)]);
    pickOptionLabel(g, 'hand');
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([S.c2]);
  });

  it('"up to 1": may return nothing', () => {
    const g = ultiAttacks();
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(decision(g)?.kind).toBe('block');
  });

  it('returns only 1 of two eligible Characters', () => {
    const g = ultiAttacks({}, [S.c1, S.c2]);
    choose(g, [at(g, 'p2', 'characters', S.c1)]);
    pickOptionLabel(g, 'hand');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[DON!! x1]: without a DON!! attached nothing happens', () => {
    const g = ultiAttacks({}, [S.c2], 0);
    expect(decision(g)?.kind).toBe('block');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('2 DON!! attached also works (x1 is a minimum)', () => {
    const g = ultiAttacks({}, [S.c2], 2);
    expect(kind(g)).toBe('choose');
  });
});
