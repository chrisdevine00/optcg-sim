/** OP03-112 Charlotte Pudding. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, none, pick, play, PURPLE, V } from './helpers.ts';
import { finishOrder } from './helpers-luffyace.ts';
import { ca, mk, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-112';
const SANJI = 'OP04-007'; // [Sanji], Red, not {Big Mom Pirates}
const BMP = 'OP03-107'; // [Charlotte Galette], {Big Mom Pirates}
const start = (deck: string[] = [PURPLE, SANJI, BMP, V.c1, V.c2, BLUE]) => {
  const g = mk({ hand: [ID], costArea: ca(1), deck });
  play(g, ID);
  return g;
};
const offered = (g: ReturnType<typeof start>) =>
  g
    .legal()
    .filter((a) => a.type === 'pick')
    .map((a) => (a.type === 'pick' ? a.choice : null));

describe('OP03-112 Charlotte Pudding', () => {
  it('[On Play] looks at 4: only a [Sanji] or {Big Mom Pirates} card can be taken, and it is revealed', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    expect(new Set(offered(g))).toEqual(
      new Set([g.find('p1', 'deck', SANJI), g.find('p1', 'deck', BMP)]),
    );
    pick(g, [g.find('p1', 'deck', BMP)]);
    expect(hand(g, 'p1')).toEqual([BMP]);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(BMP);
    finishOrder(g);
    expectDecision(g, 'main', 'p1');
    const deck = zoneIds(g, 'p1', 'deck');
    expect(deck.slice(0, 2)).toEqual([V.c2, BLUE]); // the cards below the 4 looked at
    expect(deck.slice(2).sort()).toEqual([PURPLE, SANJI, V.c1].sort());
  });

  it('QA-OP03 Q45: a [Sanji] without the {Big Mom Pirates} type can be added to the hand', () => {
    const g = start();
    pick(g, [g.find('p1', 'deck', SANJI)]);
    expect(hand(g, 'p1')).toEqual([SANJI]);
  });

  it('cannot take another [Charlotte Pudding], though she has the type', () => {
    const g = start([ID, SANJI, V.c1, V.c2, V.c3]);
    expect(offered(g)).toEqual([g.find('p1', 'deck', SANJI)]);
  });

  it('"up to 1": may take nothing, and all 4 go to the bottom', () => {
    const g = start();
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(zoneIds(g, 'p1', 'deck').slice(0, 2)).toEqual([V.c2, BLUE]);
    expect(zoneIds(g, 'p1', 'deck')).toHaveLength(6);
  });

  it('only the top 4 cards are looked at: a [Sanji] fifth from the top is not offered', () => {
    const g = start([V.c1, V.c2, V.c3, V.c4, SANJI]);
    expect(offered(g)).toEqual([]);
  });
});
