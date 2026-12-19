/** P-073 Sabo. */
import { describe, expect, it } from 'vitest';
import { expectDecision, game, hand, option, PLAIN_BLUE, V } from './helpers.ts';

const ID = 'P-073';
const A = 'activate';
const start = (life: string[] = [V.c1, V.c2, V.c3]) =>
  game({ leader: PLAIN_BLUE, characters: [ID], life }, { leader: PLAIN_BLUE });
const me = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);
const act = (g: ReturnType<typeof start>) => g.act({ type: 'activate', card: me(g), ability: A });
const can = (g: ReturnType<typeof start>) =>
  g.legal().some((a) => a.type === 'activate' && a.card === me(g) && a.ability === A);

describe('P-073 Sabo', () => {
  it('[Activate: Main] [Once Per Turn] add the top Life card to your hand: +1000 power this turn', () => {
    const g = start();
    act(g);
    expectDecision(g, 'choose', 'p1');
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.life('p1')).toBe(2);
    expect(g.power(me(g))).toBe(6000);
  });

  it('or the bottom Life card', () => {
    const g = start();
    act(g);
    option(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(g.power(me(g))).toBe(6000);
  });

  it('[Once Per Turn]: not offered a second time', () => {
    const g = start();
    act(g);
    option(g, 'top');
    expect(can(g)).toBe(false);
  });

  it('the +1000 lasts this turn only', () => {
    const g = start();
    act(g);
    option(g, 'top');
    g.act({ type: 'endTurn' });
    expect(g.power(me(g))).toBe(5000);
  });

  it('the cost cannot be paid with no Life cards: not offered, no bonus', () => {
    const g = start([]);
    expect(can(g)).toBe(false);
    expect(g.power(me(g))).toBe(5000);
  });

  it('with one Life card there is no top-or-bottom choice', () => {
    const g = start([V.c1]);
    act(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.life('p1')).toBe(0);
    expect(g.power(me(g))).toBe(6000);
  });
});
