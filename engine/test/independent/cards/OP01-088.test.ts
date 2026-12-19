/**
 * OP01-088 Desert Spada (Blue Event, cost 1, {Baroque Works}/{The Seven Warlords of the Sea}).
 * Card text: "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this
 * battle. Then, look at 3 cards from the top of your deck and place them at the top or bottom of the
 * deck in any order."
 * Q&A: usable with 2 or fewer cards in the deck; the 3 cards go together to the top or the bottom.
 */
import { describe, expect, it } from 'vitest';
import { isLegal } from '../helpers.ts';
import {
  act,
  at,
  C4,
  choices,
  choose,
  chooseNone,
  deck,
  hand,
  kind,
  orderAny,
  placeAt,
  pos,
  restedDon,
  toCounterStep,
  trash,
  useCounter,
  VN,
} from './helpers-op01-ind-g4.ts';

const E = C4.spada;
const D = [VN.c2, VN.c3, VN.c4, VN.c5, VN.c6];

function step(d: string[] = D, atk: string = VN.c4) {
  const g = pos({ hand: [E], deck: d, characters: [VN.c2] }, { characters: [atk] }, 'p2');
  toCounterStep(g, atk);
  return g;
}
const use = (g: ReturnType<typeof step>) => useCounter(g, at(g, 'p1', 'hand', E), g.leader('p1'));
const close = (g: ReturnType<typeof step>) => {
  act(g, { type: 'endCounter' });
  for (let i = 0; i < 4 && kind(g) === 'trigger'; i++) act(g, { type: 'trigger', activate: false });
};

describe('OP01-088 Desert Spada', () => {
  it('+2000 on my Leader: 7000 beats a 6000 attacker, so no damage', () => {
    const g = step();
    use(g);
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    placeAt(g, 'top');
    orderAny(g);
    close(g);
    expect(g.life('p1')).toBe(3);
  });

  it('the Leader or a Character may be chosen; no other card is offered', () => {
    const g = step();
    use(g);
    expect(choices(g).sort()).toEqual([g.leader('p1'), at(g, 'p1', 'characters', VN.c2)].sort());
  });

  it('+2000 is only enough to tie a 7000 attacker: the Leader takes damage at 7000 vs 7000', () => {
    const g = step(D, VN.c5);
    use(g);
    choose(g, [g.leader('p1')]);
    placeAt(g, 'top');
    orderAny(g);
    close(g);
    expect(g.life('p1')).toBe(2);
  });

  it('looks at 3 cards and places all 3 at the bottom: the 4th card becomes the top', () => {
    const g = step();
    use(g);
    choose(g, [g.leader('p1')]);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(deck(g).slice(0, 2)).toEqual([D[3], D[4]]);
    expect(deck(g).slice(2).sort()).toEqual(D.slice(0, 3).sort());
  });

  it('all 3 on top: the same 3 cards stay on top and the 4th and 5th follow', () => {
    const g = step();
    use(g);
    choose(g, [g.leader('p1')]);
    placeAt(g, 'top');
    orderAny(g);
    expect(deck(g).slice(0, 3).sort()).toEqual(D.slice(0, 3).sort());
    expect(deck(g).slice(3)).toEqual([D[3], D[4]]);
  });

  it('(Q&A) usable with 2 cards in the deck: those 2 are placed', () => {
    const g = step([VN.c2, VN.c3]);
    use(g);
    choose(g, [g.leader('p1')]);
    placeAt(g, 'bottom');
    orderAny(g);
    expect(deck(g).sort()).toEqual([VN.c2, VN.c3].sort());
  });

  it('"up to 1": with no power target chosen the deck look still happens', () => {
    const g = step();
    use(g);
    chooseNone(g);
    expect(kind(g)).toBe('choose');
    placeAt(g, 'bottom');
    orderAny(g);
    expect(deck(g)[0]).toBe(D[3]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('nothing is drawn or added to the hand', () => {
    const g = step();
    use(g);
    choose(g, [g.leader('p1')]);
    placeAt(g, 'top');
    orderAny(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('costs 1 DON!! and the Event goes to the trash', () => {
    const g = step();
    use(g);
    expect(restedDon(g, 'p1')).toBe(1);
    expect(trash(g, 'p1')).toEqual([E]);
  });

  it('cannot be played from the hand in my own Main Phase', () => {
    const g = pos({ hand: [E] });
    expect(isLegal(g, { type: 'playCard', card: at(g, 'p1', 'hand', E) })).toBe(false);
  });
});
