/** OP02-014 Whitey Bay. */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_BLUE, V } from './helpers.ts';
import { canHit } from './helpers-w4sb.ts';

const ID = 'OP02-014';
const mk = (don: number) =>
  game(
    { leader: PLAIN_BLUE, characters: [{ card: ID, don }], costArea: { active: 0, rested: 0 } },
    { leader: 'ST04-001', characters: [V.c1, { card: V.c2, rested: true }] },
  );
const me = (g: ReturnType<typeof mk>) => g.find('p1', 'characters', ID);

describe('OP02-014 Whitey Bay', () => {
  it('QA-OP02 Q11: [DON!! x1] may attack an active Character of the opponent', () => {
    const g = mk(1);
    expect(canHit(g, me(g), g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('may still attack rested Characters and the Leader', () => {
    const g = mk(1);
    expect(canHit(g, me(g), g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canHit(g, me(g), g.leader('p2'))).toBe(true);
  });

  it('must not attack an active Character without a DON!! card given', () => {
    const g = mk(0);
    expect(canHit(g, me(g), g.find('p2', 'characters', V.c1))).toBe(false);
    expect(canHit(g, me(g), g.find('p2', 'characters', V.c2))).toBe(true);
  });

  it('only this Character: the Leader cannot attack an active Character', () => {
    const g = mk(1);
    expect(canHit(g, g.leader('p1'), g.find('p2', 'characters', V.c1))).toBe(false);
  });

  it('more DON!! given still works', () => {
    const g = mk(2);
    expect(canHit(g, me(g), g.find('p2', 'characters', V.c1))).toBe(true);
  });
});
