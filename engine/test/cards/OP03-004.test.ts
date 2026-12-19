/** OP03-004 Curiel. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { canAttack, mk, PLAIN_BLUE, rested } from './helpers-op03g1.ts';

const ID = 'OP03-004';
const pos = (curiel: object, p2chars: unknown[] = [rested(V.c1)]) =>
  mk(
    { characters: [curiel as never], costArea: { active: 9, rested: 0 } },
    { leader: PLAIN_BLUE, characters: p2chars as never },
  );

describe('OP03-004 Curiel', () => {
  it('[DON!! x1]: gains [Rush]; on the turn it is played it can attack a Character but not a Leader', () => {
    const g = pos({ card: ID, don: 1, playedThisTurn: true });
    const me = g.find('p1', 'characters', ID);
    expect(g.card(me).keywords).toContain('Rush');
    expect(canAttack(g, me, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canAttack(g, me, g.leader('p2'))).toBe(false);
  });

  it('without a DON!! it has no [Rush] and cannot attack at all on its play turn', () => {
    const g = pos({ card: ID, playedThisTurn: true });
    const me = g.find('p1', 'characters', ID);
    expect(g.card(me).keywords).not.toContain('Rush');
    expect(canAttack(g, me, g.find('p2', 'characters', V.c1))).toBe(false);
  });

  it('on a later turn it may attack a Leader (the restriction is only for the play turn)', () => {
    const g = pos({ card: ID });
    const me = g.find('p1', 'characters', ID);
    expect(canAttack(g, me, g.leader('p2'))).toBe(true);
    expect(canAttack(g, me, g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('a DON!! given later the same turn gives [Rush] but still no Leader attack', () => {
    const g = pos({ card: ID, playedThisTurn: true });
    const me = g.find('p1', 'characters', ID);
    g.act({ type: 'giveDon', target: me });
    expect(canAttack(g, me, g.leader('p2'))).toBe(false);
    expect(canAttack(g, me, g.find('p2', 'characters', V.c1))).toBe(true);
  });
});
