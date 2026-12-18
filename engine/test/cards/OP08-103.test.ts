/** OP08-103 Charlotte Custard. */
import { describe, expect, it } from 'vitest';
import { hand, none, pick } from './helpers.ts';
import { activate, canPick, mk, offeredAb, V } from './helpers-op08g4.ts';

const ID = 'OP08-103';
const AB = 'activate';
const start = (life = [V.c1, V.c2, V.c3]) =>
  mk({ characters: [ID, V.c3], life }, { characters: [V.c4] });

describe('OP08-103 Charlotte Custard', () => {
  it('[Activate: Main]: add the top Life card to your hand: up to 1 Character gains +1000 until the end of your opponent\'s next turn', () => {
    const g = start();
    const t = g.find('p1', 'characters', V.c3);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(hand(g, 'p1')).toEqual([V.c1]); // no [Trigger]
    expect(g.life('p1')).toBe(2);
    pick(g, [t]);
    expect(g.power(t)).toBe(6000);
    g.act({ type: 'endTurn' });
    expect(g.power(t)).toBe(6000);
    g.act({ type: 'endTurn' });
    expect(g.power(t)).toBe(5000);
  });

  it('"up to 1": may choose nobody (the Life card is still added); [Once Per Turn]', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(g.life('p1')).toBe(2);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('Custard may pick herself; only your Characters are candidates', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(false);
  });

  it('with no Life the cost cannot be paid', () => {
    const g = start([]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
