/**
 * OP08-025 Shishilian (Character, Green, cost 3, 4000, Counter +1000, {Minks}, Slash).
 *
 * Card text: "[On Play] Up to 1 of your opponent's rested Characters with a cost of 3 or less will not
 * become active in your opponent's next Refresh Phase."
 *
 * Rules: no Leader condition (unlike OP08-022); "up to 1" may pick none (CR 8-4-4-1); only the
 * opponent's next Refresh Phase is skipped (CR 6-2-4); cost limit 3 is inclusive.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  LD,
  choiceCards,
  choose,
  chooseNone,
  endTurn,
  kind,
  mine,
  playCard,
  reachablePickSets,
  restedChar,
  settleYes,
} from './helpers-op08-ind-g2.ts';

const SHISHILIAN = 'OP08-025';

function game(leader: string = LD.minks) {
  const g = mine(
    leader,
    { hand: [SHISHILIAN] },
    {
      characters: [
        { card: CH.sunny, rested: true }, // cost 1
        { card: CH.marco, rested: true }, // cost 3
        { card: CH.hajrudin, rested: true }, // cost 4
        CH.sai, // cost 2, active
      ],
    },
  );
  playCard(g, SHISHILIAN);
  return g;
}

describe('OP08-025 Shishilian: [On Play] up to 1 rested cost <=3 opposing Character skips its next Refresh', () => {
  it("happy path: the chosen Character is still rested in the opponent's Main Phase", () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', CH.marco)]);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.marco)).toBe(true);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(false);
  });

  it('candidates: rested Characters with cost 3 or less; cost 4 and the active Character are not offered', () => {
    const g = game();
    expect(choiceCards(g)).toEqual([CH.sunny, CH.marco].sort());
  });

  it('cost 4 untaps normally even if the player tries (it is not a legal pick)', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', CH.sunny)]);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.hajrudin)).toBe(false);
  });

  it('"up to 1": at most one Character can be chosen', () => {
    const g = game();
    const sets = reachablePickSets(g, 4);
    expect(sets.has('')).toBe(true);
    for (const s of sets) expect(s.split('+').filter(Boolean).length).toBeLessThanOrEqual(1);
    expect(sets.size).toBe(3);
  });

  it('choosing none: everything untaps', () => {
    const g = game();
    chooseNone(g);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.marco)).toBe(false);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(false);
  });

  it('no Leader condition: it works with a Leader that is not {Minks}', () => {
    const g = game(LD.kid);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', CH.marco)]);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.marco)).toBe(true);
  });

  it('only the NEXT Refresh Phase is skipped', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', CH.sunny)]);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(true);
    endTurn(g);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(false);
  });

  it('with no rested opposing Character nothing is asked', () => {
    const g = mine(LD.minks, { hand: [SHISHILIAN] }, { characters: [CH.sai] });
    playCard(g, SHISHILIAN);
    settleYes(g, 'p1');
    expect(kind(g)).toBe('main');
  });

  it('an active Character is not a candidate and is unaffected', () => {
    const g = game();
    expect(choiceCards(g)).not.toContain(CH.sai);
    chooseNone(g);
    expect(restedChar(g, 'p2', CH.sai)).toBe(false);
  });
});
