/**
 * OP03-020 Striker (Red Stage, cost 1, {Whitebeard Pirates}).
 * "[Activate:Main] (2) You may rest this Stage: If your Leader is [Portgas.D.Ace], look at 5 cards
 * from the top of your deck; reveal up to 1 Event and add it to your hand. Then, place the rest at
 * the bottom of your deck in any order."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  accept,
  activate,
  at,
  canActivate,
  choose,
  chooseNone,
  deckOf,
  donOf,
  handOf,
  kind,
  LD3,
  offeredCards,
  OPP,
  orderAll,
  pos,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-020';
const EV = 'OP03-019'; // Fiery Doll (Event)
const EV2 = 'OP03-017'; // Cross Fire (Event)

function game(deck: string[], p1: object = {}) {
  return pos({ leader: LD3.ace, stage: X, deck, ...p1 }, {});
}
const stage = (g: ReturnType<typeof game>) => g.find('p1', 'stage', X);
function run(g: ReturnType<typeof game>) {
  activate(g, stage(g));
}

describe('OP03-020 Striker', () => {
  it('with [Portgas.D.Ace] as Leader: adds a revealed Event from the top 5; the other 4 go to the bottom', () => {
    const g = game([OPP.c1, OPP.c2, EV, OPP.c3, OPP.c4, OPP.c5, OPP.c6]);
    run(g);
    expect(offeredCards(g)).toEqual([EV]);
    choose(g, [at(g, 'p1', 'deck', EV)]);
    orderAll(g);
    expect(handOf(g)).toEqual([EV]);
    const d = deckOf(g);
    expect(d).toHaveLength(6);
    expect(d.slice(0, 2)).toEqual([OPP.c5, OPP.c6]); // the 6th and 7th cards were not looked at
    expect(d.slice(2).sort()).toEqual([OPP.c1, OPP.c2, OPP.c3, OPP.c4].sort());
  });

  it('costs 2 DON!! and rests the Stage', () => {
    const g = game([OPP.c1, OPP.c2, EV, OPP.c3, OPP.c4, OPP.c5]);
    run(g);
    chooseNone(g);
    orderAll(g);
    expect(donOf(g, 'p1')).toEqual({ active: 8, rested: 2 });
    expect(g.card(stage(g)).rested).toBe(true);
  });

  it('only Events are offered: a Character in the top 5 is not', () => {
    const g = game([OPP.c1, EV, EV2, OPP.c3, OPP.c4, OPP.c5]);
    run(g);
    expect(offeredCards(g)).toEqual([EV, EV2].sort());
    chooseNone(g);
  });

  it('"up to 1": takes only one of two Events', () => {
    const g = game([EV, EV2, OPP.c1, OPP.c2, OPP.c3, OPP.c4]);
    run(g);
    choose(g, [at(g, 'p1', 'deck', EV2)]);
    orderAll(g);
    expect(handOf(g)).toEqual([EV2]);
    expect(deckOf(g)).toHaveLength(5);
  });

  it('"up to 1": may take nothing, and then all 5 go to the bottom', () => {
    const g = game([EV, OPP.c1, OPP.c2, OPP.c3, OPP.c4, OPP.c5]);
    run(g);
    chooseNone(g);
    orderAll(g);
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)).toHaveLength(6);
    expect(deckOf(g)[0]).toBe(OPP.c5);
    expect(deckOf(g)).toContain(EV);
  });

  it('only the top 5 are looked at: an Event in 6th place is not offered', () => {
    const g = game([OPP.c1, OPP.c2, OPP.c3, OPP.c4, OPP.c5, EV]);
    run(g);
    if (kind(g) === 'choose') {
      expect(offeredCards(g)).not.toContain(EV);
      chooseNone(g);
    }
    orderAll(g);
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)[0]).toBe(EV);
  });

  it('"If your Leader is [Portgas.D.Ace]": another Whitebeard Leader finds nothing', () => {
    const g = pos(
      { leader: LD3.newgate, stage: X, deck: [EV, OPP.c1, OPP.c2, OPP.c3, OPP.c4, OPP.c5] },
      {},
    );
    if (canActivate(g, stage(g))) {
      run(g);
      if (kind(g) === 'optional') accept(g);
    }
    if (kind(g) === 'choose') chooseNone(g);
    orderAll(g);
    expect(handOf(g)).toEqual([]);
    expect(deckOf(g)[0]).toBe(EV); // the deck was not touched
  });

  it('a Leader not named Portgas.D.Ace but with the type (Luffy) also finds nothing', () => {
    const g = pos({ leader: LD3.luffy, stage: X, deck: [EV, OPP.c1, OPP.c2, OPP.c3, OPP.c4] }, {});
    if (canActivate(g, stage(g))) {
      run(g);
      if (kind(g) === 'optional') accept(g);
    }
    if (kind(g) === 'choose') chooseNone(g);
    expect(handOf(g)).toEqual([]);
  });

  it('a rested Stage cannot be activated again (resting it is part of the cost)', () => {
    const g = pos(
      {
        leader: LD3.ace,
        stage: { card: X, rested: true },
        deck: [EV, OPP.c1, OPP.c2, OPP.c3, OPP.c4],
      },
      {},
    );
    expect(abilities(g, stage(g))).toEqual([]);
  });

  it('needs 2 active DON!!: with only 1 it cannot be activated', () => {
    const g = game([EV, OPP.c1, OPP.c2, OPP.c3, OPP.c4], { costArea: { active: 1, rested: 9 } });
    expect(abilities(g, stage(g))).toEqual([]);
  });
});
