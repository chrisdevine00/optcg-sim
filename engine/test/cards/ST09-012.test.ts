/** ST09-012 Yamato. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  attack,
  decline,
  dn,
  expectDecision,
  finishBattle,
  hand,
  mk,
  option,
  V,
} from './helpers-st0109g6.ts';

const ID = 'ST09-012';
const start = (life: string[] = [V.c1, V.c2, V.c3]) =>
  mk({ characters: [ID], life, costArea: dn(4) });
const me = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('ST09-012 Yamato', () => {
  it('[When Attacking] add a Life card to your hand: +2000 power until the start of your next turn', () => {
    const g = start();
    attack(g, me(g));
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.life('p1')).toBe(2);
    expect(g.power(me(g))).toBe(5000);
    finishBattle(g);
    expect(g.power(me(g))).toBe(5000); // still there after the battle
  });

  it("the bonus lasts through the opponent's turn and ends at the start of your next turn", () => {
    const g = start();
    attack(g, me(g));
    accept(g);
    option(g, 'bottom');
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.power(me(g))).toBe(5000); // the opponent's turn
    g.act({ type: 'endTurn' });
    expect(g.power(me(g))).toBe(3000); // the start of p1's next turn
  });

  it('declining the cost gives no power and keeps the Life card', () => {
    const g = start();
    attack(g, me(g));
    decline(g);
    expect(g.power(me(g))).toBe(3000);
    expect(g.life('p1')).toBe(3);
    expectDecision(g, 'block', 'p2');
  });

  it('with no Life the cost cannot be paid', () => {
    const g = start([]);
    attack(g, me(g));
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(g.power(me(g))).toBe(3000);
  });

  it('the Life card goes to the hand and is not damage: no [Trigger] decision', () => {
    const g = start([V.c1, V.c2]);
    attack(g, me(g));
    accept(g);
    option(g, 'top');
    expectDecision(g, 'block', 'p2');
  });
});
