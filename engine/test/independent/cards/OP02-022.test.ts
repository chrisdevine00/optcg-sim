/**
 * OP02-022 Whitebeard Pirates (Red Event, cost 1, {Whitebeard Pirates}).
 * "[Main] Look at 5 cards from the top of your deck; reveal up to 1 Character card with a type
 * including "Whitebeard Pirates" and add it to your hand. Then, place the rest at the bottom of
 * your deck in any order."
 * "[Trigger] Activate this card's [Main] effect."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  choose,
  chooseNone,
  decision,
  don,
  hasEvent,
  kind,
  offeredIds,
  orderAll,
  p2AttacksLeader,
  passBlock,
  playFromHand,
  pos,
  N,
  WB2,
} from './helpers-op02-ind-g2.ts';

const E = 'OP02-022';
const deckIds = (g: ReturnType<typeof pos>) => g.zone('p1', 'deck').map((c) => c.card);

describe('OP02-022 Whitebeard Pirates', () => {
  it('adds the chosen {Whitebeard Pirates} Character from the top 5 to hand; the other 4 go to the bottom, the unlooked cards stay on top', () => {
    const g = pos({ hand: [E], deck: [N.c1, N.c2, WB2.kingdew5, N.c3, N.c4, N.c5, N.c6] });
    playFromHand(g, E);
    expect(offeredIds(g)).toEqual([WB2.kingdew5]);
    choose(g, [at(g, 'p1', 'deck', WB2.kingdew5)]);
    orderAll(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([WB2.kingdew5]);
    const d = deckIds(g);
    expect(d).toHaveLength(6);
    expect(d.slice(0, 2)).toEqual([N.c5, N.c6]);
    expect(d.slice(2).sort()).toEqual([N.c1, N.c2, N.c3, N.c4].sort());
  });

  it('costs 1 and the Event goes to the trash after resolving', () => {
    const g = pos({ hand: [E], deck: [N.c1, N.c2, N.c3, N.c4, N.c5, N.c6] });
    playFromHand(g, E);
    if (kind(g) === 'choose') chooseNone(g);
    orderAll(g);
    expect(don(g, 'p1')).toEqual({ active: 9, rested: 1 });
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([E]);
  });

  it.fails(
    'a type "including" Whitebeard Pirates counts: {Former Whitebeard Pirates} Marco is offered',
    () => {
      const g = pos({ hand: [E], deck: [WB2.marco3, N.c2, WB2.atmos4, N.c3, N.c4, N.c5] });
      playFromHand(g, E);
      expect(offeredIds(g)).toEqual([WB2.marco3, WB2.atmos4].sort());
    },
  );

  it.fails(
    'a type "including" Whitebeard Pirates counts: {Whitebeard Pirates Allies} LittleOars Jr. is offered',
    () => {
      const g = pos({ hand: [E], deck: [WB2.oars7, N.c2, N.c3, N.c4, N.c5, N.c6] });
      playFromHand(g, E);
      expect(offeredIds(g)).toEqual([WB2.oars7]);
    },
  );

  it('only Character cards can be taken: a {Whitebeard Pirates} Event and Stage are not offered', () => {
    const g = pos({ hand: [E], deck: [E, WB2.moby, WB2.atmos4, N.c3, N.c4, N.c5] });
    playFromHand(g, E);
    expect(offeredIds(g)).toEqual([WB2.atmos4]);
  });

  it('a Character without a type including Whitebeard Pirates is not offered', () => {
    const g = pos({ hand: [E], deck: [N.c1, WB2.sunny1, WB2.hajrudin4, N.c3, N.c4, N.c5] });
    playFromHand(g, E);
    if (kind(g) === 'choose') {
      expect(offeredIds(g)).not.toContain(WB2.sunny1);
      expect(offeredIds(g)).not.toContain(WB2.hajrudin4);
      chooseNone(g);
    }
    orderAll(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('"up to 1": takes at most one even with two matching Characters', () => {
    const g = pos({ hand: [E], deck: [WB2.atmos4, WB2.kingdew5, N.c1, N.c2, N.c3, N.c4] });
    playFromHand(g, E);
    choose(g, [at(g, 'p1', 'deck', WB2.atmos4)]);
    orderAll(g);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(deckIds(g)).toHaveLength(5);
  });

  it('"up to 1": may take nothing; all 5 go to the bottom and the 6th card is now on top', () => {
    const g = pos({ hand: [E], deck: [WB2.atmos4, N.c1, N.c2, N.c3, N.c4, N.c5] });
    playFromHand(g, E);
    chooseNone(g);
    orderAll(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(deckIds(g)).toHaveLength(6);
    expect(deckIds(g)[0]).toBe(N.c5);
    expect(deckIds(g)).toContain(WB2.atmos4);
  });

  it('only the top 5 are looked at: a matching 6th card is not offered', () => {
    const g = pos({ hand: [E], deck: [N.c1, N.c2, N.c3, N.c4, N.c5, WB2.atmos4] });
    playFromHand(g, E);
    if (kind(g) === 'choose') {
      expect(offeredIds(g)).not.toContain(WB2.atmos4);
      chooseNone(g);
    }
    orderAll(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(deckIds(g)[0]).toBe(WB2.atmos4);
  });

  it('the card taken is revealed', () => {
    const g = pos({ hand: [E], deck: [N.c1, WB2.atmos4, N.c2, N.c3, N.c4, N.c5] });
    playFromHand(g, E);
    choose(g, [at(g, 'p1', 'deck', WB2.atmos4)]);
    orderAll(g);
    expect(hasEvent(g, 'CardRevealed', { card: WB2.atmos4 })).toBe(true);
  });

  it('with a deck of fewer than 5 cards, looks at all of them', () => {
    const g = pos({ hand: [E], deck: [N.c1, WB2.atmos4] });
    playFromHand(g, E);
    expect(offeredIds(g)).toEqual([WB2.atmos4]);
    choose(g, [at(g, 'p1', 'deck', WB2.atmos4)]);
    orderAll(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([WB2.atmos4]);
  });

  it('[Trigger]: activates the [Main] effect when revealed as a Life card', () => {
    const g = pos(
      { life: [E, N.c1, N.c1], deck: [N.c1, WB2.kingdew5, N.c2, N.c3, N.c4, N.c5, N.c6] },
      { characters: [N.c5] },
      'p2',
    );
    p2AttacksLeader(g, N.c5);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(offeredIds(g)).toEqual([WB2.kingdew5]);
    choose(g, [at(g, 'p1', 'deck', WB2.kingdew5)]);
    orderAll(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toContain(WB2.kingdew5);
    expect(decision(g)?.kind).not.toBe('order');
  });
});
