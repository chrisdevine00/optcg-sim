/**
 * OP03-083 Corgy (Black Character, cost 1, 0 power, Counter +1000, {World Government}).
 * "[On Play] Look at 5 cards from the top of your deck and trash up to 2 cards. Then, place the rest
 * at the bottom of your deck in any order."
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  act,
  choose,
  chooseNone,
  deckIds,
  deckOfN,
  decision,
  handIds,
  kind,
  offeredCards,
  playFromHand,
  pos,
  SCN,
  trashIds,
} from './helpers-op03-ind-g6.ts';

const X = 'OP03-083';
const FIVE = [SCN.c1, SCN.c2, SCN.c3, SCN.c4, SCN.c5];

function game(deck = [...FIVE, ...deckOfN(6)]): TestGame {
  const g = pos({ hand: [X], deck, costArea: { active: 10, rested: 0 } }, {});
  playFromHand(g, X);
  return g;
}

/** Answer every pending `order` with the option whose label matches (or the first one). */
function order(g: TestGame, pick: (labels: string[]) => number = () => 0): void {
  for (let i = 0; i < 6 && kind(g) === 'order'; i++) {
    const opts = decision(g)!.options!;
    act(g, { type: 'order', first: opts[pick(opts.map((o) => o.label))]!.id });
  }
}

describe('OP03-083 Corgy: [On Play] look at 5, trash up to 2, rest to the bottom in any order', () => {
  it('looks at exactly the top 5 cards of the deck (the 6th is not offered)', () => {
    const g = game();
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([...FIVE].sort());
  });

  it('trashing 2 of them: those two go to the trash', () => {
    const g = game();
    choose(g, [g.find('p1', 'deck', SCN.c2), g.find('p1', 'deck', SCN.c5)]);
    order(g);
    expect(trashIds(g).sort()).toEqual([SCN.c2, SCN.c5].sort());
  });

  it('"up to 2": a third card cannot be picked', () => {
    const g = game();
    act(g, { type: 'pick', choice: g.find('p1', 'deck', SCN.c1) });
    act(g, { type: 'pick', choice: g.find('p1', 'deck', SCN.c2) });
    const more = g.legal().filter((a) => a.type === 'pick');
    expect(more).toHaveLength(0);
  });

  it('"up to 2": trashing 1 is allowed and trashing 0 is allowed', () => {
    const one = game();
    choose(one, [one.find('p1', 'deck', SCN.c3)]);
    order(one);
    expect(trashIds(one)).toEqual([SCN.c3]);
    expect(deckIds(one)).toHaveLength(10);

    const none = game();
    chooseNone(none);
    order(none);
    expect(trashIds(none)).toEqual([]);
    expect(deckIds(none)).toHaveLength(11);
  });

  it('the rest go to the bottom: the 6th card of the deck is now on top, and the deck keeps its size', () => {
    const g = game([
      ...FIVE,
      SCN.weevil,
      SCN.weevil,
      SCN.weevil,
      SCN.weevil,
      SCN.weevil,
      SCN.weevil,
    ]);
    choose(g, [g.find('p1', 'deck', SCN.c1), g.find('p1', 'deck', SCN.c2)]);
    order(g);
    const deck = deckIds(g);
    expect(deck).toHaveLength(9);
    expect(deck.slice(0, 6)).toEqual(deckOfN(6));
    expect(deck.slice(6).sort()).toEqual([SCN.c3, SCN.c4, SCN.c5].sort());
  });

  it('with none trashed all 5 go to the bottom, in a deck of 11', () => {
    const g = game();
    chooseNone(g);
    order(g);
    const deck = deckIds(g);
    expect(deck.slice(0, 6)).toEqual(deckOfN(6));
    expect(deck.slice(6).sort()).toEqual([...FIVE].sort());
  });

  it('"in any order": the player orders the cards, and a different order gives a different deck bottom', () => {
    const run = (last: boolean) => {
      const g = game();
      chooseNone(g);
      order(g, (labels) => (last ? labels.length - 1 : 0));
      return deckIds(g).slice(6);
    };
    const a = run(false);
    const b = run(true);
    expect([...a].sort()).toEqual([...b].sort());
    expect(a).not.toEqual(b);
  });

  it('nothing is added to the hand', () => {
    const g = game();
    chooseNone(g);
    order(g);
    expect(handIds(g)).toEqual([]);
  });

  it('a deck of 3: it looks at the 3 that exist and can trash up to 2', () => {
    const g = game([SCN.c1, SCN.c2, SCN.c3]);
    expect(offeredCards(g)).toEqual([SCN.c1, SCN.c2, SCN.c3].sort());
    choose(g, [g.find('p1', 'deck', SCN.c1), g.find('p1', 'deck', SCN.c3)]);
    order(g);
    expect(trashIds(g).sort()).toEqual([SCN.c1, SCN.c3].sort());
    expect(deckIds(g)).toEqual([SCN.c2]);
  });

  it('Corgy is on the field, played for 1 DON!!', () => {
    const g = game();
    chooseNone(g);
    order(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([X]);
  });
});
