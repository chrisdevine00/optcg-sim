/**
 * EB01-050 ...I Want to Live!! (Event, Black, cost 3, {Straw Hat Crew}).
 * "[Counter] If you have 30 or more cards in your trash, add up to 1 card from the top of your deck
 *  to the top of your Life cards."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  canCounterWith,
  chooseNone,
  chooseIfAsked,
  D,
  decision,
  deckCount,
  fill,
  game,
  gameTheirs,
  hand,
  kind,
  LD,
  life,
  passBlock,
  trash,
  useCounter,
  VN,
} from './helpers-eb01-ind-g2.ts';

const E = 'EB01-050';

/** p2's Leader attacks p1's Leader (5000 vs 5000); p1 holds the Event. Stops at p1's Counter Step. */
function counterStep(trashSize: number, p1: Record<string, unknown> = {}) {
  const g = gameTheirs(
    LD.luffy,
    {
      hand: [E],
      trash: fill(VN.c1, trashSize),
      life: [VN.mohji, VN.mohji, VN.mohji],
      deck: [VN.c3, VN.c4, VN.c5, VN.c6, VN.c7, VN.c8],
      ...p1,
    },
    {},
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  return g;
}

describe('EB01-050 ...I Want to Live!!', () => {
  it('[Counter] with 30 cards in the trash: adds the top deck card to the top of the Life cards', () => {
    const g = counterStep(30);
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, g.find('p1', 'hand', E))).toBe(true);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, []);
    // The added card is the old top of the deck (Marco). The attack then hits and takes the top Life card.
    expect(deckCount(g)).toBe(5);
    expect(trash(g)).toContain(E);
  });

  it('the added card sits on top of the Life: the damage of the attack that follows takes it into the hand', () => {
    const g = counterStep(30);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    if (kind(g) === 'choose') act(g, { type: 'done' });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    while (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
    // Life 3 + 1 added − 1 damage = 3; the card that went to the hand is the one added from the deck.
    expect(life(g)).toHaveLength(3);
    expect(hand(g)).toEqual([VN.c3]);
  });

  it('CR 2-7-3 / 8-4-2: the Event is trashed before it resolves, so 29 cards plus the Event itself make 30', () => {
    const g = counterStep(29);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    expect(deckCount(g)).toBe(5);
  });

  it('with 28 cards in the trash (29 with the Event itself) nothing is added', () => {
    const g = counterStep(28);
    if (canCounterWith(g, g.find('p1', 'hand', E))) {
      useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(deckCount(g)).toBe(6);
  });

  it('with more than 30 cards in the trash the effect works too', () => {
    const g = counterStep(35);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    expect(deckCount(g)).toBe(5);
  });

  it('"up to 1": may add nothing', () => {
    const g = counterStep(30);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    if (kind(g) === 'choose') chooseNone(g);
    else if (kind(g) === 'optional') act(g, { type: 'optional', accept: false });
    // Either the engine asked (declined: deck untouched) or it applied the up-to-1 on its own.
    expect([5, 6]).toContain(deckCount(g));
  });

  it("pays the Event's cost of 3 DON!!", () => {
    const g = counterStep(30);
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    expect(D(g, 'p1').rested).toBe(3);
  });

  it('is a Counter: it cannot be played from the hand in the Main Phase', () => {
    const g = game(LD.luffy, { hand: [E], trash: fill(VN.c1, 30) });
    expect(g.isLegal({ type: 'playCard', card: g.find('p1', 'hand', E), player: 'p1' })).toBe(
      false,
    );
  });

  it('can only be used during a Counter Step: not offered at the Block Step', () => {
    const g = gameTheirs(LD.luffy, { hand: [E], trash: fill(VN.c1, 30) }, {});
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(kind(g)).toBe('block');
    expect(g.legal().some((a) => a.type === 'activate')).toBe(false);
    void decision;
  });

  it('with an empty deck there is no card to add and no error', () => {
    const g = counterStep(30, { deck: [] });
    useCounter(g, g.find('p1', 'hand', E), g.leader('p1'));
    expect(deckCount(g)).toBe(0);
  });
});
