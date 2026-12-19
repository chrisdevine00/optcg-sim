/**
 * OP06-057 But I Will Never Doubt a Woman's Tears!!!! (Event, Blue, cost 1, types Straw Hat Crew / Dressrosa).
 *
 * Card text: "[Main] Up to 1 of your Leader or Character cards gains +1000 power during this turn.
 * Then, reveal 1 card from the top of your deck, play up to 1 Character card with a cost of 2, and
 * place the rest at the top or bottom of your deck."
 * "[Trigger] Play up to 1 Character card with a cost of 2 from your hand."
 *
 * Rules: "during this turn" lasts to the end of the turn; the revealed card is played only if it is
 * a Character with cost exactly 2 ("a cost of 2"); "up to 1" (CR 8-4-4-1); what is not played goes
 * to the top or bottom of the deck as the player chooses; the played card pays no cost.
 */
import { describe, expect, it } from 'vitest';
import { act, endTurn, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import {
  attackLeader,
  charsOf,
  deckOf,
  endCounter,
  handOf,
  myTurn,
  pickOpt,
  SC,
  side,
  theirTurn,
  trashOf,
} from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const EV = 'OP06-057';

function game(top: string[], p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, {
      hand: [EV],
      deck: [...top, SC.c1, SC.c1, SC.c1],
      costArea: { active: 1, rested: 0 },
      characters: [SC.c3],
      ...p1,
    }),
    side(SC.croc, SC.c1),
  );
  play(g, g.find('p1', 'hand', EV));
  return g;
}

/** Pick the +1000 target. */
const boostTo = (g: TestGame, id: string) => choose(g, [id]);

describe("OP06-057 But I Will Never Doubt a Woman's Tears!!!!: [Main] +1000, then reveal the top card and play it if it is a cost-2 Character", () => {
  it('happy path: Leader +1000 this turn, and a cost-2 Character on top is played', () => {
    const g = game([SC.c2]);
    boostTo(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(choiceCards(g)).toEqual([SC.c2]);
    choose(g, [g.find('p1', 'deck', SC.c2)]);
    expect(charsOf(g)).toEqual([SC.c2, SC.c3].sort());
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it('a Character can be the +1000 target', () => {
    const g = game([SC.c4]);
    const c3 = g.find('p1', 'characters', SC.c3);
    boostTo(g, c3);
    expect(g.power(c3)).toBe(6000);
    expect(g.power(g.leader('p1'))).toBe(5000);
    pickOpt(g, 'top');
  });

  it('only the Leader and my Characters can be boosted', () => {
    const g = game([SC.c4]);
    expect(choiceCards(g).sort()).toEqual([SC.luffy, SC.c3].sort());
    boostTo(g, g.leader('p1'));
    pickOpt(g, 'top');
  });

  it("the +1000 lasts until the end of the turn: the Leader is back to 5000 on the opponent's turn", () => {
    const g = game([SC.c4]);
    boostTo(g, g.leader('p1'));
    pickOpt(g, 'top');
    expect(g.power(g.leader('p1'))).toBe(6000);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('a Character with cost 3 is not playable (the cost must be 2)', () => {
    const g = game([SC.c3]);
    boostTo(g, g.leader('p1'));
    expect(choiceCards(g)).toEqual([]);
    pickOpt(g, 'top');
    expect(charsOf(g)).toEqual([SC.c3]);
  });

  it('a Character with cost 1 is not playable either', () => {
    const g = game([SC.c1]);
    boostTo(g, g.leader('p1'));
    expect(choiceCards(g)).toEqual([]);
    pickOpt(g, 'bottom');
  });

  it('"up to 1": a cost-2 Character may be left in the deck; it goes to the top', () => {
    const g = game([SC.c2]);
    boostTo(g, g.leader('p1'));
    chooseNone(g);
    pickOpt(g, 'top');
    expect(deckOf(g)[0]).toBe(SC.c2);
    expect(charsOf(g)).toEqual([SC.c3]);
  });

  it('the rest may be placed at the bottom', () => {
    const g = game([SC.c2]);
    boostTo(g, g.leader('p1'));
    chooseNone(g);
    pickOpt(g, 'bottom');
    expect(deckOf(g)[deckOf(g).length - 1]).toBe(SC.c2);
    expect(deckOf(g)[0]).toBe(SC.c1);
  });

  it('the Event is in the trash and the played Character cost no DON!!', () => {
    const g = game([SC.c2]);
    boostTo(g, g.leader('p1'));
    choose(g, [g.find('p1', 'deck', SC.c2)]);
    expect(trashOf(g)).toEqual([EV]);
    expect(kind(g)).toBe('main');
    expect(handOf(g)).toEqual([]);
  });

  it('[Trigger]: plays up to 1 Character with cost 2 from hand', () => {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, {
        life: [EV, SC.sunny, SC.sunny, SC.sunny],
        hand: [SC.c2, SC.c3, SC.c1],
      }),
      side(SC.croc, SC.c1, { characters: [SC.c4] }),
    );
    attackLeader(g, g.find('p2', 'characters', SC.c4));
    endCounter(g);
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g)).toEqual([SC.c2]);
    choose(g, [g.find('p1', 'hand', SC.c2)]);
    expect(charsOf(g)).toEqual([SC.c2]);
  });

  it('[Trigger]: playing is optional', () => {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { life: [EV, SC.sunny, SC.sunny, SC.sunny], hand: [SC.c2] }),
      side(SC.croc, SC.c1, { characters: [SC.c4] }),
    );
    attackLeader(g, g.find('p2', 'characters', SC.c4));
    endCounter(g);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(charsOf(g)).toEqual([]);
    expect(handOf(g)).toContain(SC.c2);
  });
});
