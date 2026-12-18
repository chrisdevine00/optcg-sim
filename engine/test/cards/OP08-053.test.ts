/** OP08-053 Thank You...for Loving Me!! */
import { describe, expect, it } from 'vitest';
import { dec, hand, none, option, pick, play, trash } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';
import { finishOrder } from './helpers-luffyace.ts';
import { damageWith } from './triggers.ts';
import { deckOf, idsOf, mk, PLAIN_PURPLE, V, WB3, WB4, WB_LEADER } from './helpers-op08g3.ts';

const ID = 'OP08-053';
const LUFFY = 'ST13-014'; // [Monkey.D.Luffy], not a Whitebeard Pirates card
const start = (top: string[], leader = WB_LEADER) =>
  mk({ leader, hand: [ID], deck: deckOf(top) });

describe('OP08-053 Thank You...for Loving Me!!', () => {
  it('[Main] looks at 3, adds a Whitebeard Pirates card to your hand, the rest go to the bottom in any order', () => {
    const g = start([V.c1, WB4, V.c2, V.c3]);
    play(g, ID);
    expect(canPick(g, g.zone('p1', 'deck')[1]!.instance)).toBe(true);
    expect(canPick(g, g.zone('p1', 'deck')[0]!.instance)).toBe(false);
    pick(g, [g.zone('p1', 'deck')[1]!.instance]);
    option(g, 'bottom');
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([WB4]);
    expect(g.eventsOfType('CardRevealed').length).toBeGreaterThan(0);
    const deck = idsOf(g, 'p1', 'deck');
    expect(deck[0]).toBe(V.c3);
    expect(deck.slice(-2).sort()).toEqual([V.c1, V.c2].sort());
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('a type that merely includes the name, and [Monkey.D.Luffy] by name, can be added', () => {
    for (const card of [WB3, LUFFY]) {
      const g = start([card, V.c1, V.c2]);
      play(g, ID);
      expect(canPick(g, g.zone('p1', 'deck')[0]!.instance)).toBe(true);
      pick(g, [g.zone('p1', 'deck')[0]!.instance]);
      option(g, 'top');
      finishOrder(g);
      expect(hand(g, 'p1')).toEqual([card]);
    }
  });

  it('"up to 1": may add nothing; all 3 go to the top or bottom', () => {
    const g = start([WB4, V.c1, V.c2, V.c3]);
    play(g, ID);
    none(g);
    option(g, 'bottom');
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    const deck = idsOf(g, 'p1', 'deck');
    expect(deck[0]).toBe(V.c3);
    expect(deck.slice(-3).sort()).toEqual([WB4, V.c1, V.c2].sort());
  });

  it('only the top 3 cards are looked at', () => {
    const g = start([V.c1, V.c2, V.c3, WB4]);
    play(g, ID);
    expect(canPick(g, g.zone('p1', 'deck')[3]!.instance)).toBe(false);
    none(g);
    option(g, 'top');
    finishOrder(g);
    expect(idsOf(g, 'p1', 'deck')[3]).toBe(WB4);
  });

  it('with a Leader that is not Whitebeard Pirates nothing happens (the Event is still spent)', () => {
    const g = start([WB4, V.c1, V.c2], PLAIN_PURPLE);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(WB4);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('[Trigger] draw 1 card', () => {
    const g = damageWith(ID, { leader: WB_LEADER });
    const before = hand(g, 'p1').length;
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1').length).toBe(before + 1);
  });
});
