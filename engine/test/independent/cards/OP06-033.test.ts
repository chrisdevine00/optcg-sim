/**
 * OP06-033 Vander Decken IX (Character, Green, cost 2, 2000, Counter +1000, types Fish-Man / Flying Pirates).
 *
 * Card text: "[On Play] You may trash 1 "Fish-Man" type card from your hand or 1 [The Ark Noah] from
 * your hand or field: K.O. up to 1 of your opponent's rested Characters."
 *
 * Rules: "You may ... : effect" is an optional cost then effect (CR 8-3-1); the cost card is
 * trashed first; "up to 1" (CR 8-4-4-1); only rested Characters are valid targets.
 * Scenery: OP02-033 and ST03-006 (Fish-Man Characters), OP06-040 Shark Arrows (Fish-Man Event),
 * OP06-041 The Ark Noah (Stage), OP01-023 Marco (no Fish-Man type).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { accept, choiceCards, choose, chooseNone, decline, kind, offered, payWith } from './kit.ts';
import { charsOf, handOf, myTurn, SC, side, trashOf } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const VD = 'OP06-033';
const ARK = 'OP06-041';
const ARROWS = 'OP06-040';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, { hand: [VD, SC.fish2], costArea: { active: 2, rested: 0 }, ...p1 }),
    side(SC.croc, SC.c1, { characters: [{ card: SC.c3, rested: true }, SC.c4], ...p2 }),
  );
  play(g, g.find('p1', 'hand', VD));
  return g;
}

describe('OP06-033 Vander Decken IX: [On Play] may trash a Fish-Man card / The Ark Noah: K.O. up to 1 rested Character', () => {
  it('happy path: trash a Fish-Man Character from hand, K.O. a rested opposing Character', () => {
    const g = game();
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.fish2)]);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(trashOf(g)).toEqual([SC.fish2]);
    expect(charsOf(g, 'p2')).toEqual([SC.c4]);
  });

  it('a Fish-Man Event counts as a "Fish-Man" type card', () => {
    const g = game({ hand: [VD, ARROWS] });
    accept(g);
    payWith(g, [g.find('p1', 'hand', ARROWS)]);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(trashOf(g)).toEqual([ARROWS]);
    expect(charsOf(g, 'p2')).toEqual([SC.c4]);
  });

  it('The Ark Noah from hand also pays the cost', () => {
    const g = game({ hand: [VD, ARK] });
    accept(g);
    payWith(g, [g.find('p1', 'hand', ARK)]);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(trashOf(g)).toEqual([ARK]);
    expect(charsOf(g, 'p2')).toEqual([SC.c4]);
  });

  it('The Ark Noah on the field also pays the cost', () => {
    const g = game({ hand: [VD], stage: ARK });
    const ark = g.find('p1', 'stage', ARK);
    accept(g);
    payWith(g, [ark]); // a lone candidate may be paid by the engine itself
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(trashOf(g)).toEqual([ARK]);
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    expect(charsOf(g, 'p2')).toEqual([SC.c4]);
  });

  it('only rested Characters are offered as targets (an active one is not)', () => {
    const g = game();
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.fish2)]);
    expect(choiceCards(g)).toEqual([SC.c3]);
    chooseNone(g);
  });

  it('a rested Character of any cost can be K.O.d (no cost limit)', () => {
    const g = game({}, { characters: [{ card: SC.c7, rested: true }] });
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.fish2)]);
    choose(g, [g.find('p2', 'characters', SC.c7)]);
    expect(charsOf(g, 'p2')).toEqual([]);
  });

  it('"up to 1": only one of two rested Characters is K.O.d', () => {
    const g = game(
      {},
      {
        characters: [
          { card: SC.c3, rested: true },
          { card: SC.c5, rested: true },
        ],
      },
    );
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.fish2)]);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(charsOf(g, 'p2')).toEqual([SC.c5]);
  });

  it('declining the cost: nothing is trashed and nothing is K.O.d', () => {
    const g = game();
    decline(g);
    expect(trashOf(g)).toEqual([]);
    expect(charsOf(g, 'p2')).toEqual([SC.c3, SC.c4].sort());
    expect(handOf(g)).toEqual([SC.fish2]);
  });

  it('a card without the Fish-Man type cannot pay the cost: the effect is not usable', () => {
    const g = game({ hand: [VD, SC.c3] });
    if (offered(g, 'p1')) {
      accept(g);
      // If the engine asks anyway, only an eligible card may be picked.
      expect(choiceCards(g)).toEqual([]);
    }
    expect(charsOf(g, 'p2')).toEqual([SC.c3, SC.c4].sort());
    expect(kind(g)).not.toBe('choose');
  });

  it('the Leader and other zones are not targeted: with no rested Character nothing happens', () => {
    const g = game({}, { characters: [SC.c4] });
    accept(g);
    payWith(g, [g.find('p1', 'hand', SC.fish2)]);
    expect(charsOf(g, 'p2')).toEqual([SC.c4]);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });
});
