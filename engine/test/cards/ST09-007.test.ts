/** ST09-007 Shinobu. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  dn,
  endCounter,
  expectDecision,
  game,
  hand,
  option,
  V,
} from './helpers-st0109g6.ts';

const ID = 'ST09-007';
/** p2's V.c3 (5000) attacks p1's Leader; p1 blocks with Shinobu (2000). */
const start = (life: string[] = [V.c1, V.c2, V.c3]) => {
  const g = game(
    { leader: 'ST04-001', characters: [ID], life, costArea: dn(3) },
    { leader: 'ST03-001', characters: [V.c3] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
  g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
  return g;
};
const shinobu = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('ST09-007 Shinobu', () => {
  it('has [Blocker]', () => {
    const g = game({ leader: 'ST04-001', characters: [ID] }, { leader: 'ST03-001' });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Block] add a Life card to your hand: +4000 power during this battle (it survives a 5000 attacker)', () => {
    const g = start();
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.life('p1')).toBe(2);
    expect(g.power(shinobu(g))).toBe(6000);
    expectDecision(g, 'counter', 'p1');
    endCounter(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(g.power(shinobu(g))).toBe(2000);
  });

  it('the Life card may come from the bottom', () => {
    const g = start();
    accept(g);
    option(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it("declining the cost gives no power: Shinobu is K.O.'d by the 5000 attacker", () => {
    const g = start();
    decline(g);
    expect(g.power(shinobu(g))).toBe(2000);
    endCounter(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.life('p1')).toBe(3);
  });

  it('with no Life the cost cannot be paid', () => {
    const g = start([]);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expectDecision(g, 'counter', 'p1');
  });

  it('adding a Life card to the hand is not damage: no [Trigger] decision', () => {
    const g = start([V.c1, V.c2]); // V.c1 has a [Trigger] when it is damage
    accept(g);
    option(g, 'top');
    expectDecision(g, 'counter', 'p1');
  });
});
