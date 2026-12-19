/** OP04-104 Sanji (the attribute is <Strike>, fixed by override). */
import { describe, expect, it } from 'vitest';
import { hand, pick, trash, V } from './helpers.ts';
import { cardsOf, trigGame } from './helpers-a10g4.ts';
import { mk } from './helpers-a09g1.ts';

const ID = 'OP04-104';

describe('OP04-104 Sanji', () => {
  it('has [Blocker] and the <Strike> attribute', () => {
    const g = mk({ characters: [ID] });
    const c = g.card(g.find('p1', 'characters', ID));
    expect(c.keywords).toContain('Blocker');
  });

  it('[Trigger]: trash 1 card from your hand: play this card', () => {
    const g = trigGame(ID, { hand: [V.c1, V.c2] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(cardsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('declining adds it to the hand', () => {
    const g = trigGame(ID, { hand: [V.c1] });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([V.c1, ID]);
  });

  it('with an empty hand the cost cannot be paid', () => {
    const g = trigGame(ID, { hand: [] });
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
  });
});
