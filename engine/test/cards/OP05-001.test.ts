/** OP05-001 Sabo (Leader; [DON!! x1][Opponent's Turn][Once Per Turn] K.O. replacement). */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import { accept, dec, decline, expectDecision, game, PLAIN_BLUE, V } from './helpers.ts';
import { plantOpponentEffect } from './helpers-rgl-penel.ts';

const ID = 'OP05-001';
const koBig = { ko: { from: 'characters', owner: 'opponent', filter: { power: { gte: 5000 } } } };
const koOne = (power: number) => ({
  ko: { from: 'characters', owner: 'opponent', filter: { power: { eq: power } } },
});
const mk = (don = 1, turn: 'opp' | 'mine' = 'opp') =>
  game(
    { leader: { card: ID, don }, characters: [V.c3, V.c4, V.c2] },
    { leader: PLAIN_BLUE },
    turn === 'opp' ? { turn: 4, activePlayer: 'p2' } : {},
  );
type G = ReturnType<typeof mk>;
const chars = (g: G) => g.zone('p1', 'characters').map((c) => c.card);
const pw = (g: G, id: string) => g.power(g.find('p1', 'characters', id));

describe('OP05-001 Sabo', () => {
  it('QA-OP05 Q47: one K.O. of two 5000+ Characters is answered once; both stay with -1000', () => {
    const g = mk();
    plantOpponentEffect(g, koBig);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(chars(g)).toEqual([V.c3, V.c4, V.c2]);
    expect(pw(g, V.c3)).toBe(4000);
    expect(pw(g, V.c4)).toBe(5000);
    expect(pw(g, V.c2)).toBe(4000);
  });

  it("QA-OP05 Q47: declined, both are K.O.'d", () => {
    const g = mk();
    plantOpponentEffect(g, koBig);
    decline(g);
    expect(chars(g)).toEqual([V.c2]);
  });

  it('QA-OP05 Q1: a 4000-base Character raised to 5000 (say by a Counter) is covered', () => {
    const g = mk();
    const c2 = g.find('p1', 'characters', V.c2);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'power',
        target: c2,
        amount: 1000,
        duration: { kind: 'thisTurn', turn: 4 },
        controller: 'p1',
      },
    }).state;
    plantOpponentEffect(g, {
      ko: { from: 'characters', owner: 'opponent', filter: { cost: { eq: 2 } } },
    });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(chars(g)).toEqual([V.c3, V.c4, V.c2]);
    expect(pw(g, V.c2)).toBe(4000);
  });

  it('QA-OP05 Q2: declined once, it may still be used later that turn', () => {
    const g = mk();
    plantOpponentEffect(g, koOne(5000));
    decline(g);
    expect(chars(g)).toEqual([V.c4, V.c2]);
    plantOpponentEffect(g, koOne(6000));
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(chars(g)).toEqual([V.c4, V.c2]);
    expect(pw(g, V.c4)).toBe(5000);
  });

  it('a Character under 5000 power is not covered', () => {
    const g = mk();
    plantOpponentEffect(g, koOne(4000));
    expect(dec(g)?.kind).not.toBe('optional');
    expect(chars(g)).toEqual([V.c3, V.c4]);
  });

  it('[DON!! x1]: with no DON!! given it does nothing', () => {
    const g = mk(0);
    plantOpponentEffect(g, koOne(5000));
    expect(chars(g)).toEqual([V.c4, V.c2]);
  });

  it('[Once Per Turn]: a second K.O. that turn is not replaced; the -1000 lasts the turn', () => {
    const g = mk();
    plantOpponentEffect(g, koOne(5000));
    accept(g);
    expect(pw(g, V.c3)).toBe(4000);
    plantOpponentEffect(g, koOne(6000));
    expect(dec(g)?.kind).not.toBe('optional');
    expect(chars(g)).toEqual([V.c3, V.c2]);
  });

  it("[Opponent's Turn]: on your own turn a K.O. is not replaced", () => {
    const g = mk(1, 'mine');
    // p1's own planted effect K.O.s its own Character.
    plantOwn(g);
    expect(chars(g)).toEqual([V.c4, V.c2]);
  });
});

function plantOwn(g: G): void {
  g.state = withAbilities(g.state, V.c2, [
    {
      id: 'planted',
      kind: 'activate',
      when: 'activateMain',
      effect: [
        { do: { ko: { from: 'characters', owner: 'you', filter: { power: { eq: 5000 } } } } },
      ],
    } as unknown as Ability,
  ]);
  g.act({ type: 'activate', card: g.find('p1', 'characters', V.c2), ability: 'planted' });
}
