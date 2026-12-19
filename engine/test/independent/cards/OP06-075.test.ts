/**
 * OP06-075 Count Battler (Character, Purple, cost 2, 3000, Counter +1000, {FILM}/{Crown Island}).
 *
 * Card text: "[On Play] DON!! -1 (You may return the specified number of DON!! cards from your field
 * to your DON!! deck.): Rest up to 2 of your opponent's Characters with a cost of 2 or less."
 *
 * Rules: DON!! -1 is an optional cost; "up to 2"; cost 2 or less is checked on the target.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  blockers,
  choiceCards,
  drive,
  fieldDon,
  kind,
  playCard,
  start,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-075';
const rested = (g: ReturnType<typeof start>, card: string, n = 0) =>
  g.card(g.find('p2', 'characters', card, n)).rested;

function game(opp: string[]) {
  return start({ p1: { hand: [ID] }, p2: { characters: opp } });
}

describe('OP06-075 Count Battler: [On Play] DON!! -1: rest up to 2 opponent Characters (cost 2 or less)', () => {
  it('rests two Characters with cost 2 or less and returns 1 DON!!', () => {
    const g = game([V.c1, V.c2]);
    playCard(g, ID);
    drive(g, { targets: [V.c1, V.c2] });
    expect(rested(g, V.c1)).toBe(true);
    expect(rested(g, V.c2)).toBe(true);
    expect(fieldDon(g)).toBe(9);
  });

  it('only cost 2 or less is offered: cost 3, 4 and 5 are not', () => {
    const g = game([V.c1, V.c2, V.c3, V.c4, V.c5]);
    playCard(g, ID);
    drive(g, { stop: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g).sort()).toEqual([V.c1, V.c2].sort());
  });

  it('"up to 2": with three eligible Characters only two are rested', () => {
    const g = game([V.c1, V.c1, V.c2]);
    playCard(g, ID);
    drive(g, { targets: [V.c1, V.c1, V.c2] });
    const n = [rested(g, V.c1, 0), rested(g, V.c1, 1), rested(g, V.c2)].filter(Boolean).length;
    expect(n).toBe(2);
  });

  it('"up to 2": resting just 1 is allowed', () => {
    const g = game([V.c1, V.c2]);
    playCard(g, ID);
    drive(g, { targets: [V.c2] });
    expect(rested(g, V.c2)).toBe(true);
    expect(rested(g, V.c1)).toBe(false);
  });

  it('"up to 2": resting none is allowed, though the DON!! -1 was paid', () => {
    const g = game([V.c1]);
    playCard(g, ID);
    drive(g, { targets: [] });
    expect(rested(g, V.c1)).toBe(false);
    expect(fieldDon(g)).toBe(9);
  });

  it('declining the DON!! -1: nothing is rested and no DON!! is returned', () => {
    const g = game([V.c1, V.c2]);
    playCard(g, ID);
    drive(g, { accept: false });
    expect(rested(g, V.c1)).toBe(false);
    expect(fieldDon(g)).toBe(10);
  });

  it("only the opponent's Characters are offered, not my own", () => {
    const g = start({ p1: { hand: [ID], characters: [V.c1] }, p2: { characters: [V.c2] } });
    playCard(g, ID);
    drive(g, { stop: true });
    expect(choiceCards(g)).toEqual([V.c2]);
  });

  it('control: an un-rested cost-2 [Blocker] (Cerberus) can block', () => {
    const g = game(['OP06-087']);
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(blockers(g)).toHaveLength(1);
  });

  it('a rested cost-2 Blocker cannot block afterwards (Cerberus, cost 2, [Blocker])', () => {
    const g = game(['OP06-087']);
    playCard(g, ID);
    drive(g, { targets: ['OP06-087'] });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(blockers(g)).toEqual([]);
  });
});
