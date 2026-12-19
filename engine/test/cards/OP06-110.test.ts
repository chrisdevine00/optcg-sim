/** OP06-110 Nekomamushi. */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_BLUE, PLAIN_PURPLE, PURPLE, V } from './helpers.ts';
import { damageGame } from './helpers-hancock-rosi.ts';
import { canHit } from './helpers-w4sb.ts';

const ID = 'OP06-110';
const mk = (don: number) =>
  game(
    { leader: PLAIN_BLUE, characters: [{ card: ID, don }], costArea: { active: 0, rested: 0 } },
    { leader: PLAIN_PURPLE, characters: [V.c1, { card: V.c2, rested: true }] },
  );
type G = ReturnType<typeof mk>;
const me = (g: G) => g.find('p1', 'characters', ID);

describe('OP06-110 Nekomamushi', () => {
  it('[DON!! x2]: may attack an active Character of the opponent', () => {
    const g = mk(2);
    expect(canHit(g, me(g), g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('with 1 DON!! given it may not; rested Characters and the Leader stay legal', () => {
    const g = mk(1);
    expect(canHit(g, me(g), g.find('p2', 'characters', V.c1))).toBe(false);
    expect(canHit(g, me(g), g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canHit(g, me(g), g.leader('p2'))).toBe(true);
  });

  it('only this Character: the Leader cannot attack an active Character', () => {
    const g = mk(2);
    expect(canHit(g, g.leader('p1'), g.find('p2', 'characters', V.c1))).toBe(false);
  });

  it('[Trigger]: plays this card when the opponent has 3 or less Life; not with 4', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE }, { life: [PURPLE, PURPLE, PURPLE] });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    const h = damageGame(ID, { leader: PLAIN_BLUE }, { life: [PURPLE, PURPLE, PURPLE, PURPLE] });
    h.act({ type: 'trigger', activate: true });
    expect(h.zone('p1', 'characters')).toEqual([]);
  });
});
