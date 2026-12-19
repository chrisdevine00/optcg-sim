/**
 * OP03-093 Wanze (Black Character, cost 2, 4000, no Counter, {CP7}).
 * "[On Play] You may trash 1 card from your hand: If your Leader's type includes "CP", K.O. up to 1
 * of your opponent's Characters with a cost of 1 or less."
 * Leaders: OP07-079 Rob Lucci {CP0} (CP), ST04-001 Kaido (not CP).
 * Scenery (red vanillas): Mohji-like cost 1 (OP01-010 Komachiyo), Sai cost 2.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  drive,
  hand,
  kind,
  LD3,
  mine,
  trash,
  V,
  offeredCards,
} from './helpers-op03-ind-g4.ts';

const WANZE = 'OP03-093';

function game(p2chars: string[], leader: string = LD3.cp0, handExtra: string[] = [V.c4]) {
  const g = mine({ hand: [WANZE, ...handExtra] }, { characters: p2chars }, leader);
  play(g, g.find('p1', 'hand', WANZE));
  return g;
}

describe('OP03-093 Wanze: [On Play] trash 1 card from hand: CP Leader, K.O. cost 1 or less', () => {
  it('trashes the chosen card and K.O.s a cost-1 Character (the boundary)', () => {
    const g = game([V.komachiyo, V.c2]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.komachiyo)] });
    expect(chars(g, 'p2')).toEqual([V.c2]);
    expect(trash(g)).toEqual([V.c4]);
    expect(hand(g)).toEqual([]);
  });

  it('a cost-2 Character is not a legal target: only the cost-1 one is offered', () => {
    const g = game([V.komachiyo, V.c2]);
    drive(g, 'p1', { stopAtTarget: true });
    expect(offeredCards(g)).toEqual([V.komachiyo]);
  });

  it('I choose which card to trash (2 candidates in hand)', () => {
    const g = game([V.komachiyo], LD3.cp0, [V.c4, V.c5]);
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c5), g.find('p2', 'characters', V.komachiyo)] });
    expect(trash(g)).toEqual([V.c5]);
    expect(hand(g)).toEqual([V.c4]);
  });

  it('a Leader whose type does not include "CP" (Kaido): the card is trashed but nothing is K.O.d', () => {
    const g = game([V.komachiyo], LD3.kaido);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.komachiyo]);
    expect(trash(g)).toEqual([V.c4]);
  });

  it('"You may": declining keeps the card in hand and K.O.s nothing', () => {
    const g = game([V.komachiyo]);
    drive(g, 'p1', { yes: false });
    expect(hand(g)).toEqual([V.c4]);
    expect(chars(g, 'p2')).toEqual([V.komachiyo]);
    expect(kind(g)).toBe('main');
  });

  it('with an empty hand the cost cannot be paid: nothing is K.O.d', () => {
    const g = game([V.komachiyo], LD3.cp0, []);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.komachiyo]);
    expect(trash(g)).toEqual([]);
  });

  it('"up to 1": paying the cost and choosing no target K.O.s nothing', () => {
    const g = game([V.komachiyo]);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.komachiyo]);
    expect(trash(g)).toEqual([V.c4]);
  });

  it('only 1 Character is K.O.d with two cost-1 targets', () => {
    const g = game([V.komachiyo, V.sunny]);
    drive(g, 'p1', {
      want: [g.find('p2', 'characters', V.komachiyo), g.find('p2', 'characters', V.sunny)],
    });
    expect(chars(g, 'p2')).toHaveLength(1);
  });

  it('the cost is 1 card of any kind (a Character, an Event or a Stage can be trashed)', () => {
    const g = game([V.komachiyo], LD3.cp0, ['OP03-095']);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.komachiyo)] });
    expect(trash(g)).toEqual(['OP03-095']);
    expect(chars(g, 'p2')).toEqual([]);
  });
});
