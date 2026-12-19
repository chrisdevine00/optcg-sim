/**
 * OP08-005 Chess (Character, Red, cost 3, 3000, Counter +1000, type Drum Kingdom).
 *
 * Card text (cards/data):
 *   "[On Play] Give up to 1 of your opponent's Characters −2000 power during this turn. Then, if you
 *    don't have [Kuromarimo], play up to 1 [Kuromarimo] from your hand."
 *
 * Rules: "up to 1" (CR 8-4-4-1); "during this turn" ends with the turn; "if you don't have
 * [Kuromarimo]" is read after the first part, on my Character area (exact name, CR 2-1-2); a card
 * played by an effect is not paid for (CR 8-4-2?). OP08-004 Kuromarimo (Red, cost 4, 5000): its own
 * [On Play] K.O.s a Character with 3000 power or less if I have [Chess].
 */
import { describe, expect, it } from 'vitest';
import { endTurn, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, donOf, kind } from './kit.ts';
import { board, hand, myTurn, RED, SC, side, trash } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const CHESS = 'OP08-005';
const KURO = 'OP08-004';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, RED, {
      hand: [CHESS, KURO],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    // power: Marco 5000, Sai 4000
    side(SC.crocodile, 'OP02-060', { characters: [SC.marco, SC.sai], ...p2 }),
  );
  play(g, g.find('p1', 'hand', CHESS));
  return g;
}

const o = (g: TestGame, c: string) => g.find('p2', 'characters', c);

describe('OP08-005 Chess: [On Play] −2000, then if you don’t have [Kuromarimo], play one from hand', () => {
  it('−2000: an opposing Character loses 2000 power', () => {
    const g = game();
    choose(g, [o(g, SC.marco)]);
    expect(g.power(o(g, SC.marco))).toBe(3000);
    expect(g.power(o(g, SC.sai))).toBe(4000);
  });

  it('"during this turn": the −2000 is gone after the turn', () => {
    const g = game({ hand: [CHESS] });
    choose(g, [o(g, SC.marco)]);
    // an empty "play up to 1 from hand" pick over the hidden hand is still asked (ADR 0005)
    if (kind(g) === 'choose') chooseNone(g);
    endTurn(g);
    expect(g.power(o(g, SC.marco))).toBe(5000);
  });

  it('then, with no Kuromarimo on my field, a Kuromarimo is played from hand without paying its cost', () => {
    const g = game();
    choose(g, [o(g, SC.marco)]);
    choose(g, [g.find('p1', 'hand', KURO)]);
    expect(board(g, 'p1')).toEqual([CHESS, KURO]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
  });

  it('only a card named [Kuromarimo] can be played: another Character in hand is not offered', () => {
    const g = game({ hand: [CHESS, KURO, SC.maria, SC.sai] });
    chooseNone(g);
    expect(choiceCards(g)).toEqual([KURO]);
    chooseNone(g);
  });

  it('"if you don’t have [Kuromarimo]": with one already on my field nothing is played', () => {
    const g = game({ characters: [KURO] });
    choose(g, [o(g, SC.marco)]);
    expect(board(g, 'p1')).toEqual([KURO, CHESS]);
    expect(hand(g, 'p1')).toEqual([KURO]);
    expect(kind(g)).toBe('main');
  });

  it('"up to 1": the Kuromarimo play may be declined', () => {
    const g = game();
    choose(g, [o(g, SC.marco)]);
    chooseNone(g);
    expect(board(g, 'p1')).toEqual([CHESS]);
    expect(hand(g, 'p1')).toEqual([KURO]);
  });

  it('with no Kuromarimo in hand nothing is played and the effect ends', () => {
    const g = game({ hand: [CHESS] });
    choose(g, [o(g, SC.marco)]);
    if (kind(g) === 'choose') {
      expect(choiceCards(g)).toEqual([]);
      chooseNone(g);
    }
    expect(kind(g)).toBe('main');
    expect(board(g, 'p1')).toEqual([CHESS]);
  });

  it('the played Kuromarimo finds this Chess on the field: its [On Play] K.O.s a Character with 3000 power or less (after the −2000)', () => {
    const g = game();
    choose(g, [o(g, SC.sai)]);
    choose(g, [g.find('p1', 'hand', KURO)]);
    // Sai 4000 - 2000 = 2000 now: Kuromarimo's K.O. can take it
    expect(choiceCards(g)).toEqual([SC.sai]);
    choose(g, [o(g, SC.sai)]);
    expect(trash(g, 'p2')).toEqual([SC.sai]);
  });

  it('the −2000 target may be skipped ("up to 1") and the opposing board is then untouched', () => {
    const g = game({ hand: [CHESS] });
    chooseNone(g);
    expect(g.power(o(g, SC.marco))).toBe(5000);
  });
});
