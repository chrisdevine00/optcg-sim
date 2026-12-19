/** EB01-008 LittleOars Jr.. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  dec,
  decline,
  endCounter,
  expectDecision,
  hand,
  passBlock,
  pick,
  trash,
  V,
} from './helpers.ts';
import { EVENT, ids, koBy, mk, STAGE } from './helpers-eb01g1.ts';

const ID = 'EB01-008';

/** p2's turn: an effect of p2 K.O.s LittleOars. */
const start = (h: string[]) =>
  mk({ characters: [ID], hand: h }, { characters: [V.c5] }, { turn: 4, activePlayer: 'p2' });

describe('EB01-008 LittleOars Jr.', () => {
  it("would be K.O.'d by an effect: trashing an Event from hand instead keeps it on the field", () => {
    const g = start([EVENT, V.c1]);
    koBy(g, 'p1', ID, 'p2');
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', EVENT)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([EVENT]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('a Stage works too, and a Character card is not an allowed card (a lone Stage is taken without asking)', () => {
    const g = start([STAGE, V.c1]);
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    pick(g, [g.find('p1', 'hand', STAGE)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([STAGE]);
  });

  it('declining: it is K.O.d and the hand is untouched', () => {
    const g = start([EVENT]);
    koBy(g, 'p1', ID, 'p2');
    decline(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([EVENT]);
  });

  it('QA-EB01 EB01-008: with no Event or Stage in hand it cannot be used (the secret cost is offered with accept unavailable) and it is K.O.d', () => {
    const g = start([V.c1, V.c2]);
    koBy(g, 'p1', ID, 'p2');
    expectDecision(g, 'optional', 'p1');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
  });

  it('[Once Per Turn]: a second K.O. by an effect in the same turn is not replaced', () => {
    const g = start([EVENT, STAGE]);
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    pick(g, [g.find('p1', 'hand', EVENT)]);
    koBy(g, 'p1', ID, 'p2');
    expect(dec(g)?.kind).not.toBe('optional');
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('a battle K.O. is not "by an effect": no replacement is offered', () => {
    const g = mk(
      { characters: [{ card: ID, rested: true }], hand: [EVENT] },
      { characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', ID),
    });
    passBlock(g);
    endCounter(g);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });
});
