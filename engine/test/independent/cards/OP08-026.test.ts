/**
 * OP08-026 Giovanni (Character, Green, cost 2, 3000, Counter +1000, {Minks}, Slash).
 *
 * Card text: "[DON!! x1] [When Attacking] Up to 1 of your opponent's rested Characters with a cost of 1 or
 * less will not become active in your opponent's next Refresh Phase."
 *
 * Rules: [DON!! x1] is a plain condition (CR 8-3-2-3); "up to 1" may pick none (CR 8-4-4-1); only the
 * opponent's next Refresh Phase is skipped (CR 6-2-4); cost limit 1 is inclusive (cost 0 also fits).
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  LD,
  V,
  attackLeader,
  choiceCards,
  choose,
  chooseNone,
  endTurn,
  finishBattle,
  kind,
  mine,
  reachablePickSets,
  restedChar,
} from './helpers-op08-ind-g2.ts';

const GIOVANNI = 'OP08-026';

function game(don = 1) {
  const g = mine(
    LD.kid,
    { characters: [{ card: GIOVANNI, don }], costArea: { active: 10 - don, rested: 0 } },
    {
      characters: [
        { card: CH.sunny, rested: true }, // cost 1
        { card: CH.komachiyo, rested: true }, // cost 1
        { card: CH.sai, rested: true }, // cost 2
        CH.doma, // cost 1, active
      ],
    },
  );
  return { g, giovanni: g.find('p1', 'characters', GIOVANNI) };
}
void V;

describe('OP08-026 Giovanni: [DON!! x1] [When Attacking] up to 1 rested cost <=1 opposing Character skips its next Refresh', () => {
  it("happy path: the chosen Character is still rested in the opponent's Main Phase", () => {
    const { g, giovanni } = game();
    attackLeader(g, giovanni);
    choose(g, [g.find('p2', 'characters', CH.sunny)]);
    finishBattle(g);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(true);
    expect(restedChar(g, 'p2', CH.komachiyo)).toBe(false);
  });

  it('without a DON!! given nothing fires and the attack goes straight to the Block Step', () => {
    const { g, giovanni } = game(0);
    attackLeader(g, giovanni);
    expect(kind(g)).toBe('block');
    finishBattle(g);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(false);
  });

  it('[DON!! x1] means 1 or more: with 2 DON!! it fires', () => {
    const { g, giovanni } = game(2);
    attackLeader(g, giovanni);
    expect(kind(g)).toBe('choose');
  });

  it('candidates: rested cost-1 Characters only (cost 2 rested and the active cost-1 Character are not offered)', () => {
    const { g, giovanni } = game();
    attackLeader(g, giovanni);
    expect(choiceCards(g)).toEqual([CH.sunny, CH.komachiyo].sort());
  });

  it('"up to 1": at most one Character can be chosen', () => {
    const { g, giovanni } = game();
    attackLeader(g, giovanni);
    const sets = reachablePickSets(g, 4);
    expect(sets.has('')).toBe(true);
    for (const s of sets) expect(s.split('+').filter(Boolean).length).toBeLessThanOrEqual(1);
    expect(sets.size).toBe(3);
  });

  it('choosing none: everything untaps', () => {
    const { g, giovanni } = game();
    attackLeader(g, giovanni);
    chooseNone(g);
    finishBattle(g);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(false);
    expect(restedChar(g, 'p2', CH.komachiyo)).toBe(false);
  });

  it('the cost-2 rested Character untaps normally', () => {
    const { g, giovanni } = game();
    attackLeader(g, giovanni);
    choose(g, [g.find('p2', 'characters', CH.komachiyo)]);
    finishBattle(g);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.sai)).toBe(false);
    expect(restedChar(g, 'p2', CH.komachiyo)).toBe(true);
  });

  it('only the NEXT Refresh Phase is skipped', () => {
    const { g, giovanni } = game();
    attackLeader(g, giovanni);
    choose(g, [g.find('p2', 'characters', CH.sunny)]);
    finishBattle(g);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(true);
    endTurn(g);
    endTurn(g);
    expect(restedChar(g, 'p2', CH.sunny)).toBe(false);
  });
});
