/**
 * OP05-092 Saint Rosward (Character, Black, cost 5, 0 power, Counter +1000, type Celestial Dragons).
 *
 * Card text (cards/data):
 *   "[Your Turn] If the only Characters on your field are [Celestial Dragons] type Characters, give
 *    all of your opponent's Characters −6 cost."
 *
 * Rules: [Your Turn] works only on its controller's turn. The condition is checked continuously: it
 * holds only while every Character on the field is {Celestial Dragons} (Rosward itself is one). It
 * affects all of the opponent's Characters, not the player's own. Q&A OP05-092 (printed under the
 * Rebecca heading): after a non-{Celestial Dragons} Character is played, the −6 cost no longer holds.
 */
import { describe, expect, it } from 'vitest';
import { act, fill } from '../helpers.ts';
import { myTurn, side, theirTurn } from './kit.ts';
import { SC } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const ROS = 'OP05-092';

function game(p1: Partial<PlayerSpec> = {}, p2Chars: string[] = [SC.thatch, SC.littleOars]) {
  return myTurn(
    side(SC.crocodile, SC.mohji, { characters: [ROS], deck: fill(SC.mohji, 5), ...p1 }),
    side(SC.luffy, SC.sunny, { characters: p2Chars }),
  );
}

const cost = (g: ReturnType<typeof game>, p: 'p1' | 'p2', c: string) =>
  g.card(g.find(p, 'characters', c)).cost;

describe('OP05-092 Saint Rosward: [Your Turn] if only {Celestial Dragons} Characters, all opponent Characters -6 cost', () => {
  it('alone on the field: every opponent Character gets -6 cost (6 to 0, 7 to 1)', () => {
    const g = game();
    expect(cost(g, 'p2', SC.thatch)).toBe(0);
    expect(cost(g, 'p2', SC.littleOars)).toBe(1);
  });

  it('with other {Celestial Dragons} Characters the effect still applies', () => {
    const g = game({ characters: [ROS, SC.jalmac, SC.homing] });
    expect(cost(g, 'p2', SC.littleOars)).toBe(1);
    expect(cost(g, 'p2', SC.thatch)).toBe(0);
  });

  it('one other-type Character on the field switches the effect off', () => {
    const g = game({ characters: [ROS, SC.sai] });
    expect(cost(g, 'p2', SC.thatch)).toBe(6);
    expect(cost(g, 'p2', SC.littleOars)).toBe(7);
  });

  it('Q&A: playing a non-{Celestial Dragons} Character ends the -6 cost', () => {
    const g = game({ hand: [SC.komille], costArea: { active: 1, rested: 0 } });
    expect(cost(g, 'p2', SC.littleOars)).toBe(1);
    act(g, { type: 'playCard', card: g.find('p1', 'hand', SC.komille) });
    expect(cost(g, 'p2', SC.littleOars)).toBe(7);
  });

  it('playing another {Celestial Dragons} Character keeps the -6 cost', () => {
    const g = game({ hand: [SC.homing], costArea: { active: 1, rested: 0 } });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', SC.homing) });
    expect(cost(g, 'p2', SC.littleOars)).toBe(1);
  });

  it("it does not lower the cost of the controller's own Characters", () => {
    const g = game({ characters: [ROS, SC.jalmac] });
    expect(cost(g, 'p1', SC.jalmac)).toBe(2);
    expect(cost(g, 'p1', ROS)).toBe(5);
  });

  it("[Your Turn]: on the opponent's turn the opponent's Characters have their printed cost", () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, { characters: [ROS], deck: fill(SC.mohji, 5) }),
      side(SC.luffy, SC.sunny, { characters: [SC.thatch], deck: fill(SC.sunny, 5) }),
    );
    expect(cost(g, 'p2', SC.thatch)).toBe(6);
  });

  it('a rested opponent Character is affected too (all Characters)', () => {
    const g = game({}, [{ card: SC.thatch, rested: true } as unknown as string]);
    expect(cost(g, 'p2', SC.thatch)).toBe(0);
  });

  it('a cost-1 opposing Character ends at 0 or less (never above its printed cost)', () => {
    const g = game({}, [SC.komachiyo]);
    expect(cost(g, 'p2', SC.komachiyo)!).toBeLessThanOrEqual(0);
  });
});
