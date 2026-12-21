/**
 * Review m6b-P-rest R1 (P-086 shape), the E-D6 lookahead for a DON!! return paid before another
 * cost of the same ability: a given DON!! can be what makes a Character qualify for the later
 * cost, so only the ways of returning that keep the later costs payable are offered, and the
 * ability is not payable when none does. Planted on a vanilla Leader; the first two tests fail
 * with the lookahead reverted (an Anomaly after a legal activation).
 */
import { describe, expect, it } from 'vitest';
import type { Cost } from '@optcg/cards';
import { internals, withAbilities } from '../../../src/testing.ts';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE } from '../helpers.ts';
import { main } from '../m6b-w1/probe.ts';

const C2 = 'EB02-017'; // 2000 power: 3000 with 1 given DON!!
const C5 = 'OP01-107'; // a vanilla with 5000 power or more
const cost = (n: number): Cost[] =>
  [
    { donMinus: n },
    {
      move: {
        from: 'characters',
        owner: 'you',
        filter: { power: { gte: 3000 } },
        pick: { exactly: 1 },
      },
      to: { zone: 'deck', position: 'bottom' },
    },
  ] as Cost[];

function mk(
  n: number,
  characters: Parameters<typeof game>[0]['characters'],
  area: { active: number; rested: number },
) {
  const g = game({ leader: PLAIN_PURPLE, characters, costArea: area }, { leader: PLAIN_BLUE });
  g.state = withAbilities(g.state, PLAIN_PURPLE, [main([{ do: { draw: 1 } }] as never, cost(n))]);
  return g;
}

const activate = (g: ReturnType<typeof mk>) =>
  ({ type: 'activate', card: g.leader('p1'), ability: 'a' }) as const;
const picks = (g: ReturnType<typeof mk>) =>
  g
    .legal()
    .filter((a) => a.type === 'pick')
    .map((a) => JSON.stringify((a as { choice: unknown }).choice));
const anomaly = (g: ReturnType<typeof mk>) => g.events.some((e) => e.type === 'Anomaly');

describe('R1: a DON!! return keeps the later costs of its ability payable (E-D6)', () => {
  it('not payable when every way to return the DON!! leaves the later cost without a candidate', () => {
    // DON!! -2 can only take both DON!! given to the 2000 Character: it drops to 2000.
    const g = mk(2, [{ card: C2, don: 2 }], { active: 0, rested: 0 });
    const c = g.find('p1', 'characters', C2);
    expect(g.power(c)).toBe(4000);
    expect(g.legal().some((a) => a.type === 'activate')).toBe(false);
    expect(anomaly(g)).toBe(false);
  });

  it('two DON!! given to two 2000 Characters: one may go, not both', () => {
    const g = mk(
      2,
      [
        { card: C2, don: 1 },
        { card: C2, don: 1 },
      ],
      { active: 1, rested: 0 },
    );
    const [a, b] = internals(g.state).players.p1.characters;
    g.act(activate(g));
    // Ways: active + a, active + b (a + b leaves no 3000 Character). Canonical order: the active
    // DON!! comes first, or not at all.
    expect(picks(g)).toEqual([JSON.stringify({ from: 'costActive' })]);
    g.act({ type: 'pick', choice: { from: 'costActive' } });
    expect(picks(g).sort()).toEqual(
      [
        JSON.stringify({ from: 'given', card: a }),
        JSON.stringify({ from: 'given', card: b }),
      ].sort(),
    );
    g.act({ type: 'pick', choice: { from: 'given', card: b! } });
    while (dec(g)?.kind === 'choose' || dec(g)?.kind === 'optional') {
      const next = g.legal().find((x) => x.type !== 'concede')!;
      g.act(next);
    }
    expect(anomaly(g)).toBe(false);
    // `a` kept its DON!! and paid the move; `b` stays with none.
    expect(internals(g.state).players.p1.characters).toEqual([b]);
    expect(internals(g.state).cards[b!]!.don).toBe(0);
  });

  it('nothing is narrowed when every way keeps the later cost payable', () => {
    const g = mk(
      2,
      [
        { card: C2, don: 1 },
        { card: C5, don: 0 },
      ],
      { active: 1, rested: 1 },
    );
    const c = g.find('p1', 'characters', C2);
    g.act(activate(g));
    expect(internals(g.state).decision?.fits).toBeUndefined();
    g.act({ type: 'pick', choice: { from: 'costActive' } });
    expect(picks(g)).toContain(JSON.stringify({ from: 'given', card: c }));
  });
});
