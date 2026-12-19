/** OP01-008 Cavendish. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, play, V } from './helpers.ts';
import { mk } from './helpers-a09g1.ts';

const ID = 'OP01-008';
const canAttack = (g: ReturnType<typeof mk>) =>
  g.isLegal({
    type: 'attack',
    attacker: g.find('p1', 'characters', ID),
    target: g.leader('p2'),
    player: 'p1',
  });
const start = (life: string[] = [V.c1, V.c1, V.c1]) => {
  const g = mk({ hand: [ID], life });
  play(g, ID);
  return g;
};

describe('OP01-008 Cavendish', () => {
  it('[On Play] you may add 1 Life card to your hand: this Character gains [Rush] this turn', () => {
    const g = start();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(canAttack(g)).toBe(true);
  });

  it('declining the cost: no card is added and there is no Rush (the Character is still played)', () => {
    const g = start();
    decline(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(canAttack(g)).toBe(false);
  });

  it('adding a Life card to your hand by an effect cost is not damage: no [Trigger] is offered', () => {
    const g = start(['OP01-009', V.c1]);
    accept(g);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual(['OP01-009']);
  });

  it('with no Life card the cost cannot be paid, no prompt and no Rush', () => {
    const g = start([]);
    expect(dec(g)?.kind).toBe('main');
    expect(canAttack(g)).toBe(false);
  });

  it('Rush lasts only this turn', () => {
    const g = start();
    accept(g);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(canAttack(g)).toBe(true); // an ordinary attack from the next turn on
  });
});
