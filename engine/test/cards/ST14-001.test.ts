/** ST14-001 Monkey.D.Luffy (Leader). */
import { describe, expect, it } from 'vitest';
import { C8, koByEffect, mk, V } from './helpers-st1214g2.ts';

const ID = 'ST14-001';
const start = (don: number, mine: string[], theirs: string[] = []) =>
  mk({ leader: { card: ID, don }, characters: mine }, { characters: theirs });

describe('ST14-001 Monkey.D.Luffy', () => {
  it("[DON!! x1]: all of your Characters gain +1 cost; the opponent's do not", () => {
    const g = start(1, [V.c3, C8], [V.c3]);
    expect(g.card(g.find('p1', 'characters', V.c3)).cost).toBe(4);
    expect(g.card(g.find('p1', 'characters', C8)).cost).toBe(9);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
  });

  it('with no DON!! card given there is no +1 cost and no power bonus', () => {
    const g = start(0, [V.c3, C8]);
    expect(g.card(g.find('p1', 'characters', V.c3)).cost).toBe(3);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[DON!! x1]: with a Character with a cost of 8 or more the Leader gains +1000 power', () => {
    const g = start(1, [C8]);
    expect(g.power(g.leader('p1'))).toBe(7000); // 5000 + 1000 (the DON!!) + 1000
    const h = start(1, [V.c3]);
    expect(h.power(h.leader('p1'))).toBe(6000);
  });

  it('QA-ST14 Q2: a cost-7 Character is raised to 8 by the first sentence and so gives the +1000 (cost layer first)', () => {
    const g = start(1, [V.c7]);
    expect(g.card(g.find('p1', 'characters', V.c7)).cost).toBe(8);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('QA-ST14 Q1: Characters in hand are not changed (the +1 cost is for the field only)', () => {
    const g = mk({ leader: { card: ID, don: 1 }, hand: [V.c3] });
    expect(g.card(g.find('p1', 'hand', V.c3)).cost).toBe(3);
  });

  it("QA-ST14 Q2: on the opponent's turn the +1000 ends when the last Character with a cost of 8 or more leaves", () => {
    const g = mk(
      { leader: { card: ID, don: 1 }, characters: [C8] },
      {},
      { turn: 4, activePlayer: 'p2' },
    );
    expect(g.power(g.leader('p1'))).toBe(6000);
    koByEffect(g, 'p1', C8);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
