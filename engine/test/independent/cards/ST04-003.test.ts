/**
 * ST04-003 Kaido (Character, Purple, cost 9, 10000, {Animal Kingdom Pirates}/{The Four Emperors}).
 * "[On Play] DON!! -5: K.O. up to 1 of your opponent's Characters with a cost of 6 or less. This
 * Character gains [Rush] during this turn."
 * Official Q&A (ledger Q57): Rush is gained even if there is no Character to K.O. ("up to").
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  canAttackAny,
  chars,
  choose,
  chooseNone,
  decline,
  donDeckSize,
  donField,
  kind,
  offered,
  payDon,
  playFromHand,
  pos,
  settleChooses,
  trash,
  VN,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST04-003';

/** Play Kaido; answer the optional DON!! -5 with `say`; stops at the K.O. choice. */
function play(p2chars: string[], say: 'yes' | 'no' = 'yes') {
  const g = pos({ hand: [U] }, { characters: p2chars });
  playFromHand(g, U);
  if (kind(g) === 'optional') (say === 'yes' ? accept : decline)(g);
  if (say === 'yes') payDon(g, 5);
  return g;
}

describe('ST04-003 Kaido', () => {
  it('DON!! -5: five DON!! go back to the DON!! deck (10 on the field -> 5)', () => {
    const g = play([VN.c3]);
    settleChooses(g);
    expect(donField(g, 'p1')).toBe(5);
    expect(donDeckSize(g, 'p1')).toBe(5);
  });

  it('offers opponent Characters with cost 6 or less (6 is the boundary), not cost 7', () => {
    const g = play([VN.c6, VN.c7, VN.c1]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c6].sort());
  });

  it('K.O.s the chosen Character: it goes to the opponent’s trash', () => {
    const g = play([VN.c6, VN.c1]);
    choose(g, [at(g, 'p2', 'characters', VN.c6)]);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(trash(g, 'p2')).toEqual([VN.c6]);
  });

  it('K.O.s only 1 Character even if several qualify', () => {
    const g = play([VN.c3, VN.c4, VN.c5]);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('gains [Rush]: Kaido can attack the turn he is played', () => {
    const g = play([VN.c3]);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it('(Q57) "up to 1": with nothing chosen (or no target) [Rush] is still gained', () => {
    const g = play([VN.c3]);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it('(Q57) no opponent Characters at all: [Rush] is still gained', () => {
    const g = play([]);
    settleChooses(g);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it('only the opponent’s Characters are targets, not mine', () => {
    const g = pos({ hand: [U], characters: [VN.c2] }, { characters: [VN.c3] });
    playFromHand(g, U);
    if (kind(g) === 'optional') accept(g);
    payDon(g, 5);
    expect(offered(g)).toEqual([VN.c3]);
  });

  it('the DON!! -5 is an optional cost: declining it K.O.s nothing and gives no [Rush]', () => {
    const g = play([VN.c3], 'no');
    settleChooses(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(donDeckSize(g, 'p1')).toBe(0);
    expect(canAttackAny(g, at(g, 'p1', 'characters', U))).toBe(false);
  });
});
