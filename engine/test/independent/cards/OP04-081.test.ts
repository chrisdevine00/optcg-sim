/**
 * OP04-081 Cavendish (Black Character, cost 5, 6000, no Counter, {Beautiful Pirates}{Dressrosa}).
 * "[DON!! x1] This Character can also attack active Characters. [When Attacking] You may rest your
 *  Leader: K.O. up to 1 of your opponent's Characters with a cost of 1 or less. Then, trash 2 cards
 *  from the top of your deck."
 * Official Q&A (OP-04): the "trash 2 cards" cannot be skipped.
 * Scenery: vanilla OP02-060 Mohji (cost 1), OP01-012 Sai (cost 2), OP01-023 Marco (cost 3).
 */
import { describe, expect, it } from 'vitest';
import { act, attack } from '../helpers.ts';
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
  mine,
  offered,
  trash,
  V,
} from './helpers-op04-ind-g4.ts';
import { attackTargets } from '../helpers.ts';

const ME = 'OP04-081';

function start(oppChars: string[], p1: object = {}, don = 1) {
  return mine({ characters: [{ card: ME, don }], ...p1 }, { characters: oppChars });
}

function swing(g: ReturnType<typeof start>, target?: string) {
  attack(g, g.find('p1', 'characters', ME), target ?? g.leader('p2'));
}

describe('OP04-081 Cavendish: [DON!! x1] attacks active Characters; [When Attacking] rest Leader: K.O. cost 1 or less, trash 2', () => {
  it('[DON!! x1]: with 1 DON!! it can attack an active Character', () => {
    const g = start([V.c3]);
    expect(attackTargets(g, g.find('p1', 'characters', ME))).toContain(
      g.find('p2', 'characters', V.c3),
    );
  });

  it('without a DON!! given it can only attack the Leader', () => {
    const g = start([V.c3], {}, 0);
    expect(attackTargets(g, g.find('p1', 'characters', ME))).toEqual([g.leader('p2')]);
  });

  it('[When Attacking]: rests my Leader, K.O.s a cost 1 Character, then trashes 2 cards from my deck', () => {
    const g = start([V.c1, V.c3]);
    swing(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(trash(g, 'p2')).toEqual([V.c1]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(deck(g)).toHaveLength(13);
    expect(trash(g).filter((c) => c === V.gordon)).toHaveLength(2);
  });

  it('only cost 1 or less is offered: a cost 2 Character is not (boundary)', () => {
    const g = start([V.c1, V.c2, V.c3]);
    swing(g);
    accept(g);
    expect(choiceCards(g)).toEqual([V.c1]);
  });

  it('declining the Leader rest ("may"): no K.O. and no trash', () => {
    const g = start([V.c1]);
    swing(g);
    decline(g);
    expect(chars(g, 'p2')).toEqual([V.c1]);
    expect(deck(g)).toHaveLength(15);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('Q&A: the trash 2 cannot be skipped; it happens even if I choose no Character ("up to 1")', () => {
    const g = start([V.c1]);
    swing(g);
    accept(g);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([V.c1]);
    expect(deck(g)).toHaveLength(13);
  });

  it('"up to 1": only one Character is K.O.\'d when two cost-1 Characters are there', () => {
    const g = start([V.c1, V.komachiyo]);
    swing(g);
    accept(g);
    act(g, { type: 'pick', choice: g.find('p2', 'characters', V.c1) });
    drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(1);
  });

  it('a Leader that is already rested cannot pay "rest your Leader": no offer, nothing trashed', () => {
    const g = start([V.c1], { leader: { card: 'ST04-001', rested: true } });
    swing(g);
    if (offered(g, 'p1')) drive(g, 'p1', { yes: false });
    expect(chars(g, 'p2')).toEqual([V.c1]);
    expect(deck(g)).toHaveLength(15);
  });

  it('the effect works the same when attacking an active Character', () => {
    const g = start([V.c1, V.c3]);
    swing(g, g.find('p2', 'characters', V.c3));
    accept(g);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(kind(g)).not.toBe('main');
  });
});
