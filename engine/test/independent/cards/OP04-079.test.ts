/**
 * OP04-079 Orlumbus (Black Character, cost 4, 5000, Counter +1000, {Dressrosa}{Yonta Maria Fleet}).
 * "[Activate:Main] [Once Per Turn] Give up to 1 of your opponent's Characters -4 cost during this turn
 *  and trash 2 cards from the top of your deck. Then, K.O. 1 of your {Dressrosa} type Characters."
 * Official Q&A (OP-04): the K.O. cannot be declined even if Orlumbus is your only Character; the trash
 * 2 cannot be declined; a Character with "cannot be K.O.'d by effects" may be chosen and is not K.O.'d.
 * Scenery: OP01-076 Bellamy (Dressrosa, cost 2), OP01-023 Marco (not Dressrosa, cost 3), OP02-006
 * Kingdew (cost 5), OP04-082 Kyros (Dressrosa, cost 3, rests the Leader instead of being K.O.'d).
 */
import { describe, expect, it } from 'vitest';
import { endTurn } from '../helpers.ts';
import {
  abilities,
  canActivate,
  chars,
  choiceCards,
  choose,
  deck,
  drive,
  kind,
  mine,
  trash,
  V,
  X,
} from './helpers-op04-ind-g4.ts';
import { act } from '../helpers.ts';

const ME = 'OP04-079';

function start(others: string[], oppChars: string[] = [V.c5], p1: object = {}) {
  return mine({ characters: [ME, ...others], ...p1 }, { characters: oppChars });
}

function go(g: ReturnType<typeof start>, want: string[] = []) {
  const me = g.find('p1', 'characters', ME);
  act(g, { type: 'activate', card: me, ability: abilities(g, me)[0]! });
  drive(g, 'p1', { want });
}

describe('OP04-079 Orlumbus: [Activate:Main] [Once Per Turn] -4 cost, trash 2 from the deck, K.O. a Dressrosa Character of yours', () => {
  it('gives the chosen opponent Character -4 cost (5 becomes 1)', () => {
    const g = start([X.bellamy]);
    const opp = g.find('p2', 'characters', V.c5);
    go(g, [opp, g.find('p1', 'characters', X.bellamy)]);
    expect(g.card(opp).cost).toBe(1);
  });

  it('trashes 2 cards from the top of my deck', () => {
    const g = start([X.bellamy]);
    go(g, [g.find('p2', 'characters', V.c5), g.find('p1', 'characters', X.bellamy)]);
    expect(deck(g)).toHaveLength(13);
    expect(trash(g).filter((c) => c === V.gordon)).toHaveLength(2);
  });

  it('K.O.s the chosen {Dressrosa} Character of mine', () => {
    const g = start([X.bellamy]);
    go(g, [g.find('p2', 'characters', V.c5), g.find('p1', 'characters', X.bellamy)]);
    expect(chars(g)).toEqual([ME]);
    expect(trash(g)).toContain(X.bellamy);
  });

  it('only {Dressrosa} Characters are offered for the K.O.: Marco (not Dressrosa) is not; Orlumbus itself is', () => {
    const g = start([X.bellamy, V.c3]);
    const me = g.find('p1', 'characters', ME);
    act(g, { type: 'activate', card: me, ability: abilities(g, me)[0]! });
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)], stopAtTarget: true });
    choose(g, [g.find('p2', 'characters', V.c5)]);
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([ME, X.bellamy].sort());
  });

  it("Q&A: if Orlumbus is my only Character, the K.O. cannot be skipped: Orlumbus is K.O.'d", () => {
    const g = start([]);
    go(g, [g.find('p2', 'characters', V.c5)]);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toContain(ME);
  });

  it('Q&A: the trash 2 cannot be declined; it happens even when no opponent Character is chosen ("up to 1")', () => {
    const g = start([X.bellamy]);
    go(g, [g.find('p1', 'characters', X.bellamy)]);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
    expect(deck(g)).toHaveLength(13);
    expect(chars(g)).toEqual([ME]);
  });

  it('[Once Per Turn]: after one use it cannot be activated again this turn', () => {
    const g = start([X.bellamy, X.gilly]);
    go(g, [g.find('p2', 'characters', V.c5), g.find('p1', 'characters', X.bellamy)]);
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('"during this turn": the -4 cost is gone once the turn has ended', () => {
    const g = start([X.bellamy]);
    const opp = g.find('p2', 'characters', V.c5);
    go(g, [opp, g.find('p1', 'characters', X.bellamy)]);
    endTurn(g);
    expect(g.card(opp).cost).toBe(5);
  });

  it('Q&A: a protected Character may be chosen for the K.O.: Kyros rests my Leader and stays', () => {
    const g = start(['OP04-082']);
    go(g, [g.find('p2', 'characters', V.c5), g.find('p1', 'characters', 'OP04-082')]);
    expect(chars(g).sort()).toEqual([ME, 'OP04-082'].sort());
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });
});
