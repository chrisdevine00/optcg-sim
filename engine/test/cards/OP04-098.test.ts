/** OP04-098 Toko. R24: the cost is payable with any Life; the Life count is read after it. */
import { describe, expect, it } from 'vitest';
import { accept, decline, hand, pick, play, trash, V } from './helpers.ts';
import { cardsOf, mk } from './helpers-a09g1.ts';

const ID = 'OP04-098';
const WANO = 'OP01-036';
const WANO2 = 'OP01-043';

const start = (life: string[], extra: object = {}) => {
  const g = mk({ hand: [ID, WANO, WANO2, V.c1], life, deck: [V.c5, V.c2], ...extra });
  play(g, ID);
  return g;
};
const pay = (g: ReturnType<typeof start>) => {
  accept(g);
  pick(g, [g.find('p1', 'hand', WANO), g.find('p1', 'hand', WANO2)]);
};

describe('OP04-098 Toko', () => {
  it('with 1 Life: trashes 2 {Land of Wano} cards, then adds the top deck card to the top of Life', () => {
    const g = start([V.c1]);
    pay(g);
    expect(trash(g, 'p1').sort()).toEqual([WANO, WANO2].sort());
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c5);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c2);
  });

  it('with 0 Life it also adds a card', () => {
    const g = start([]);
    pay(g);
    expect(g.life('p1')).toBe(1);
  });

  it('with 2 Life the cost is paid but no card is added', () => {
    const g = start([V.c1, V.c1]);
    pay(g);
    expect(trash(g, 'p1')).toHaveLength(2);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c5);
  });

  it('only {Land of Wano} cards can be trashed: with one in hand the cost cannot be paid', () => {
    const g = mk({ hand: [ID, WANO, V.c1], life: [V.c1] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([WANO, V.c1]);
    expect(cardsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
  });

  it('"you may": declining trashes nothing', () => {
    const g = start([V.c1]);
    decline(g);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.life('p1')).toBe(1);
  });
});
