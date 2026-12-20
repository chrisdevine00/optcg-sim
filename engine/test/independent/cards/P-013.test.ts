/**
 * P-013 Gordon (Red Character, cost 1, 2000, no Counter, <Wisdom>, {FILM}).
 * "[Activate: Main] You may place this Character at the bottom of the owner's deck: Give up to 1 of your
 *  opponent's Characters -3000 power during this turn."
 * Official Q&A: it can be placed at the bottom of the deck without giving any Character -3000 power.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  activate,
  chars,
  choose,
  chooseNone,
  deck,
  hand,
  kind,
  LD,
  mine,
  offeredCards,
  V,
} from './helpers-st0109-ind-g6.ts';

const G = 'P-013';

const game = (p2chars: string[] = [V.c3, V.c4], p1: object = {}) =>
  mine(
    { leader: LD.luffy, characters: [G], deck: [V.c1, V.c2, V.c5], ...p1 },
    { leader: LD.luffy, characters: p2chars },
  );

describe('P-013 Gordon', () => {
  it('the ability is offered on the Character', () => {
    const g = game();
    expect(abilities(g, g.find('p1', 'characters', G))).toHaveLength(1);
  });

  it('Gordon goes to the bottom of my deck', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', G));
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(deck(g, 'p1')).toEqual([V.c1, V.c2, V.c5, G]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('only opponent Characters are offered', () => {
    const g = game([V.c3, V.c4], { characters: [G, V.c2] });
    activate(g, g.find('p1', 'characters', G));
    expect(offeredCards(g)).toEqual([V.c3, V.c4].sort());
  });

  it('the chosen Character gets -3000 power this turn', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', G));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('Q&A: choosing nobody ("up to 1") still places Gordon at the bottom', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', G));
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(deck(g, 'p1')[3]).toBe(G);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('it can be used when the opponent has no Characters', () => {
    const g = game([]);
    expect(abilities(g, g.find('p1', 'characters', G))).toHaveLength(1);
    activate(g, g.find('p1', 'characters', G));
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('the -3000 lasts only this turn', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', G));
    choose(g, [g.find('p2', 'characters', V.c3)]);
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('a Character with 2000 or less power left by -3000 is not K.O.d by the effect itself', () => {
    const g = game([V.c1]);
    activate(g, g.find('p1', 'characters', G));
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(chars(g, 'p2')).toEqual([V.c1]);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(0);
  });

  it('it can be used even if it was just played this turn (no attack involved)', () => {
    const g = mine(
      { leader: LD.luffy, hand: [G], deck: [V.c1, V.c2] },
      { leader: LD.luffy, characters: [V.c3] },
    );
    act(g, { type: 'playCard', card: g.find('p1', 'hand', G) });
    while (
      kind(g) === 'choose' &&
      g.legal().some((a) => a.type === 'pick' && typeof a.choice === 'object')
    ) {
      g.act(g.legal().find((a) => a.type === 'pick')!);
    }
    expect(abilities(g, g.find('p1', 'characters', G))).toHaveLength(1);
  });
});
