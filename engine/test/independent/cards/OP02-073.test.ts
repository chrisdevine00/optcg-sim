/**
 * OP02-073 Little Sadi (Purple Character, cost 3, 3000, Counter 2000, type Impel Down).
 *
 * Card text: "[On Play] Play up to 1 [Jailer Beast] type Character card from your hand."
 *
 * Rules: a card played by an effect costs no DON!!; it enters active. "Up to 1" allows none. Only
 * cards in hand are eligible.
 */
import { describe, expect, it } from 'vitest';
import { decision, play } from '../helpers.ts';
import {
  choiceCards,
  choices,
  choose,
  chooseNone,
  count,
  donOf,
  myTurn,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { SC } from './helpers-op02-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

const SADI = 'OP02-073';
const PURPLE = 'ST05-007';

function game(hand: string[], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.crocLeader, PURPLE, {
      hand: [SADI, ...hand],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.luffy, RED),
  );
}

describe('OP02-073 Little Sadi: [On Play] play up to 1 {Jailer Beast} Character from hand', () => {
  it('offers {Jailer Beast} Characters only: not Blugori (Impel Down only) or other cards', () => {
    const g = game([SC.minokoala, SC.minotaur, SC.blugori, VAN.sai]);
    play(g, g.find('p1', 'hand', SADI));
    expect(choiceCards(g)).toEqual([SC.minokoala, SC.minotaur].sort());
  });

  it('plays the chosen card from hand for free: no extra DON!! is spent', () => {
    const g = game([SC.minokoala]);
    play(g, g.find('p1', 'hand', SADI));
    choose(g, [g.find('p1', 'hand', SC.minokoala)]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([SC.minokoala, SADI].sort());
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
  });

  it('the played Character enters active with its own keywords', () => {
    const g = game([SC.minokoala]);
    play(g, g.find('p1', 'hand', SADI));
    choose(g, [g.find('p1', 'hand', SC.minokoala)]);
    const m = g.find('p1', 'characters', SC.minokoala);
    expect(g.card(m).rested).toBe(false);
    expect(g.card(m).keywords).toContain('Blocker');
  });

  it('"up to 1": only one of two {Jailer Beast} cards is played', () => {
    const g = game([SC.minokoala, SC.minotaur]);
    play(g, g.find('p1', 'hand', SADI));
    expect(decision(g)?.max).toBe(1);
    choose(g, [g.find('p1', 'hand', SC.minotaur)]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([SC.minotaur, SADI].sort());
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.minokoala]);
  });

  it('"up to 1": may play nothing', () => {
    const g = game([SC.minokoala]);
    play(g, g.find('p1', 'hand', SADI));
    chooseNone(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([SADI]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.minokoala]);
  });

  it('with no {Jailer Beast} card in hand nothing can be played', () => {
    const g = game([SC.blugori, VAN.sai]);
    play(g, g.find('p1', 'hand', SADI));
    expect(choices(g)).toEqual([]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([SADI]);
  });

  it('only cards in hand count: a {Jailer Beast} in the trash or deck is not offered', () => {
    const g = game([], {
      trash: [SC.minokoala],
      deck: [SC.minotaur, ...Array.from({ length: 10 }, () => PURPLE)],
    });
    play(g, g.find('p1', 'hand', SADI));
    expect(choices(g)).toEqual([]);
    expect(count(g, 'p1', 'trash')).toBe(1);
  });
});
