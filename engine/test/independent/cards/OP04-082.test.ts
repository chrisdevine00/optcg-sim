/**
 * OP04-082 Kyros (Black Character, cost 3, 5000, no Counter, {Dressrosa}).
 * "If this Character would be K.O.'d, you may rest your Leader or 1 [Corrida Coliseum] instead.
 *  [On Play] If your Leader is [Rebecca], K.O. up to 1 of your opponent's Characters with a cost of
 *  1 or less. Then, trash 1 card from the top of your deck."
 * Official Q&A (OP-04): the trash 1 cannot be skipped.
 * Scenery: OP04-039 Rebecca (Leader named Rebecca), ST04-001 Kaido (other Leader), OP04-096 Corrida
 * Coliseum (Stage), vanilla OP02-060 Mohji (cost 1), OP01-012 Sai (cost 2), OP02-006 Kingdew (7000).
 */
import { describe, expect, it } from 'vitest';
import { attack, passBlock, passCounter, play } from '../helpers.ts';
import {
  chars,
  choiceCards,
  choose,
  chooseNone,
  deck,
  drive,
  kind,
  LD,
  mine,
  theirs,
  trash,
  V,
  X,
} from './helpers-op04-ind-g4.ts';

const ME = 'OP04-082';

function onPlay(leader: string, oppChars: string[] = [V.c1, V.c2]) {
  const g = mine({ hand: [ME] }, { characters: oppChars }, leader);
  play(g, g.find('p1', 'hand', ME));
  return g;
}

function hit(p1: object, p2chars: string[] = [V.c5]) {
  const g = theirs(
    { characters: [{ card: ME, rested: true }], ...p1 },
    { characters: p2chars },
    LD.kaido,
  );
  attack(g, g.find('p2', 'characters', p2chars[0]!), g.find('p1', 'characters', ME));
  return g;
}

describe('OP04-082 Kyros', () => {
  it('[On Play] with a [Rebecca] Leader: K.O.s a cost 1 Character, then trashes 1 card from the deck', () => {
    const g = onPlay(LD.rebecca);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toEqual([V.c2]);
    expect(deck(g)).toHaveLength(14);
    expect(trash(g).filter((c) => c === V.gordon)).toHaveLength(1);
  });

  it('only cost 1 or less is offered (cost 2 is not)', () => {
    const g = onPlay(LD.rebecca);
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([V.c1]);
  });

  it("with a Leader that is not [Rebecca] (Dressrosa Sabo): nothing is K.O.'d", () => {
    const g = onPlay(LD.sabo);
    if (kind(g) === 'choose') drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('with a non-[Rebecca] Leader the whole effect is skipped, so no card is trashed either', () => {
    const g = onPlay(LD.kaido);
    if (kind(g) === 'choose') drive(g, 'p1');
    expect(deck(g)).toHaveLength(15);
  });

  it('Q&A: the trash 1 happens even when "up to 1" chooses no Character', () => {
    const g = onPlay(LD.rebecca);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(deck(g)).toHaveLength(14);
  });

  it("replacement: K.O.'d in battle, I rest my Leader instead and Kyros stays", () => {
    const g = hit({});
    passBlock(g);
    passCounter(g);
    drive(g, 'p1');
    expect(chars(g)).toEqual([ME]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('replacement is optional ("may"): declining lets Kyros be K.O.\'d and the Leader stays active', () => {
    const g = hit({});
    passBlock(g);
    passCounter(g);
    drive(g, 'p1', { yes: false });
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toContain(ME);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it("a rested Leader cannot be rested again: with no Coliseum, Kyros is K.O.'d", () => {
    const g = hit({ leader: { card: LD.kaido, rested: true } });
    passBlock(g);
    passCounter(g);
    drive(g, 'p1');
    expect(chars(g)).toEqual([]);
  });

  it('with a [Corrida Coliseum] Stage the Stage can be rested instead of the Leader', () => {
    const g = hit({ leader: { card: LD.kaido, rested: true }, stage: X.coliseum });
    passBlock(g);
    passCounter(g);
    drive(g, 'p1');
    expect(chars(g)).toEqual([ME]);
    expect(g.card(g.find('p1', 'stage', X.coliseum)).rested).toBe(true);
  });
});
