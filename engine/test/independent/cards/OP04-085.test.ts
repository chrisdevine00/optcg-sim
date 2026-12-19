/**
 * OP04-085 Suleiman (Black Character, cost 3, 4000, Counter +1000, {Dressrosa}).
 * "[On Play] [When Attacking] If your Leader has the [Dressrosa] type, give up to 1 of your opponent's
 *  Characters -2 cost during this turn. Then, trash 1 card from the top of your deck."
 * Official Q&A (OP-04): the trash cannot be skipped.
 * Scenery: ST13-001 Sabo (Dressrosa Leader), ST04-001 Kaido (non-Dressrosa Leader), vanilla OP02-006
 * Kingdew (cost 5), OP01-012 Sai (cost 2).
 */
import { describe, expect, it } from 'vitest';
import { attack, endTurn, play } from '../helpers.ts';
import {
  choose,
  chooseNone,
  deck,
  drive,
  kind,
  LD,
  mine,
  trash,
  V,
} from './helpers-op04-ind-g4.ts';

const ME = 'OP04-085';

function played(leader: string, oppChars: string[] = [V.c5]) {
  const g = mine({ hand: [ME] }, { characters: oppChars }, leader);
  play(g, g.find('p1', 'hand', ME));
  return g;
}

function attacking(leader: string, oppChars: string[] = [V.c5]) {
  const g = mine({ characters: [ME] }, { characters: oppChars }, leader);
  attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
  return g;
}

describe('OP04-085 Suleiman: [On Play] [When Attacking] Dressrosa Leader: -2 cost, then trash 1 from the deck', () => {
  it('[On Play]: gives the chosen opponent Character -2 cost (5 becomes 3) and trashes 1 card from my deck', () => {
    const g = played(LD.sabo);
    const opp = g.find('p2', 'characters', V.c5);
    choose(g, [opp]);
    expect(g.card(opp).cost).toBe(3);
    expect(deck(g)).toHaveLength(14);
    expect(trash(g).filter((c) => c === V.gordon)).toHaveLength(1);
  });

  it('[When Attacking]: the same effect when Suleiman attacks', () => {
    const g = attacking(LD.sabo);
    const opp = g.find('p2', 'characters', V.c5);
    choose(g, [opp]);
    expect(g.card(opp).cost).toBe(3);
    expect(deck(g)).toHaveLength(14);
  });

  it('a Leader without the [Dressrosa] type (Kaido): no cost change on play', () => {
    const g = played(LD.kaido);
    if (kind(g) === 'choose') drive(g, 'p1');
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
  });

  it('a Leader without the [Dressrosa] type: no cost change when attacking', () => {
    const g = attacking(LD.kaido);
    if (kind(g) === 'choose') drive(g, 'p1');
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
  });

  it('the condition covers the whole effect: with a non-Dressrosa Leader no card is trashed', () => {
    const g = played(LD.kaido);
    if (kind(g) === 'choose') drive(g, 'p1');
    expect(deck(g)).toHaveLength(15);
  });

  it('Q&A: the trash cannot be skipped; it happens even when "up to 1" chooses no Character', () => {
    const g = played(LD.sabo);
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
    expect(deck(g)).toHaveLength(14);
  });

  it('"during this turn": the opponent Character is back to cost 5 after the turn', () => {
    const g = played(LD.sabo);
    const opp = g.find('p2', 'characters', V.c5);
    choose(g, [opp]);
    endTurn(g);
    expect(g.card(opp).cost).toBe(5);
  });

  it('"up to 1": with two opposing Characters only one gets -2', () => {
    const g = played(LD.sabo, [V.c5, V.c4]);
    choose(g, [g.find('p2', 'characters', V.c5)]);
    drive(g, 'p1');
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(4);
  });

  it('with no opposing Characters the trash still happens', () => {
    const g = played(LD.sabo, []);
    if (kind(g) === 'choose') drive(g, 'p1');
    expect(deck(g)).toHaveLength(14);
  });
});
