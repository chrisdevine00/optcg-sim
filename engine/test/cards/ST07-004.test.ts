/** ST07-004 Charlotte Snack. */
import { describe, expect, it } from 'vitest';
import { attack, finishBattle, mk, V } from './helpers-st0109g4.ts';
import { accept, decline, expectDecision, hand, option } from './helpers.ts';

const ID = 'ST07-004';
const start = (don = 1, life: string[] = [V.c1, V.c2, V.c3]) =>
  mk({ characters: [{ card: ID, don }], life, costArea: { active: 4, rested: 0 } });
const snack = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('ST07-004 Charlotte Snack', () => {
  it('[DON!! x1][When Attacking] add a Life card to your hand: gains [Banish] and +1000 power during this battle', () => {
    const g = start();
    attack(g, snack(g));
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.card(snack(g)).keywords).toContain('Banish');
    expect(g.power(snack(g))).toBe(6000 + 1000 + 1000); // 6000 base, +1000 for the DON!!, +1000
    expect(g.life('p1')).toBe(2);
    finishBattle(g);
  });

  it('the Life card may come from the bottom', () => {
    const g = start();
    attack(g, snack(g));
    accept(g);
    option(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([V.c3]);
    finishBattle(g);
  });

  it('declining the cost gives neither [Banish] nor the power', () => {
    const g = start();
    attack(g, snack(g));
    decline(g);
    expect(g.card(snack(g)).keywords).not.toContain('Banish');
    expect(g.power(snack(g))).toBe(7000);
    expect(g.life('p1')).toBe(3);
    expectDecision(g, 'block');
  });

  it('with no Life the cost cannot be paid', () => {
    const g = start(1, []);
    attack(g, snack(g));
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(g.card(snack(g)).keywords).not.toContain('Banish');
    finishBattle(g);
  });

  it('needs a DON!! given: without one the ability does not fire', () => {
    const g = start(0);
    attack(g, snack(g));
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    finishBattle(g);
  });

  it('the bonus ends with the battle', () => {
    const g = start();
    attack(g, snack(g));
    accept(g);
    option(g, 'top');
    finishBattle(g);
    expect(g.card(snack(g)).keywords).not.toContain('Banish');
    expect(g.power(snack(g))).toBe(7000);
  });
});
