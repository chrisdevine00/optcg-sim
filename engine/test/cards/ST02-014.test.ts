/** ST02-014 X.Drake. */
import { describe, expect, it } from 'vitest';
import {
  mk,
  NAVY_VANILLA,
  NOVA_LEADER,
  rested,
  SUPERNOVA_VANILLA,
  V,
  withDon,
} from './helpers-st0109g2.ts';

const ID = 'ST02-014';
const start = (
  drake: object,
  leader = NOVA_LEADER,
  extra: string[] = [NAVY_VANILLA, SUPERNOVA_VANILLA, V.c2],
) => mk({ leader, characters: [drake as never, ...extra], costArea: { active: 5, rested: 0 } });
const rd = { card: ID, rested: true, don: 1 };

describe('ST02-014 X.Drake', () => {
  it('rested with 1 DON!! on your turn: {Supernovas} and {Navy} Leaders and Characters gain +1000', () => {
    const g = start(rd);
    const c = (card: string) => g.find('p1', 'characters', card);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.power(c(NAVY_VANILLA))).toBe(7000);
    expect(g.power(c(SUPERNOVA_VANILLA))).toBe(2000);
    expect(g.power(c(V.c2))).toBe(4000); // another type: no bonus
    expect(g.power(c(ID))).toBe(7000); // 5000 + 1000 for the DON!! + 1000: he is both types (once)
  });

  it('Q33: a Character with both types gains +1000 once, not +2000', () => {
    const g = start(rd, NOVA_LEADER, []);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(7000);
  });

  it('must not apply while X.Drake is active', () => {
    const g = start({ ...withDon(ID, 1) });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', NAVY_VANILLA))).toBe(6000);
  });

  it('must not apply without a DON!! given to him', () => {
    const g = start(rested(ID));
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("must not apply on the opponent's turn", () => {
    const g = start(rd);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', NAVY_VANILLA))).toBe(6000);
  });
});
