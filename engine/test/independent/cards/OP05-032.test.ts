/**
 * OP05-032 Pica (Character, Green, cost 4, 6000, Donquixote Pirates).
 *
 * Card text: "[End of Your Turn] (1): Set this Character as active. [Once Per Turn] If this Character
 * would be K.O.'d, you may rest up to 1 of your Characters with a cost of 3 or more other than
 * [Pica] instead."
 *
 * Q&A: a Character with cost 3+ that would be K.O.'d at the same time as Pica can be rested to
 * prevent Pica's K.O. (Yes).
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  attack,
  charsOf,
  choose,
  chooseIfOffered,
  choiceCards,
  decline,
  donOf,
  endTurn,
  isRested,
  kind,
  LD,
  mainEvent,
  mine,
  offered,
  passBlock,
  passCounter,
  payDonIfAsked,
  rested,
  side,
  theirTurn,
  trashOf,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-032';

describe('OP05-032 Pica: [End of Your Turn] (1): set this Character as active', () => {
  it('happy path: a rested Pica is set active at the end of my turn for 1 DON!!', () => {
    const g = mine(LD.kid, { characters: [rested(ME)] });
    const pica = g.find('p1', 'characters', ME);
    endTurn(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDonIfAsked(g, 1);
    expect(g.card(pica).rested).toBe(false);
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('declining leaves Pica rested and spends no DON!!', () => {
    const g = mine(LD.kid, { characters: [rested(ME)] });
    const pica = g.find('p1', 'characters', ME);
    endTurn(g);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(g.card(pica).rested).toBe(true);
    expect(donOf(g, 'p1').rested).toBe(0);
  });

  it('with no active DON!! the (1) cost cannot be paid: Pica stays rested', () => {
    const g = mine(LD.kid, { characters: [rested(ME)], costArea: { active: 0, rested: 10 } });
    const pica = g.find('p1', 'characters', ME);
    endTurn(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(g.card(pica).rested).toBe(true);
  });
});

/** p2's turn: p1's rested Pica (6000) is attacked by a 9000 Character. */
function koGame(
  p1chars: (string | { card: string; rested: boolean })[],
  oppChars: string[] = [V.c7],
): TestGame {
  return theirTurn(
    side(LD.kid, V.filler, { characters: p1chars }),
    side(LD.luffy, V.red, { characters: oppChars }),
  );
}
const hitPica = (g: TestGame, attackerNth = 0) => {
  attack(
    g,
    g.find('p2', 'characters', g.zone('p2', 'characters')[attackerNth]!.card),
    g.find('p1', 'characters', ME),
  );
  passBlock(g);
  passCounter(g);
};

describe('OP05-032 Pica: [Once Per Turn] K.O. replacement: rest a cost-3+ Character other than Pica', () => {
  it('happy path: Pica would be K.O.’d; rest my cost-3 Character instead and Pica survives', () => {
    const g = koGame([rested(ME), V.c3]);
    hitPica(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    chooseIfOffered(g, [g.find('p1', 'characters', V.c3)]);
    expect(charsOf(g)).toEqual([ME, V.c3].sort());
    expect(isRested(g, 'p1', V.c3)).toBe(true);
    expect(trashOf(g)).toEqual([]);
  });

  it('"you may": declining lets Pica be K.O.’d and rests nothing', () => {
    const g = koGame([rested(ME), V.c3]);
    hitPica(g);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(charsOf(g)).toEqual([V.c3]);
    expect(isRested(g, 'p1', V.c3)).toBe(false);
    expect(trashOf(g)).toEqual([ME]);
  });

  it('the Character to rest must have a cost of 3 or more: with a cost-2 and a cost-4 Character the cost-4 one is rested', () => {
    const g = koGame([rested(ME), V.c2, V.c4]);
    hitPica(g);
    accept(g);
    if (kind(g) === 'choose') expect(choiceCards(g)).toEqual([V.c4]);
    chooseIfOffered(g, [g.find('p1', 'characters', V.c4)]);
    expect(isRested(g, 'p1', V.c4)).toBe(true);
    expect(isRested(g, 'p1', V.c2)).toBe(false);
    expect(charsOf(g)).toContain(ME);
  });

  it('another [Pica] is not an allowed cost ("other than [Pica]"): only the cost-3 Character is rested', () => {
    const g = koGame([rested(ME), ME, V.c3]);
    hitPica(g);
    accept(g);
    if (kind(g) === 'choose') expect(choiceCards(g)).toEqual([V.c3]);
    chooseIfOffered(g, [g.find('p1', 'characters', V.c3)]);
    expect(isRested(g, 'p1', V.c3)).toBe(true);
    expect(g.zone('p1', 'characters').filter((c) => c.card === ME && c.rested)).toHaveLength(1);
  });

  it('two eligible Characters: I choose which one is rested', () => {
    const g = koGame([rested(ME), V.c3, V.c4]);
    hitPica(g);
    accept(g);
    expect(choiceCards(g)).toEqual([V.c3, V.c4].sort());
    choose(g, [g.find('p1', 'characters', V.c4)]);
    expect(isRested(g, 'p1', V.c4)).toBe(true);
    expect(isRested(g, 'p1', V.c3)).toBe(false);
  });

  it('with no eligible Character (only cost-2 and another Pica) it is not offered and Pica is K.O.’d', () => {
    const g = koGame([rested(ME), V.c2]);
    hitPica(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(charsOf(g)).toEqual([V.c2]);
    expect(trashOf(g)).toEqual([ME]);
  });

  it('[Once Per Turn]: used for the first K.O., the second K.O. of Pica the same turn is not replaced', () => {
    const g = koGame([rested(ME), V.c3, V.c4], [V.c7, V.c6]);
    hitPica(g);
    accept(g);
    chooseIfOffered(g, [g.find('p1', 'characters', V.c3)]);
    // Second attacker hits the still-rested Pica.
    attack(g, g.find('p2', 'characters', V.c6), g.find('p1', 'characters', ME));
    passBlock(g);
    passCounter(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(trashOf(g)).toEqual([ME]);
  });

  it('it replaces a K.O. by an opponent’s effect too (Rashomon K.O.s the rested Pica), resting my active cost-3 Character', () => {
    const g = theirTurn(
      side(LD.kid, V.filler, { characters: [rested(ME), V.c3] }),
      side(LD.luffy, V.red, { hand: ['OP12-038'], costArea: { active: 10, rested: 0 } }),
    );
    // Rashomon (OP12-038): K.O. up to 2 rested Characters with a base cost of 4 or less.
    mainEvent(g, g.find('p2', 'hand', 'OP12-038'), { picks: [[g.find('p1', 'characters', ME)]] });
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    chooseIfOffered(g, [g.find('p1', 'characters', V.c3)]);
    expect(charsOf(g)).toEqual([ME, V.c3].sort());
    expect(isRested(g, 'p1', V.c3)).toBe(true);
  });
});
