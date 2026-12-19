/**
 * OP05-053 Mozambia (Character, Blue, cost 1, 2000, Counter +1000, Navy).
 *
 * Card text: "[Your Turn][Once Per Turn] When you draw a card outside of your Draw Phase, this
 * Character gains +2000 power during this turn."
 *
 * Draws outside the Draw Phase come from effects; OP07-044 Dracule Mihawk ("[On Play] Draw 1 card.")
 * is the draw source (called WEEVIL below, a name left from a first draft). No official Q&A names this card.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { endTurn, play } from '../helpers.ts';
import { myTurn, side, theirTurn, settleYes, count } from './kit.ts';
import { C, cardsIn, turnOf } from './helpers-op05-ind-g5.ts';

const MOZ = 'OP05-053';
const WEEVIL = 'OP07-044'; // Dracule Mihawk: Blue, cost 8, 10000, [On Play] Draw 1 card.
const IZO = 'OP13-041'; // Izo: Blue, cost 6, 6000, [On Play] Draw 2 cards.
const FLAMPE = 'EB01-056'; // Yellow, cost 1, [On Play] You may add 1 Life card to your hand: Draw 1 card.

function mg(m: Partial<PlayerSpec> = {}, o: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(C.luffyLeader, C.blue, { characters: [MOZ], costArea: { active: 10, rested: 0 }, ...m }),
    side(C.luffyLeader, C.blue, o),
  );
}
const moz = (g: ReturnType<typeof mg>, nth = 0) => g.find('p1', 'characters', MOZ, nth);

describe('OP05-053 Mozambia: [Your Turn] +2000 when I draw outside my Draw Phase (once per turn)', () => {
  it('baseline: 2000 power on the field', () => {
    const g = mg();
    expect(g.power(moz(g))).toBe(2000);
  });

  it('happy path: playing Weevil (draw 1) gives Mozambia +2000, 4000', () => {
    const g = mg({ hand: [WEEVIL] });
    play(g, g.find('p1', 'hand', WEEVIL));
    settleYes(g, 'p1');
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(g.power(moz(g))).toBe(4000);
  });

  it('no draw, no boost: playing a vanilla Character leaves Mozambia at 2000', () => {
    const g = mg({ hand: [C.c4] });
    play(g, g.find('p1', 'hand', C.c4));
    expect(g.power(moz(g))).toBe(2000);
  });

  it('[Once Per Turn]: a second draw in the same turn (Izo draws 2, then Flampe draws 1) does not add another +2000', () => {
    const g = mg({ hand: [IZO, FLAMPE] });
    play(g, g.find('p1', 'hand', IZO));
    settleYes(g, 'p1');
    expect(count(g, 'p1', 'hand')).toBe(3);
    expect(g.power(moz(g))).toBe(4000);
    play(g, g.find('p1', 'hand', FLAMPE));
    settleYes(g, 'p1');
    expect(count(g, 'p1', 'hand')).toBe(3 - 1 + 2); // Flampe left, +1 Life card, +1 drawn
    expect(g.power(moz(g))).toBe(4000);
  });

  it('each Mozambia has its own once-per-turn: two copies both get +2000 from one draw', () => {
    const g = mg({ characters: [MOZ, MOZ], hand: [WEEVIL] });
    play(g, g.find('p1', 'hand', WEEVIL));
    settleYes(g, 'p1');
    expect(g.power(moz(g, 0))).toBe(4000);
    expect(g.power(moz(g, 1))).toBe(4000);
  });

  it('the Draw Phase draw does not count: at the start of my next turn Mozambia is still 2000', () => {
    const g = theirTurn(
      side(C.luffyLeader, C.blue, { characters: [MOZ] }),
      side(C.luffyLeader, C.blue),
    );
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 5, activePlayer: 'p1' });
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(g.power(moz(g as never))).toBe(2000);
  });

  it('"during this turn": the +2000 is gone in my next turn', () => {
    const g = mg({ hand: [WEEVIL] });
    play(g, g.find('p1', 'hand', WEEVIL));
    settleYes(g, 'p1');
    expect(g.power(moz(g))).toBe(4000);
    endTurn(g);
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 5, activePlayer: 'p1' });
    expect(g.power(moz(g))).toBe(2000);
  });

  it('[Your Turn]: on the opponent’s turn the boost is not there (4000 only while it is my turn)', () => {
    const g = mg({ hand: [WEEVIL] });
    play(g, g.find('p1', 'hand', WEEVIL));
    settleYes(g, 'p1');
    endTurn(g);
    expect(turnOf(g).activePlayer).toBe('p2');
    expect(g.power(moz(g))).toBe(2000);
  });

  it('adding a Life card to my hand is not a draw: Zeus ([On Play] add 1 Life to hand: K.O. a cost-5 or less Character) leaves Mozambia at 2000', () => {
    const g = mg({ hand: ['OP11-106'] }, { characters: [C.c3] });
    play(g, g.find('p1', 'hand', 'OP11-106'));
    settleYes(g, 'p1');
    expect(g.life('p1')).toBe(3);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([]);
    expect(g.power(moz(g))).toBe(2000);
  });

  it('a Mozambia played this turn also counts for later draws in the same turn', () => {
    const g = mg({ characters: [], hand: [MOZ, WEEVIL], costArea: { active: 10, rested: 0 } });
    play(g, g.find('p1', 'hand', MOZ));
    const m = g.find('p1', 'characters', MOZ);
    play(g, g.find('p1', 'hand', WEEVIL));
    settleYes(g, 'p1');
    expect(g.power(m)).toBe(4000);
  });
});
