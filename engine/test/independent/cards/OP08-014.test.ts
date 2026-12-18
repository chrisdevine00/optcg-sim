/**
 * OP08-014 Wapol (Character, Red, cost 6, 6000, Counter +1000, {Drum Kingdom}, Strike).
 *
 * Card text: "[DON!! x1] [When Attacking] Give up to 1 of your opponent's Characters -2000 power during
 * this turn. Then, this Character gains +2000 power until the end of your opponent's next turn."
 *
 * Rules: [DON!! xX] is a plain condition (CR 8-3-2-3); "up to" may pick none (CR 8-4-4-1); "Then"
 * continues even when the first part chose nothing; "until the end of your opponent's next turn" ends
 * at that turn's End Phase; given DON!! add +1000 only on their owner's turn (CR 6-5-5-2). Official
 * Q&A QA-OP08 Q3 is about this card.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  attackLeader,
  choiceCards,
  choose,
  chooseNone,
  drive,
  endTurn,
  finishBattle,
  mine,
  kind,
} from './helpers-op08-ind-g2.ts';

const WAPOL = 'OP08-014';

function game(don: number, opp: unknown[] = [CH.marco, CH.kingdew]) {
  const g = mine(
    'ST01-001',
    { characters: [{ card: WAPOL, don }], costArea: { active: 10 - don, rested: 0 } },
    { characters: opp as string[] },
  );
  return { g, wapol: g.find('p1', 'characters', WAPOL) };
}

describe('OP08-014 Wapol: [DON!! x1] [When Attacking] opponent Character -2000, then Wapol +2000', () => {
  it('with 1 DON!!: the chosen opposing Character gets -2000 and Wapol gets +2000 (6000 + 1000 DON!! + 2000)', () => {
    const { g, wapol } = game(1);
    const marco = g.find('p2', 'characters', CH.marco);
    attackLeader(g, wapol);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(3000);
    expect(g.power(g.find('p2', 'characters', CH.kingdew))).toBe(7000);
    expect(g.power(wapol)).toBe(9000);
  });

  it('with no DON!! given the ability does not fire: nothing is asked and Wapol stays 6000', () => {
    const { g, wapol } = game(0);
    attackLeader(g, wapol);
    expect(kind(g)).toBe('block');
    expect(g.power(wapol)).toBe(6000);
    expect(g.power(g.find('p2', 'characters', CH.marco))).toBe(5000);
  });

  it('[DON!! x1] means "1 or more": with 2 DON!! it fires too', () => {
    const { g, wapol } = game(2);
    attackLeader(g, wapol);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', CH.kingdew)]);
    expect(g.power(wapol)).toBe(10000);
  });

  it('targets: only opposing Characters (not the Leader, not own Characters)', () => {
    const { g, wapol } = game(1);
    attackLeader(g, wapol);
    expect(choiceCards(g)).toEqual([CH.marco, CH.kingdew].sort());
  });

  it('"up to 1": choosing nobody still gives Wapol the +2000 ("Then")', () => {
    const { g, wapol } = game(1);
    attackLeader(g, wapol);
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', CH.marco))).toBe(5000);
    expect(g.power(wapol)).toBe(9000);
  });

  it('QA-OP08 Q3: with no opposing Character the first part does nothing and Wapol still gets +2000', () => {
    const { g, wapol } = game(1, []);
    attackLeader(g, wapol);
    drive(g, 'p1');
    expect(g.power(wapol)).toBe(9000);
  });

  it('only one Character is affected even when several qualify', () => {
    const { g, wapol } = game(1);
    attackLeader(g, wapol);
    choose(g, [g.find('p2', 'characters', CH.marco)]);
    const powers = g.zone('p2', 'characters').map((c) => g.power(c.instance));
    expect(powers.filter((p) => p === 3000 || p === 5000 || p === 7000).sort()).toEqual([
      3000, 7000,
    ]);
  });

  it('"during this turn": the -2000 is gone on the opponent\'s turn', () => {
    const { g, wapol } = game(1);
    const marco = g.find('p2', 'characters', CH.marco);
    attackLeader(g, wapol);
    choose(g, [marco]);
    finishBattle(g);
    endTurn(g);
    expect(g.power(marco)).toBe(5000);
  });

  it('"until the end of your opponent\'s next turn": +2000 holds through their turn (8000, DON!! adds only on our turn) and is gone on our next turn', () => {
    const { g, wapol } = game(1);
    attackLeader(g, wapol);
    chooseNone(g);
    finishBattle(g);
    endTurn(g);
    expect(g.power(wapol)).toBe(8000);
    endTurn(g);
    // our turn 5: the DON!! returned in the Refresh Phase, the +2000 ended with the opponent's turn
    expect(g.power(wapol)).toBe(6000);
  });
});
