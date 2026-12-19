/**
 * OP08-031 Miyagi (Character, Green, cost 3, 1000, Counter +1000, {Minks}, Wisdom).
 *
 * Card text: "[On Play] Set up to 1 of your [Minks] type Characters with a cost of 2 or less as active."
 *
 * Rules: "[Minks] type" is the exact type; Characters only (not the Leader); cost limit 2 inclusive;
 * "up to 1" may pick none (CR 8-4-4-1). Miyagi (cost 3) is not a legal target of his own effect.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  LD,
  V,
  choiceCards,
  choose,
  chooseNone,
  kind,
  mine,
  playCard,
  reachablePickSets,
  restedChar,
  myTurn,
  side,
  F,
} from './helpers-op08-ind-g2.ts';

const MIYAGI = 'OP08-031';

function game(
  chars: (string | { card: string; rested?: boolean })[] = [
    { card: V.bb, rested: true }, // Minks, cost 2
    { card: V.tristan, rested: true }, // Minks, cost 1
    { card: V.pekomsY, rested: true }, // Minks, cost 3
    { card: CH.sai, rested: true }, // not Minks, cost 2
  ],
) {
  const g = mine(LD.minks, { hand: [MIYAGI], characters: chars });
  playCard(g, MIYAGI);
  return g;
}

describe('OP08-031 Miyagi: [On Play] set up to 1 {Minks} Character with cost <=2 as active', () => {
  it('happy path: the chosen rested {Minks} Character becomes active', () => {
    const g = game();
    choose(g, [g.find('p1', 'characters', V.bb)]);
    expect(restedChar(g, 'p1', V.bb)).toBe(false);
    expect(restedChar(g, 'p1', V.tristan)).toBe(true);
  });

  it('candidates: {Minks} Characters with cost 2 or less (cost 3 {Minks}, non-{Minks} and Miyagi himself are not offered)', () => {
    const g = game();
    expect(choiceCards(g)).toEqual([V.bb, V.tristan].sort());
  });

  it('"up to 1": at most one Character is set active', () => {
    const g = game();
    const sets = reachablePickSets(g, 3);
    expect(sets.has('')).toBe(true);
    for (const s of sets) expect(s.split('+').filter(Boolean).length).toBeLessThanOrEqual(1);
  });

  it('choosing none leaves every Character rested', () => {
    const g = game();
    chooseNone(g);
    expect(restedChar(g, 'p1', V.bb)).toBe(true);
    expect(restedChar(g, 'p1', V.tristan)).toBe(true);
    expect(kind(g)).toBe('main');
  });

  it('a rested cost-3 {Minks} Character stays rested', () => {
    const g = game();
    choose(g, [g.find('p1', 'characters', V.tristan)]);
    expect(restedChar(g, 'p1', V.pekomsY)).toBe(true);
  });

  it('a rested non-{Minks} cost-2 Character stays rested', () => {
    const g = game();
    choose(g, [g.find('p1', 'characters', V.bb)]);
    expect(restedChar(g, 'p1', CH.sai)).toBe(true);
  });

  it('a rested {Minks} Leader is not a Character and is not offered', () => {
    const g = myTurn(
      side({ card: LD.minks, rested: true } as unknown as string, F.green, {
        hand: [MIYAGI],
        characters: [{ card: V.bb, rested: true }],
        costArea: { active: 10, rested: 0 },
      }),
      side(LD.luffy, F.red),
    );
    playCard(g, MIYAGI);
    expect(choiceCards(g)).toEqual([V.bb]);
    choose(g, [g.find('p1', 'characters', V.bb)]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('Miyagi himself stays active and on the field', () => {
    const g = game();
    chooseNone(g);
    expect(restedChar(g, 'p1', MIYAGI)).toBe(false);
  });

  it('with no eligible Character nothing is asked', () => {
    const g = game([{ card: CH.sai, rested: true }]);
    expect(kind(g)).toBe('main');
  });
});
