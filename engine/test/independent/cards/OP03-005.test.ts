/**
 * OP03-005 Thatch (Character, Red, cost 1, 2000, Counter +1000, {Whitebeard Pirates}).
 * "[Activate:Main] [Once Per Turn] This Character gains +2000 power during this turn. Then, trash
 * this Character at the end of this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  attackTargets,
  canActivate,
  endTurn,
  kind,
  myTurn,
  SC,
  side,
  trash,
  board,
} from './helpers-op03-ind-g1.ts';

const THATCH = 'OP03-005';

function game() {
  return myTurn(
    side(SC.luffy, SC.c1, { characters: [THATCH] }),
    side(SC.croc, SC.mohji, { characters: [{ card: SC.c2, rested: true }] }),
  );
}

describe('OP03-005 Thatch: [Activate: Main] [Once Per Turn] +2000 power this turn, then trash it at end of turn', () => {
  it('+2000 power this turn: 2000 becomes 4000', () => {
    const g = game();
    const t = g.find('p1', 'characters', THATCH);
    expect(g.power(t)).toBe(2000);
    activate(g, t);
    expect(g.power(t)).toBe(4000);
  });

  it('it is still on the field for the rest of the turn and can attack', () => {
    const g = game();
    const t = g.find('p1', 'characters', THATCH);
    activate(g, t);
    expect(board(g, 'p1')).toEqual([THATCH]);
    expect(attackTargets(g, t)).toContain(g.leader('p2'));
  });

  it('the boosted power wins a battle it would otherwise lose: 4000 K.O.s a rested 4000 Character (ties go to the attacker)', () => {
    const g = game();
    const t = g.find('p1', 'characters', THATCH);
    activate(g, t);
    act(g, { type: 'attack', attacker: t, target: g.find('p2', 'characters', SC.c2) });
    for (let i = 0; i < 4 && kind(g) !== 'main'; i++) {
      if (kind(g) === 'block') act(g, { type: 'block', blocker: null });
      else if (kind(g) === 'counter') act(g, { type: 'endCounter' });
      else break;
    }
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('it is trashed at the end of the turn', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', THATCH));
    expect(trash(g, 'p1')).toEqual([]);
    endTurn(g);
    expect(trash(g, 'p1')).toEqual([THATCH]);
    expect(board(g, 'p1')).toEqual([]);
  });

  it('[Once Per Turn]: it cannot be activated a second time this turn', () => {
    const g = game();
    const t = g.find('p1', 'characters', THATCH);
    activate(g, t);
    expect(canActivate(g, t)).toBe(false);
    expect(g.power(t)).toBe(4000);
  });

  it('with no activation it stays on the board through the turn change', () => {
    const g = game();
    endTurn(g);
    expect(board(g, 'p1')).toEqual([THATCH]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('the +2000 is gone when it is no longer this turn (it is trashed anyway), and there is no cost', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', THATCH));
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.card(g.find('p1', 'characters', THATCH)).rested).toBe(false);
  });

  it('it can be activated even the turn it was played (an [Activate: Main] has no summoning sickness)', () => {
    const g = myTurn(
      side(SC.luffy, SC.c1, { characters: [{ card: THATCH, playedThisTurn: true } as never] }),
      side(SC.croc, SC.mohji),
    );
    expect(canActivate(g, g.find('p1', 'characters', THATCH))).toBe(true);
  });
});
