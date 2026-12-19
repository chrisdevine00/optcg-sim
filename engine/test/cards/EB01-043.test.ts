/** EB01-043 Spandine. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, none, pick, play, trash, V } from './helpers.ts';
import { finishOrder } from './helpers-eb03g2.ts';
import { canPick, cardsIn, CP2, CP3, CP4, CP5, mk, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-043';

describe('EB01-043 Spandine', () => {
  it('[On Play] places 3 {CP} cards from the trash at the bottom of the deck, then plays a {CP} Character (cost 4 or less) rested', () => {
    const g = mk({
      leader: RED_LEADER,
      hand: [ID],
      trash: [CP4, CP3, CP2, CP5, V.c1],
      deck: [V.c1, V.c2],
    });
    play(g, ID);
    accept(g);
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(false); // not {CP}
    pick(g, [g.find('p1', 'trash', CP3), g.find('p1', 'trash', CP2), g.find('p1', 'trash', CP5)]);
    finishOrder(g);
    expect(canPick(g, g.find('p1', 'trash', CP4))).toBe(true);
    expect(g.zone('p1', 'deck')).toHaveLength(5);
    pick(g, [g.find('p1', 'trash', CP4)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID, CP4]);
    expect(g.card(g.find('p1', 'characters', CP4)).rested).toBe(true);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('the played card is not one of the cards just placed (they are in the deck), and cost 5 is too high', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], trash: [CP5, CP4, CP3, CP2] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'trash', CP5), g.find('p1', 'trash', CP4), g.find('p1', 'trash', CP3)]);
    finishOrder(g);
    expect(canPick(g, g.find('p1', 'trash', CP2))).toBe(true);
    pick(g, [g.find('p1', 'trash', CP2)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID, CP2]);
  });

  it('"up to 1": may play nothing after paying', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], trash: [CP4, CP3, CP2, CP2] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'trash', CP4), g.find('p1', 'trash', CP3), g.find('p1', 'trash', CP2)]);
    finishOrder(g);
    none(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('needs exactly 3 {CP} cards in the trash; declining leaves everything', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], trash: [CP4, CP3, V.c1, V.c2] });
    play(g, ID);
    expectDecision(g, 'main', 'p1'); // cost not payable: no prompt
    const h = mk({ leader: RED_LEADER, hand: [ID], trash: [CP4, CP3, CP2] });
    play(h, ID);
    decline(h);
    expect(trash(h, 'p1')).toHaveLength(3);
    expect(cardsIn(h, 'p1', 'characters')).toEqual([ID]);
  });
});
