/**
 * OP08-118 Silvers Rayleigh (Character, Red, cost 8, 8000, no Counter, type Former Roger Pirates).
 *
 * Card text (cards/data lose the minus signs; the official Q&A prints them, QA-OP08 Q25):
 *   "[On Play] Select up to 2 of your opponent's Characters, and give 1 Character -3000 power and the
 *    other -2000 power until the end of your opponent's next turn. Then, K.O. up to 1 of your
 *    opponent's Characters with 3000 power or less."
 *
 * Rules: the power changes last until the end of the opponent's next turn, so they are still on
 * during that turn and gone after it (CR 8-?? duration); "up to" (CR 8-4-4-1); the K.O. reads power
 * when it resolves, so a Character just reduced to 3000 or less is a legal target. QA-OP08 Q25: the
 * three Characters (-3000, -2000, K.O.) may all be different cards. Owner (2026-12-21): a single
 * selected Character always gets -3000; selecting none for -3000 skips the -2000.
 */
import { describe, expect, it } from 'vitest';
import { endTurn, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import { board, myTurn, RED, SC, side, trash } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const RAY = 'OP08-118';
const BLUE = 'OP02-060';

// Opposing Characters (power): Thatch 8000, Hajrudin 6000, Marco 5000, Sai 4000, Komachiyo 3000.
function game(p2: Partial<PlayerSpec> = {}, p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, RED, { hand: [RAY], costArea: { active: 8, rested: 0 }, ...p1 }),
    side(SC.crocodile, BLUE, {
      characters: [SC.thatch, SC.hajrudin, SC.marco, SC.sai, SC.komachiyo],
      ...p2,
    }),
  );
  play(g, g.find('p1', 'hand', RAY));
  return g;
}

const opp = (g: TestGame, c: string) => g.find('p2', 'characters', c);
const pw = (g: TestGame, c: string) => g.power(opp(g, c));

/** Select the -3000 target, then the -2000 target (the prompts come in that order). */
function select(g: TestGame, minus3: string, minus2: string): void {
  choose(g, [opp(g, minus3)]);
  choose(g, [opp(g, minus2)]);
}

describe('OP08-118 Silvers Rayleigh: [On Play] -3000 and -2000 until the end of the opponent’s next turn, then K.O. power 3000 or less', () => {
  it('one selected Character gets -3000 and the other -2000', () => {
    const g = game();
    select(g, SC.thatch, SC.hajrudin);
    chooseNone(g);
    expect(pw(g, SC.thatch)).toBe(5000);
    expect(pw(g, SC.hajrudin)).toBe(4000);
    expect(pw(g, SC.marco)).toBe(5000);
  });

  it('only the opponent’s Characters can be selected (not Rayleigh or my other Characters)', () => {
    const g = game({}, { characters: [SC.sai] });
    expect(choiceCards(g)).toEqual([SC.thatch, SC.hajrudin, SC.marco, SC.sai, SC.komachiyo].sort());
    choose(g, [opp(g, SC.thatch)]);
    chooseNone(g);
    chooseNone(g);
  });

  it('owner (2026-12-21): selecting 0 for the -3000 skips the -2000; the K.O. is still offered', () => {
    const g = game();
    chooseNone(g);
    // the next prompt is the K.O. (only Komachiyo is at 3000 or less), not a -2000 selection
    expect(choiceCards(g)).toEqual([SC.komachiyo]);
    choose(g, [opp(g, SC.komachiyo)]);
    expect(trash(g, 'p2')).toEqual([SC.komachiyo]);
    expect(pw(g, SC.thatch)).toBe(8000);
    expect(pw(g, SC.marco)).toBe(5000);
  });

  it('owner (2026-12-21): a lone opposing Character can only get -3000', () => {
    const g = game({ characters: [SC.marco] });
    chooseNone(g);
    expect(kind(g)).toBe('main');
    expect(pw(g, SC.marco)).toBe(5000);
  });

  it('the same Character cannot get both: the second selection does not offer the first', () => {
    const g = game();
    choose(g, [opp(g, SC.thatch)]);
    expect(choiceCards(g)).not.toContain(SC.thatch);
    chooseNone(g);
    chooseNone(g);
  });

  it('duration: still reduced during the opponent’s next turn, restored once that turn ends', () => {
    const g = game();
    select(g, SC.thatch, SC.hajrudin);
    chooseNone(g);
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(pw(g, SC.thatch)).toBe(5000);
    expect(pw(g, SC.hajrudin)).toBe(4000);
    endTurn(g);
    expect(pw(g, SC.thatch)).toBe(8000);
    expect(pw(g, SC.hajrudin)).toBe(6000);
  });

  it('then: K.O. up to 1 Character with 3000 power or less; a Character with exactly 3000 qualifies', () => {
    const g = game();
    select(g, SC.thatch, SC.hajrudin);
    expect(choiceCards(g)).toEqual([SC.komachiyo]);
    choose(g, [opp(g, SC.komachiyo)]);
    expect(trash(g, 'p2')).toEqual([SC.komachiyo]);
  });

  it('the K.O. reads power after the reduction: Marco (5000) reduced by 2000 to 3000 can be K.O.’d', () => {
    const g = game();
    select(g, SC.sai, SC.marco);
    // Sai 4000 - 3000 = 1000, Marco 5000 - 2000 = 3000, Komachiyo 3000
    expect(choiceCards(g)).toEqual([SC.sai, SC.marco, SC.komachiyo].sort());
    choose(g, [opp(g, SC.marco)]);
    expect(board(g, 'p2')).not.toContain(SC.marco);
  });

  it('QA-OP08 Q25: three different Characters may be involved: -3000, -2000 and the K.O.', () => {
    const g = game();
    select(g, SC.thatch, SC.hajrudin);
    choose(g, [opp(g, SC.komachiyo)]);
    expect(pw(g, SC.thatch)).toBe(5000);
    expect(pw(g, SC.hajrudin)).toBe(4000);
    expect(board(g, 'p2')).toHaveLength(4);
    expect(trash(g, 'p2')).toEqual([SC.komachiyo]);
  });

  it('"up to 1": the K.O. may be skipped', () => {
    const g = game();
    select(g, SC.thatch, SC.hajrudin);
    chooseNone(g);
    expect(board(g, 'p2')).toHaveLength(5);
  });

  it('a Character above 3000 after the reduction is not a K.O. target (Sai 4000 - 0)', () => {
    const g = game();
    select(g, SC.thatch, SC.hajrudin);
    expect(choiceCards(g)).not.toContain(SC.sai);
    expect(choiceCards(g)).not.toContain(SC.marco);
    chooseNone(g);
  });
});
