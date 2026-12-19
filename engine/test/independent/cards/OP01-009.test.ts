/**
 * OP01-009 Carrot (Character, Red, cost 2, 3000, Counter +1000, {Minks}). No effect text.
 * "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  board,
  count,
  hand,
  kind,
  myTurn,
  passBlock,
  play,
  SG,
  side,
  theirTurn,
  trash,
  decision,
} from './helpers-op01-ind-g1.ts';

const C = 'OP01-009';

/** p2 attacks my Leader (5000) with a 6000 Character; my top Life card is Carrot. */
function hit(chars: (string | object)[] = []) {
  const g = theirTurn(
    side(SG.blueLeader, SG.blue1, {
      life: [C, SG.blue1],
      characters: chars as never,
    }),
    side(SG.redLeader, SG.red1, { characters: [SG.red4] }),
  );
  attack(g, g.find('p2', 'characters', SG.red4), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP01-009 Carrot: [Trigger] Play this card', () => {
  it('when it is the Life card taken as damage, a trigger question is asked', () => {
    const g = hit();
    expect(kind(g)).toBe('trigger');
    expect(decision(g)?.player).toBe('p1');
  });

  it('activating it plays Carrot onto my field', () => {
    const g = hit();
    act(g, { type: 'trigger', activate: true });
    expect(board(g, 'p1')).toEqual([C]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(count(g, 'p1', 'life')).toBe(1);
  });

  it('it enters active (not rested)', () => {
    const g = hit();
    act(g, { type: 'trigger', activate: true });
    expect(g.card(g.find('p1', 'characters', C)).rested).toBe(false);
  });

  it('declining: the card is added to my hand and not played', () => {
    const g = hit();
    act(g, { type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([C]);
    expect(board(g, 'p1')).toEqual([]);
  });

  it('it is played for free: no DON!! is needed (I have none)', () => {
    const g = hit();
    act(g, { type: 'trigger', activate: true });
    expect(board(g, 'p1')).toEqual([C]);
  });

  it('with 5 Characters already, Carrot can still be played by trashing one of them', () => {
    const g = hit([SG.red1, SG.red2, SG.red3, SG.red4, SG.red5]);
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'choose') {
      const pick = g.legal().find((a) => a.type === 'pick');
      g.act(pick!);
    }
    expect(count(g, 'p1', 'characters')).toBe(5);
    expect(board(g, 'p1')).toContain(C);
    expect(trash(g, 'p1')).toHaveLength(1);
  });

  it('a Carrot in hand is a normal 2-cost Character without any effect', () => {
    const g = myTurn(
      side(SG.redLeader, SG.red1, { hand: [C], costArea: { active: 2, rested: 0 } }),
      side(SG.blueLeader, SG.blue1),
    );
    play(g, g.find('p1', 'hand', C));
    expect(board(g, 'p1')).toEqual([C]);
    expect(kind(g)).toBe('main');
    expect(g.power(g.find('p1', 'characters', C))).toBe(3000);
  });

  it('with 2 DON!! unavailable, Carrot in hand cannot be played (cost 2, no [Trigger] outside Life)', () => {
    const g = myTurn(
      side(SG.redLeader, SG.red1, { hand: [C], costArea: { active: 1, rested: 0 } }),
      side(SG.blueLeader, SG.blue1),
    );
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
  });

  it('it can be used as a Counter from hand: +1000 power', () => {
    const g = theirTurn(
      side(SG.blueLeader, SG.blue1, { hand: [C] }),
      side(SG.redLeader, SG.red1, { characters: [SG.red3] }),
    );
    attack(g, g.find('p2', 'characters', SG.red3), g.leader('p1'));
    passBlock(g);
    const carrot = g.find('p1', 'hand', C);
    act(g, { type: 'counter', card: carrot, target: g.leader('p1') });
    expect(g.power(g.leader('p1'))).toBe(6000);
  });
});
