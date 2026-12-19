/** OP04-009 Super Spot-Billed Duck Troops. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, V } from './helpers.ts';
import { attackLeader, finishBattle, koByEffect, mk, shrinkLeader } from './helpers-a09g1.ts';

const ID = 'OP04-009';
const start = (extra: object = {}) => {
  const g = mk({ characters: [ID], hand: [], ...extra });
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};
const onField = (g: ReturnType<typeof mk>) => g.zone('p1', 'characters').map((c) => c.card);

describe('OP04-009 Super Spot-Billed Duck Troops', () => {
  it("[When Attacking]: -5000 on your active Leader as a cost; returns this Character to the owner's hand at the end of the turn", () => {
    const g = start();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(g.power(g.leader('p1'))).toBe(0);
    finishBattle(g);
    expect(onField(g)).toEqual([ID]); // still there during the turn
    g.act({ type: 'endTurn' });
    expect(onField(g)).toEqual([]);
    expect(hand(g, 'p1')).toEqual([ID]);
  });

  it('the cost may be declined: the Character stays on the field', () => {
    const g = start();
    decline(g);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(onField(g)).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('QA-OP04 Q7: payable when the active Leader is already at 0 power', () => {
    const g = mk({ characters: [ID] });
    shrinkLeader(g, 'p1', 5000);
    attackLeader(g, g.find('p1', 'characters', ID));
    accept(g);
    expect(g.power(g.leader('p1'))).toBe(-5000);
  });

  it('not offered when the Leader is rested', () => {
    const g = start({ leader: { card: 'ST01-001', rested: true } });
    expect(dec(g)?.kind).not.toBe('optional');
  });

  it('R7: nothing returns if the Character left the field before the end of the turn', () => {
    const g = start({ characters: [ID, V.c3] });
    accept(g);
    finishBattle(g);
    koByEffect(g, 'p1', ID);
    expect(onField(g)).toEqual([V.c3]);
    g.act({ type: 'endTurn' });
    expect(onField(g)).toEqual([V.c3]);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
