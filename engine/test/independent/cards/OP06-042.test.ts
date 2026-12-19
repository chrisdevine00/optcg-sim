/**
 * OP06-042 Vinsmoke Reiju (Leader, Blue/Purple, 5000, 4 Life, types The Vinsmoke Family / GERMA 66).
 *
 * Card text: "[Your Turn] [Once Per Turn] When a DON!! card on your field is returned to your DON!!
 * deck, draw 1 card."
 *
 * Rules: [Your Turn] only works on the owner's turn (CR 8-3-2-4); [Once Per Turn] (CR 10-2-13).
 * Official Q&A (OP06-042): it works when the opponent's card effect returns your DON!! during
 * your turn.
 * Scenery (scripted cards from other sets): EB05-039 Pink Hornet (Purple Event, cost 1, [Main]
 * DON!! -1: if your Leader is The Vinsmoke Family, -4000 power to an opposing Character;
 * [Counter] DON!! -1: Leader +4000),
 * OP14-065 Senor Pink (cost 4,
 * [On K.O.] the opponent returns 1 DON!! from their field to their DON!! deck).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, play } from '../helpers.ts';
import { donOf, kind, payDon, settleYes, useCounter, chooseIfAsked } from './kit.ts';
import { handOf, myTurn, SC, side, theirTurn } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const REIJU = 'OP06-042';
const HORNET = 'EB05-039';
const PINK = 'OP14-065';

function mine(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(REIJU, SC.sunny, { hand: [HORNET, HORNET], costArea: { active: 4, rested: 0 }, ...p1 }),
    side(SC.croc, SC.c1, { characters: [SC.c6] }),
  );
}

/** Play Hydra from hand and pay its DON!! -1. */
function hydra(g: TestGame) {
  play(g, g.find('p1', 'hand', HORNET));
  settleYes(g, 'p1');
}

describe('OP06-042 Reiju: [Your Turn] [Once Per Turn] when your DON!! is returned to the DON!! deck, draw 1', () => {
  it('stats: 5000 power, 4 Life', () => {
    const g = mine();
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.life('p1')).toBe(4);
  });

  it('happy path: returning a DON!! with your own card on your turn draws 1', () => {
    const g = mine();
    const before = handOf(g).length;
    hydra(g);
    // Hydra left the hand (-1), the draw added 1.
    expect(handOf(g)).toHaveLength(before);
    expect(handOf(g)).toContain(SC.sunny);
    expect(donOf(g, 'p1').deck).toBeGreaterThan(0);
  });

  it('one DON!! actually went back to the DON!! deck', () => {
    const g = mine();
    const before = donOf(g, 'p1');
    hydra(g);
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck + 1);
  });

  it('[Once Per Turn]: a second return in the same turn draws nothing', () => {
    const g = mine();
    hydra(g);
    const afterFirst = handOf(g).length;
    hydra(g);
    // The second Hydra leaves the hand and nothing is drawn.
    expect(handOf(g)).toHaveLength(afterFirst - 1);
  });

  it('no draw when no DON!! is returned (playing a card only rests DON!!)', () => {
    const g = mine({ hand: [SC.c1, SC.c2] });
    const before = handOf(g).length;
    play(g, g.find('p1', 'hand', SC.c1));
    expect(handOf(g)).toHaveLength(before - 1);
  });

  it("[Your Turn]: on the opponent's turn a DON!! returned by your own Counter draws nothing", () => {
    const g = theirTurn(
      side(REIJU, SC.sunny, { hand: [HORNET], costArea: { active: 3, rested: 0 } }),
      side(SC.croc, SC.c1, { characters: [SC.c4] }),
    );
    attack(g, g.find('p2', 'characters', SC.c4), g.leader('p1'));
    passBlock(g);
    const deckBefore = donOf(g, 'p1').deck;
    useCounter(g, g.find('p1', 'hand', HORNET), g.leader('p1'));
    if (kind(g) === 'choose') payDon(g, 1);
    chooseIfAsked(g, [g.leader('p1')]);
    expect(handOf(g)).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(deckBefore + 1);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it("Q&A: a DON!! returned by the opponent's card effect during your turn draws 1", () => {
    const g = myTurn(
      side(REIJU, SC.sunny, { hand: [], costArea: { active: 3, rested: 0 }, characters: [SC.c5] }),
      side(SC.croc, SC.c1, { characters: [{ card: PINK, rested: true }] }),
    );
    attack(g, g.find('p1', 'characters', SC.c5), g.find('p2', 'characters', PINK));
    passBlock(g);
    act(g, { type: 'endCounter' });
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').active + donOf(g, 'p1').rested).toBe(2);
    expect(handOf(g)).toEqual([SC.sunny]);
  });

  it('the draw comes from the top of the deck', () => {
    const g = mine({ deck: [SC.c4, SC.c3, SC.c2, SC.c1] });
    hydra(g);
    expect(handOf(g)).toContain(SC.c4);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(SC.c3);
  });
});
