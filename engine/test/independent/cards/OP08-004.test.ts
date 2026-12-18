/**
 * OP08-004 Kuromarimo (Character, Red, cost 4, 5000, Counter +1000, type Drum Kingdom).
 *
 * Card text (cards/data):
 *   "[On Play] If you have [Chess], K.O. up to 1 of your opponent's Characters with 3000 power or less."
 *
 * Rules: "you have [Chess]" means a Character named exactly [Chess] on my field (CR 2-1-2); a Chess
 * in hand or trash does not count; "up to 1" (CR 8-4-4-1); "3000 power or less" is inclusive and
 * reads current power. Text after a failed "if" does not resolve (CR 8-3-3).
 * Scenery: OP08-005 Chess (Red, cost 3, 3000; its [On Play] is declined), OP08-009 Maria (Drum
 * Kingdom, no text).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import { board, myTurn, RED, SC, side, trash } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';

const KURO = 'OP08-004';
const CHESS = 'OP08-005';

// Opposing power: Komachiyo 3000, Sai 4000, Marco 5000.
function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, RED, {
      hand: [KURO],
      characters: [CHESS],
      costArea: { active: 4, rested: 0 },
      ...p1,
    }),
    side(SC.crocodile, 'OP02-060', { characters: [SC.komachiyo, SC.sai, SC.marco], ...p2 }),
  );
  play(g, g.find('p1', 'hand', KURO));
  return g;
}

describe('OP08-004 Kuromarimo: [On Play] if you have [Chess], K.O. up to 1 opposing Character with 3000 power or less', () => {
  it('happy path: with Chess on the field a 3000-power Character is K.O.’d', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', SC.komachiyo)]);
    expect(trash(g, 'p2')).toEqual([SC.komachiyo]);
    expect(board(g, 'p2')).toEqual([SC.sai, SC.marco]);
  });

  it('"3000 or less" is inclusive and nothing stronger is offered (4000, 5000 are not)', () => {
    const g = game();
    expect(choiceCards(g)).toEqual([SC.komachiyo]);
    chooseNone(g);
  });

  it('the Characters offered are the opponent’s only: my Chess (3000) is not offered', () => {
    const g = game();
    expect(choiceCards(g)).not.toContain(CHESS);
    chooseNone(g);
  });

  it('"up to 1": choosing none K.O.s nothing', () => {
    const g = game();
    chooseNone(g);
    expect(board(g, 'p2')).toHaveLength(3);
  });

  it('only one Character is K.O.’d even when two have 3000 power or less', () => {
    const g = game({}, { characters: [SC.komachiyo, SC.karoo] });
    choose(g, [g.find('p2', 'characters', SC.komachiyo)]);
    expect(trash(g, 'p2')).toEqual([SC.komachiyo]);
    expect(kind(g)).toBe('main');
  });

  it('without a Chess the effect does nothing', () => {
    const g = game({ characters: [SC.maria] });
    expect(kind(g)).toBe('main');
    expect(board(g, 'p2')).toHaveLength(3);
  });

  it('a Chess in hand or in the trash does not count as having [Chess]', () => {
    const g = game({ characters: [SC.maria], hand: [KURO, CHESS], trash: [CHESS] });
    expect(kind(g)).toBe('main');
    expect(board(g, 'p2')).toHaveLength(3);
  });

  it('the name is exact: a Drum Kingdom Character with another name does not satisfy it', () => {
    const g = game({ characters: [SC.maria, SC.musshuru] });
    expect(kind(g)).toBe('main');
    expect(board(g, 'p2')).toHaveLength(3);
  });

  it('a 4000-power Character is above the limit and is not offered', () => {
    const g = game({}, { characters: [SC.sai, SC.komachiyo] });
    expect(choiceCards(g)).not.toContain(SC.sai);
    chooseNone(g);
  });
});
