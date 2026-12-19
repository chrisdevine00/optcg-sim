/** OP03-113 Charlotte Perospero. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, hand, none, pick, V } from './helpers.ts';
import { finishOrder, koBy, mk, triggerGame, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-113';
const BMP = 'OP03-107'; // [Charlotte Galette], {Big Mom Pirates}
const DECK = [V.c1, BMP, V.c2, V.c3, BLUE];
const start = (by: 'p1' | 'p2' = 'p2') => {
  const g = mk({ characters: [ID], deck: DECK });
  koBy(g, 'p1', ID, by);
  return g;
};
const offered = (g: ReturnType<typeof start>) =>
  g
    .legal()
    .filter((a) => a.type === 'pick')
    .map((a) => (a.type === 'pick' ? a.choice : null));

describe('OP03-113 Charlotte Perospero', () => {
  it('[On K.O.] looks at 3: reveals up to 1 {Big Mom Pirates} card to the hand; the rest go to the bottom', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    expect(offered(g)).toEqual([g.find('p1', 'deck', BMP)]);
    pick(g, [g.find('p1', 'deck', BMP)]);
    expect(hand(g, 'p1')).toEqual([BMP]);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(BMP);
    finishOrder(g);
    const deck = zoneIds(g, 'p1', 'deck');
    expect(deck.slice(0, 2)).toEqual([V.c3, BLUE]);
    expect(deck.slice(2).sort()).toEqual([V.c1, V.c2].sort());
  });

  it('"up to 1": may take nothing, and all 3 go to the bottom', () => {
    const g = start();
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(zoneIds(g, 'p1', 'deck').slice(0, 2)).toEqual([V.c3, BLUE]);
  });

  it('only the top 3 are looked at: a {Big Mom Pirates} card fourth from the top is not offered', () => {
    const g = mk({ characters: [ID], deck: [V.c1, V.c2, V.c3, BMP] });
    koBy(g, 'p1', ID, 'p2');
    expect(offered(g)).toEqual([]);
  });

  it('fires when K.O.’d by your own effect too', () => {
    const g = start('p1');
    expectDecision(g, 'choose', 'p1');
    expect(offered(g)).toEqual([g.find('p1', 'deck', BMP)]);
  });

  it('[Trigger]: trash 1 card from your hand: play this card; it may be declined', () => {
    const g = triggerGame(ID, { hand: [V.c2] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
    const h = triggerGame(ID, { hand: [V.c2] });
    h.act({ type: 'trigger', activate: false });
    expect(hand(h, 'p1').sort()).toEqual([ID, V.c2].sort());
  });
});
