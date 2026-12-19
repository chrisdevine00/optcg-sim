/**
 * OP04-091 Leo (Black Character, cost 1, 2000, Counter +1000, {Dressrosa}{The Tontattas}).
 * "[On Play] You may rest your 1 Leader: If your Leader has the [Dressrosa] type, K.O. up to 1 of your
 *  opponent's Characters with a cost of 1 or less. Then, trash 2 cards from the top of your deck."
 * Official Q&A (OP-04): the trash 2 cannot be skipped.
 * Scenery: ST13-001 Sabo (Dressrosa Leader), ST04-001 Kaido (non-Dressrosa Leader), OP02-060 Mohji
 * (cost 1), OP01-012 Sai (cost 2).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  accept,
  chars,
  choiceCards,
  choose,
  chooseNone,
  decline,
  deck,
  drive,
  kind,
  LD,
  mine,
  offered,
  trash,
  V,
} from './helpers-op04-ind-g4.ts';

const ME = 'OP04-091';

function played(leader: string, oppChars: string[] = [V.c1, V.c2], p1: object = {}) {
  const g = mine({ hand: [ME], ...p1 }, { characters: oppChars }, leader);
  play(g, g.find('p1', 'hand', ME));
  return g;
}

describe('OP04-091 Leo: [On Play] rest your Leader: Dressrosa Leader: K.O. cost 1 or less, trash 2', () => {
  it('rests the Leader, K.O.s a cost 1 Character and trashes 2 cards from the deck', () => {
    const g = played(LD.sabo);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toEqual([V.c2]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(deck(g)).toHaveLength(13);
    expect(trash(g).filter((c) => c === V.gordon)).toHaveLength(2);
  });

  it('only cost 1 or less is offered (cost 2 is not)', () => {
    const g = played(LD.sabo);
    accept(g);
    expect(choiceCards(g)).toEqual([V.c1]);
  });

  it('declining the rest ("may"): nothing is K.O.\'d, nothing trashed, Leader stays active', () => {
    const g = played(LD.sabo);
    decline(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(deck(g)).toHaveLength(15);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it("a Leader without [Dressrosa] (Kaido): even after resting it, no Character is K.O.'d", () => {
    const g = played(LD.kaido);
    if (offered(g, 'p1')) accept(g);
    if (kind(g) === 'choose') drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('Q&A: the trash 2 cannot be skipped; it happens even if I choose no Character ("up to 1")', () => {
    const g = played(LD.sabo);
    accept(g);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(deck(g)).toHaveLength(13);
  });

  it('"up to 1": only one of two cost-1 Characters is K.O.\'d', () => {
    const g = played(LD.sabo, [V.c1, V.komachiyo]);
    accept(g);
    drive(g, 'p1', {
      want: [g.find('p2', 'characters', V.c1), g.find('p2', 'characters', V.komachiyo)],
    });
    expect(chars(g, 'p2')).toHaveLength(1);
  });

  it('a rested Leader cannot pay "rest your Leader": no K.O. and no trash', () => {
    const g = played(LD.sabo, [V.c1, V.c2], { leader: { card: LD.sabo, rested: true } });
    if (offered(g, 'p1')) drive(g, 'p1', { yes: false });
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(deck(g)).toHaveLength(15);
  });

  it('the Dressrosa check uses my Leader: the Rebecca Leader (Dressrosa) works too', () => {
    const g = played(LD.rebecca);
    accept(g);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toEqual([V.c2]);
  });

  it('with no opposing Character the trash 2 still happens', () => {
    const g = played(LD.sabo, []);
    accept(g);
    if (kind(g) === 'choose') drive(g, 'p1');
    expect(deck(g)).toHaveLength(13);
  });
});
