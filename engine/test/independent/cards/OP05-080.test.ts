/**
 * OP05-080 Elizabello II (Character, Black, cost 4, 5000, Counter +1000, Dressrosa / Kingdom of
 * Prodence).
 *
 * Card text: "[When Attacking][Once Per Turn] You may return 20 cards from your trash to your deck and
 * shuffle it: This Character gains [Double Attack] and +10000 power during this battle. (This card
 * deals 2 damage.)"
 *
 * No official Q&A names this card.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, attack, endTurn, passBlock } from '../helpers.ts';
import { myTurn, side, canFinish, kind, offered, count } from './kit.ts';
import { C, cardsIn, many, no, rested, yes } from './helpers-op05-ind-g5.ts';

const ELIZ = 'OP05-080';

function eg(m: Partial<PlayerSpec> = {}, o: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(C.luffyLeader, C.red, { characters: [ELIZ], trash: many(C.blue, 20), ...m }),
    side(C.luffyLeader, C.blue, o),
  );
}
const eliz = (g: ReturnType<typeof eg>, nth = 0) => g.find('p1', 'characters', ELIZ, nth);
/** Finish an attack on the Leader with no defence and no Trigger used. */
function finish(g: ReturnType<typeof eg>) {
  if (kind(g) === 'block') passBlock(g);
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  while (g.legal().some((a) => a.type === 'trigger')) act(g, { type: 'trigger', activate: false });
}
/** Answer any card pick for the "return 20" cost with the first offers until the attack goes on. */
function payCost(g: ReturnType<typeof eg>) {
  for (let i = 0; i < 40 && kind(g) === 'choose'; i++) {
    const p = g.legal().find((a) => a.type === 'pick');
    if (p) g.act(p);
    else if (canFinish(g)) act(g, { type: 'done' });
    else break;
  }
}

describe('OP05-080 Elizabello II: [When Attacking] return 20 trash cards to the deck: Double Attack and +10000 this battle', () => {
  it('with 20 cards in trash the effect is offered when it attacks', () => {
    const g = eg();
    attack(g, eliz(g), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(true);
  });

  it('accepting returns the 20 cards to the deck: trash 0, deck 15 + 20', () => {
    const g = eg();
    attack(g, eliz(g), g.leader('p2'));
    yes(g);
    payCost(g);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([]);
    expect(cardsIn(g, 'p1', 'deck').length).toBe(35);
    expect(cardsIn(g, 'p1', 'deck').filter((c) => c === C.blue).length).toBe(20);
  });

  it('the deck is shuffled (a Shuffled event, and the 20 returned cards are not all at the bottom)', () => {
    const g = eg();
    const before = g.eventsOfType('Shuffled').length;
    attack(g, eliz(g), g.leader('p2'));
    yes(g);
    payCost(g);
    expect(g.eventsOfType('Shuffled').length).toBeGreaterThan(before);
    const deck = cardsIn(g, 'p1', 'deck');
    expect(deck.slice(15)).not.toEqual(many(C.blue, 20));
  });

  it('+10000 power during the battle: 15000 while the opponent decides to block', () => {
    const g = eg();
    attack(g, eliz(g), g.leader('p2'));
    yes(g);
    payCost(g);
    expect(kind(g)).toBe('block');
    expect(g.power(eliz(g))).toBe(15000);
  });

  it('[Double Attack]: the unblocked hit on the Leader takes 2 Life (4 down to 2)', () => {
    const g = eg();
    attack(g, eliz(g), g.leader('p2'));
    yes(g);
    payCost(g);
    finish(g);
    expect(g.life('p2')).toBe(2);
  });

  it('without the effect it is a normal 1 damage hit at 5000', () => {
    const g = eg();
    attack(g, eliz(g), g.leader('p2'));
    no(g);
    expect(g.power(eliz(g))).toBe(5000);
    finish(g);
    expect(g.life('p2')).toBe(3);
    expect(cardsIn(g, 'p1', 'trash').length).toBe(20);
  });

  it('"during this battle": after the battle Elizabello is back to 5000', () => {
    const g = eg();
    attack(g, eliz(g), g.leader('p2'));
    yes(g);
    payCost(g);
    finish(g);
    expect(kind(g)).toBe('main');
    expect(g.power(eliz(g))).toBe(5000);
  });

  it('the +10000 matters: it K.O.s a rested 12000 Character (Xebec) that 5000 could not', () => {
    const g = eg({}, { characters: [rested(C.c10)] });
    attack(g, eliz(g), g.find('p2', 'characters', C.c10));
    yes(g);
    payCost(g);
    finish(g);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([]);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([C.c10]);
  });

  it('declining against the rested 12000 Character: nothing is K.O.’d', () => {
    const g = eg({}, { characters: [rested(C.c10)] });
    attack(g, eliz(g), g.find('p2', 'characters', C.c10));
    no(g);
    finish(g);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([C.c10]);
  });

  it('with 19 cards in the trash the cost cannot be paid: no Double Attack, no boost, 1 damage', () => {
    const g = eg({ trash: many(C.blue, 19) });
    attack(g, eliz(g), g.leader('p2'));
    // the engine may ask and offer no way to say yes; it must not give the boost
    if (kind(g) === 'optional' && !g.legal().some((a) => a.type === 'optional' && a.accept)) no(g);
    expect(kind(g)).toBe('block');
    expect(g.power(eliz(g))).toBe(5000);
    finish(g);
    expect(g.life('p2')).toBe(3);
    expect(cardsIn(g, 'p1', 'trash').length).toBe(19);
  });

  it('with 25 in the trash exactly 20 are returned: 5 stay in the trash', () => {
    const g = eg({ trash: many(C.blue, 25) });
    attack(g, eliz(g), g.leader('p2'));
    yes(g);
    payCost(g);
    expect(cardsIn(g, 'p1', 'trash').length).toBe(5);
    expect(cardsIn(g, 'p1', 'deck').length).toBe(35);
  });

  it('[Once Per Turn] is per card: two Elizabellos with 40 cards in trash can each use it once', () => {
    const g = eg({ characters: [ELIZ, ELIZ], trash: many(C.blue, 40) });
    attack(g, eliz(g, 0), g.leader('p2'));
    yes(g);
    payCost(g);
    finish(g);
    expect(cardsIn(g, 'p1', 'trash').length).toBe(20);
    attack(g, eliz(g, 1), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(true);
    yes(g);
    payCost(g);
    finish(g);
    expect(cardsIn(g, 'p1', 'trash').length).toBe(0);
    expect(g.life('p2')).toBe(0);
  });

  it('only [When Attacking]: playing or ending the turn with 20 trash cards returns nothing', () => {
    const g = eg();
    endTurn(g);
    expect(cardsIn(g, 'p1', 'trash').length).toBe(20);
    expect(count(g, 'p1', 'deck')).toBe(15);
  });
});
