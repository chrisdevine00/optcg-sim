/**
 * OP05-107 Lieutenant Spacey (Character, Yellow, cost 3, 4000, Counter +1000, The Moon).
 *
 * Card text: "[Your Turn][Once Per Turn] When a card is added to your hand from your Life, this
 * Character gains +2000 power during this turn."
 *
 * Q&A (QA-OP05): if my Character's [Trigger] ("ST09-002 Uzuki Tempura": rest an opponent's
 * Character and add this card to your hand) puts the card in my hand from my Life, this effect is
 * not activated (No), because the [Trigger] happens on the opponent's turn and this is [Your Turn].
 * Scenery: EB01-056 Flampe and OP11-106 Zeus ("[On Play] You may add 1 card from the top or bottom of
 * your Life cards to your hand: ..."), OP07-044 Mihawk (draw 1).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, attack, endTurn, play } from '../helpers.ts';
import { myTurn, side, theirTurn, settleYes, count } from './kit.ts';
import { C, cardsIn, many, turnOf } from './helpers-op05-ind-g5.ts';

const SPACEY = 'OP05-107';
const FLAMPE = 'EB01-056'; // Yellow, cost 1: [On Play] may add 1 Life to hand: draw 1
const ZEUS = 'OP11-106'; // Yellow, cost 2: [On Play] may add 1 Life to hand: K.O. up to 1 opposing cost <= 5
const MIHAWK = 'OP07-044'; // Blue, cost 8: [On Play] draw 1

function mg(m: Partial<PlayerSpec> = {}, o: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(C.luffyLeader, C.blue, {
      characters: [SPACEY],
      costArea: { active: 10, rested: 0 },
      ...m,
    }),
    side(C.luffyLeader, C.blue, o),
  );
}
const sp = (g: ReturnType<typeof mg>, nth = 0) => g.find('p1', 'characters', SPACEY, nth);

describe('OP05-107 Spacey: [Your Turn] +2000 when a card is added to my hand from my Life (once per turn)', () => {
  it('baseline: 4000', () => {
    const g = mg();
    expect(g.power(sp(g))).toBe(4000);
  });

  it('happy path: Flampe adds a Life card to my hand; Spacey becomes 6000', () => {
    const g = mg({ hand: [FLAMPE] });
    play(g, g.find('p1', 'hand', FLAMPE));
    settleYes(g, 'p1');
    expect(g.life('p1')).toBe(3);
    expect(g.power(sp(g))).toBe(6000);
  });

  it('works with another source: Zeus adds a Life card to my hand', () => {
    const g = mg({ hand: [ZEUS] }, { characters: [C.c3] });
    play(g, g.find('p1', 'hand', ZEUS));
    settleYes(g, 'p1');
    expect(g.life('p1')).toBe(3);
    expect(g.power(sp(g))).toBe(6000);
  });

  it('the Life card must go to my hand: with the optional cost declined, no boost', () => {
    const g = mg({ hand: [FLAMPE] });
    play(g, g.find('p1', 'hand', FLAMPE));
    // decline the "you may" cost
    if (g.legal().some((a) => a.type === 'optional')) act(g, { type: 'optional', accept: false });
    expect(g.life('p1')).toBe(4);
    expect(g.power(sp(g))).toBe(4000);
  });

  it('a plain draw (not from Life) does not trigger it', () => {
    const g = mg({ hand: [MIHAWK] });
    play(g, g.find('p1', 'hand', MIHAWK));
    settleYes(g, 'p1');
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(g.power(sp(g))).toBe(4000);
  });

  it('[Once Per Turn]: two Life cards added in one turn still give only +2000', () => {
    const g = mg({ hand: [FLAMPE, ZEUS] }, { characters: [C.c3] });
    play(g, g.find('p1', 'hand', FLAMPE));
    settleYes(g, 'p1');
    expect(g.power(sp(g))).toBe(6000);
    play(g, g.find('p1', 'hand', ZEUS));
    settleYes(g, 'p1');
    expect(g.life('p1')).toBe(2);
    expect(g.power(sp(g))).toBe(6000);
  });

  it('each Spacey has its own limit: two copies both gain +2000 from one Life card', () => {
    const g = mg({ characters: [SPACEY, SPACEY], hand: [FLAMPE] });
    play(g, g.find('p1', 'hand', FLAMPE));
    settleYes(g, 'p1');
    expect(g.power(sp(g, 0))).toBe(6000);
    expect(g.power(sp(g, 1))).toBe(6000);
  });

  it('"during this turn": the boost is gone on the opponent’s turn and in my next turn', () => {
    const g = mg({ hand: [FLAMPE] });
    play(g, g.find('p1', 'hand', FLAMPE));
    settleYes(g, 'p1');
    endTurn(g);
    expect(g.power(sp(g))).toBe(4000);
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 5, activePlayer: 'p1' });
    expect(g.power(sp(g))).toBe(4000);
  });

  it('Q&A: [Your Turn] only: a Life card added to my hand as damage on the opponent’s turn gives nothing', () => {
    const g = theirTurn(
      side(C.luffyLeader, C.blue, { characters: [SPACEY], life: many(C.blue, 4) }),
      side(C.luffyLeader, C.blue, { characters: [C.c4] }),
    );
    attack(g, g.find('p2', 'characters', C.c4), g.leader('p1'));
    // p1 passes Block and Counter, then takes the damage into hand
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    while (g.legal().some((a) => a.type === 'trigger'))
      act(g, { type: 'trigger', activate: false });
    expect(g.life('p1')).toBe(3);
    expect(cardsIn(g, 'p1', 'hand').length).toBeGreaterThanOrEqual(1);
    expect(g.power(sp(g))).toBe(4000);
    endTurn(g);
    // ...and still nothing at the start of my turn
    expect(g.power(sp(g))).toBe(4000);
  });

  it('a Spacey played this turn also reacts to Life cards added later this turn', () => {
    const g = mg({ characters: [], hand: [SPACEY, FLAMPE] });
    play(g, g.find('p1', 'hand', SPACEY));
    const s = g.find('p1', 'characters', SPACEY);
    play(g, g.find('p1', 'hand', FLAMPE));
    settleYes(g, 'p1');
    expect(g.power(s)).toBe(6000);
  });
});
