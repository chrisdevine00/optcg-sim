/** OP01-035 Okiku. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick } from './helpers.ts';
import { attackLeader, canPick, mk, V } from './helpers-op01g2.ts';

const ID = 'OP01-035';
const start = (don = 1) =>
  mk({ characters: [{ card: ID, don }] }, { characters: [V.c5, V.c6, V.c1] });
const atk = (g: ReturnType<typeof start>) => attackLeader(g, g.find('p1', 'characters', ID));
const isRested = (g: ReturnType<typeof start>, c: string) =>
  g.card(g.find('p2', 'characters', c)).rested;

describe('OP01-035 Okiku', () => {
  it('[DON!! x1][When Attacking][Once Per Turn]: rests up to 1 opposing Character with a cost of 5 or less', () => {
    const g = start();
    atk(g);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true); // cost 5: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false); // cost 6
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(isRested(g, V.c5)).toBe(true);
    expect(isRested(g, V.c6)).toBe(false);
  });

  it('QA-OP01 Q23: the Character it rests cannot become the attack target (already declared)', () => {
    const g = start();
    atk(g);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    // The attack is still on the Leader: the block step is for the Leader's attack.
    expect(dec(g)?.kind).toBe('block');
    expect(g.legal().some((a) => a.type === 'attack')).toBe(false);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    atk(g);
    none(g);
    expect(isRested(g, V.c5)).toBe(false);
  });

  it('without a DON!! card given nothing happens', () => {
    const g = start(0);
    atk(g);
    expect(dec(g)?.kind).toBe('block');
    expect(isRested(g, V.c5)).toBe(false);
  });
});
