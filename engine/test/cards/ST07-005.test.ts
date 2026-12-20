/** ST07-005 Charlotte Daifuku. */
import { describe, expect, it } from 'vitest';
import { attack, finishBattle, mk, V } from './helpers-st0109g4.ts';
import { accept, dec, decline, hand, option } from './helpers.ts';

const ID = 'ST07-005';
const TRIG = 'ST01-016'; // a card with a [Trigger], to show adding to the hand is not damage
const start = (don = 1, life: string[] = [V.c1, V.c2, V.c3]) =>
  mk({
    characters: [{ card: ID, don }],
    life,
    deck: [V.c4, V.c5],
    costArea: { active: 4, rested: 0 },
  });
const daifuku = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);
const lifeIds = (g: ReturnType<typeof start>) => g.zone('p1', 'life').map((c) => c.card);

describe('ST07-005 Charlotte Daifuku', () => {
  it('[DON!! x1][When Attacking] add a Life card to your hand: add the top deck card to the top of Life', () => {
    const g = start();
    attack(g, daifuku(g));
    accept(g);
    option(g, 'top');
    accept(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(lifeIds(g)).toEqual([V.c4, V.c2, V.c3]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([V.c5]);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(false);
    finishBattle(g);
  });

  it('the Life card may come from the bottom', () => {
    const g = start();
    attack(g, daifuku(g));
    accept(g);
    option(g, 'bottom');
    accept(g);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(lifeIds(g)).toEqual([V.c4, V.c1, V.c2]);
    finishBattle(g);
  });

  it('adding a Life card to the hand is not damage: its [Trigger] is not offered', () => {
    const g = start(1, [TRIG, V.c2]);
    attack(g, daifuku(g));
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([TRIG]);
    expect(dec(g)?.kind).not.toBe('trigger');
    finishBattle(g);
  });

  it('"up to 1": the deck card may be left (the Life card is still added to the hand)', () => {
    const g = start();
    attack(g, daifuku(g));
    accept(g);
    option(g, 'top');
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(lifeIds(g)).toEqual([V.c2, V.c3]);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
    finishBattle(g);
  });

  it('declined cost, no Life, or no DON!!: nothing moves', () => {
    const a = start();
    attack(a, daifuku(a));
    decline(a);
    expect(a.life('p1')).toBe(3);
    const b = start(1, []);
    attack(b, daifuku(b));
    expect(b.legal().some((x) => x.type === 'optional')).toBe(false);
    const c = start(0);
    attack(c, daifuku(c));
    expect(c.legal().some((x) => x.type === 'optional')).toBe(false);
  });
});
