/**
 * OP06-036 Ryuma (Character, Green, cost 4, 6000, no Counter, types Land of Wano / Thriller Bark Pirates).
 *
 * Card text: "[On Play] / [On K.O.] K.O. up to 1 of your opponent's rested Characters with a cost of
 * 4 or less."
 *
 * Rules: [On K.O.] triggers when this Character is K.O.'d (CR 10-2-?); "up to 1"; rested only;
 * cost 4 or less is inclusive.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, kind } from './kit.ts';
import { charsOf, myTurn, SC, side, theirTurn, trashOf } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const RYUMA = 'OP06-036';

function onPlay(p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.sunny, { hand: [RYUMA], costArea: { active: 4, rested: 0 } }),
    side(SC.croc, SC.c1, {
      characters: [{ card: SC.c4, rested: true }, { card: SC.c5, rested: true }, SC.c3],
      ...p2,
    }),
  );
  play(g, g.find('p1', 'hand', RYUMA));
  return g;
}

describe('OP06-036 Ryuma: [On Play]/[On K.O.] K.O. up to 1 rested opposing Character with cost 4 or less', () => {
  it('[On Play] happy path: K.O.s a rested cost-4 Character', () => {
    const g = onPlay();
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(charsOf(g, 'p2')).toEqual([SC.c3, SC.c5].sort());
    expect(trashOf(g, 'p2')).toEqual([SC.c4]);
  });

  it('[On Play]: the rested cost-5 and the active cost-3 Characters are not offered', () => {
    const g = onPlay();
    expect(choiceCards(g)).toEqual([SC.c4]);
    chooseNone(g);
  });

  it('[On Play]: "up to 1" lets the player choose none', () => {
    const g = onPlay();
    chooseNone(g);
    expect(charsOf(g, 'p2')).toHaveLength(3);
  });

  it('[On Play]: only one Character is K.O.d when two qualify', () => {
    const g = onPlay({
      characters: [
        { card: SC.c4, rested: true },
        { card: SC.c2, rested: true },
      ],
    });
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(charsOf(g, 'p2')).toEqual([SC.c4]);
  });

  it('[On Play]: with no rested Character in range nothing happens', () => {
    const g = onPlay({ characters: [SC.c4] });
    expect(kind(g)).toBe('main');
    expect(charsOf(g, 'p2')).toEqual([SC.c4]);
  });

  it('[On Play]: does not target the Leader even if it is rested', () => {
    const g = onPlay();
    expect(choiceCards(g)).not.toContain(SC.croc);
    chooseNone(g);
  });

  /** Opponent attacks the rested Ryuma with a 6000 Character; Ryuma (6000) is K.O.d on a tie. */
  function koGame(p2Chars: (string | { card: string; rested?: boolean })[]) {
    const g = theirTurn(
      side(SC.luffy, SC.sunny, { characters: [{ card: RYUMA, rested: true }] }),
      side(SC.croc, SC.c1, { characters: p2Chars }),
    );
    attack(g, g.find('p2', 'characters', SC.c4), g.find('p1', 'characters', RYUMA));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it("[On K.O.]: when Ryuma is K.O.d in battle, K.O. a rested cost-4 Character of the attacker's side", () => {
    const g = koGame([SC.c4, { card: SC.c2, rested: true }]);
    expect(trashOf(g, 'p1')).toEqual([RYUMA]);
    // The attacker is now rested (it attacked) and has cost 4, so it and the rested Sai qualify.
    expect(choiceCards(g)).toEqual([SC.c2, SC.c4].sort());
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(charsOf(g, 'p2')).toEqual([SC.c4]);
  });

  it('[On K.O.]: a rested cost-5 Character is not offered', () => {
    const g = koGame([SC.c4, { card: SC.c5, rested: true }]);
    expect(choiceCards(g)).toEqual([SC.c4]);
    chooseNone(g);
  });

  it('[On K.O.]: "up to 1": choosing none K.O.s nothing', () => {
    const g = koGame([SC.c4, { card: SC.c2, rested: true }]);
    chooseNone(g);
    expect(charsOf(g, 'p2')).toHaveLength(2);
  });
});
