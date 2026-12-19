/**
 * OP04-006 Koza (Character, Red, cost 3, 3000, Counter +2000, {Alabasta}).
 * "[When Attacking] You may give your 1 active Leader -5000 power during this turn: This
 * Character gains +2000 power until the start of your next turn."
 * Q&A (QA-OP04): usable when my active Leader's power was reduced to 0 (Yes; the Leader has -5000).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  act,
  attack,
  decline,
  decision,
  endBattleP1,
  kind,
  myTurn,
  offered,
  SC,
  side,
} from './helpers-op04-ind-g1.ts';

const KOZA = 'OP04-006';

function game(p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(side(SC.luffy, SC.c1, { characters: [KOZA], ...p1 }), side(SC.croc, SC.mohji));
  attack(g, g.find('p1', 'characters', KOZA), g.leader('p2'));
  return g;
}
const koza = (g: ReturnType<typeof game>) => g.find('p1', 'characters', KOZA);

describe('OP04-006 Koza: [When Attacking] Leader -5000: this Character gains +2000 until my next turn', () => {
  it('happy path: accepted, Leader 5000 -> 0 and Koza 3000 -> 5000', () => {
    const g = game();
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(g.power(g.leader('p1'))).toBe(0);
    expect(g.power(koza(g))).toBe(5000);
    expect(kind(g)).toBe('block');
  });

  it('"you may": declined, nothing changes', () => {
    const g = game();
    decline(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(koza(g))).toBe(3000);
  });

  it('does not fire on a Character that is not attacking: before the attack Koza is 3000', () => {
    const g = myTurn(side(SC.luffy, SC.c1, { characters: [KOZA] }), side(SC.croc, SC.mohji));
    expect(g.power(g.find('p1', 'characters', KOZA))).toBe(3000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the cost needs an ACTIVE Leader: with a rested Leader the effect is not offered', () => {
    const g = game({ leader: { card: SC.luffy, rested: true } as never });
    expect(offered(g, 'p1')).toBe(false);
    expect(g.power(g.find('p1', 'characters', KOZA))).toBe(3000);
  });

  it('the +2000 lasts through the opponent’s turn (until the start of my next turn)', () => {
    const g = game();
    accept(g);
    endBattleP1Opp(g);
    act(g, { type: 'endTurn' });
    expect(decision(g)?.player).toBe('p2');
    expect(g.power(koza(g))).toBe(5000);
  });

  it('the Leader’s -5000 lasts only this turn: on the opponent’s turn it is 5000 again', () => {
    const g = game();
    accept(g);
    endBattleP1Opp(g);
    act(g, { type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the +2000 is gone at the start of my next turn', () => {
    const g = game();
    accept(g);
    endBattleP1Opp(g);
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    expect(decision(g)?.player).toBe('p1');
    expect(g.power(koza(g))).toBe(3000);
  });

  it('Q&A: with the Leader already at 0 power the cost can still be paid, the Leader ends at -5000', () => {
    const g = myTurn(side(SC.luffy, SC.c1, { characters: [KOZA, KOZA] }), side(SC.croc, SC.mohji));
    attack(g, g.find('p1', 'characters', KOZA, 0), g.leader('p2'));
    accept(g);
    endBattleP1(g);
    expect(g.power(g.leader('p1'))).toBe(0);
    attack(g, g.find('p1', 'characters', KOZA, 1), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(g.power(g.leader('p1'))).toBe(-5000);
    expect(g.power(g.find('p1', 'characters', KOZA, 1))).toBe(5000);
  });

  it('the boost applies in battle: Koza at 5000 beats an opposing 5000 Character that 3000 would not', () => {
    const g = myTurn(
      side(SC.luffy, SC.c1, { characters: [KOZA] }),
      side(SC.croc, SC.mohji, { characters: [{ card: SC.c3, rested: true } as never] }),
    );
    attack(g, g.find('p1', 'characters', KOZA), g.find('p2', 'characters', SC.c3));
    accept(g);
    endBattleP1(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });
});

/** The opponent does not block or counter; used with a battle already declared. */
function endBattleP1Opp(g: ReturnType<typeof game>): void {
  endBattleP1(g);
}
