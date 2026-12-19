/** OP05-087 Hakuba. */
import { describe, expect, it } from 'vitest';
import { withAbilities } from '../../src/testing.ts';
import { accept, attackLeader, ca, canPick, dec, decline, mk, pick, V } from './helpers-op05g3.ts';

const ID = 'OP05-087';
const start = (others: string[], given = 1) =>
  mk(
    { characters: [{ card: ID, don: given }, ...others], costArea: ca(5) },
    { characters: [V.c6, V.c4] },
  );
const hit = (g: ReturnType<typeof start>) => attackLeader(g, g.find('p1', 'characters', ID));
const cost = (g: ReturnType<typeof start>, c: string) => g.card(g.find('p2', 'characters', c)).cost;

describe('OP05-087 Hakuba', () => {
  it('[DON!! x1][When Attacking] K.O. 1 of your other Characters: -5 cost to up to 1 opponent Character this turn', () => {
    const g = start([V.c1]);
    hit(g);
    accept(g);
    // the only other Character is taken without a pick: Hakuba himself is never a candidate
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c1]);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(cost(g, V.c6)).toBe(1);
  });
  it('"you may": declining K.O.s nothing and gives no cost reduction', () => {
    const g = start([V.c1]);
    hit(g);
    decline(g);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
    expect(dec(g)?.kind).toBe('block');
  });
  it('with no other Character the cost cannot be paid', () => {
    const g = start([]);
    hit(g);
    if (dec(g)?.kind === 'optional')
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    expect(cost(g, V.c6)).toBe(6);
  });
  it('without a DON!! given it does not fire', () => {
    const g = start([V.c1], 0);
    hit(g);
    expect(dec(g)?.kind).toBe('block');
  });
  it("Q32: a Character that cannot be K.O.'d by effects is not K.O.'d and the reduction does not happen", () => {
    const g = start([V.c1]);
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'safe',
        kind: 'permanent',
        apply: [
          {
            restrict: {
              target: { from: 'self', owner: 'you' },
              what: { cannotBeKOd: { cause: 'effect' } },
            },
          },
        ],
      },
    ] as never);
    hit(g);
    accept(g);
    if (dec(g)?.kind === 'choose' && canPick(g, g.find('p1', 'characters', V.c1)))
      pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(V.c1);
    expect(cost(g, V.c6)).toBe(6);
  });
  it('Q33: a K.O. replaced (Leader rested instead) is no payment and the reduction does not happen', () => {
    const g = start([V.c1]);
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'rep',
        kind: 'replacement',
        replaces: { ko: { from: 'self', owner: 'you' } },
        optional: true,
        instead: [{ rest: { from: 'leader', owner: 'you', pick: { exactly: 1 } } }],
      },
    ] as never);
    hit(g);
    accept(g);
    accept(g); // use the replacement: the Leader is rested instead of the K.O.
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(V.c1);
    expect(cost(g, V.c6)).toBe(6);
  });
});
