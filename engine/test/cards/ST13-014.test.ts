/** ST13-014 Monkey.D.Luffy (Character, cost 2). */
import { describe, expect, it } from 'vitest';
import { accept, activate, decline, idsOf, mk, offeredAb, pick, V } from './helpers-a09g4.ts';

const ID = 'ST13-014';
/** The name's cost-5 card, a cost-2 copy of the name, and the other two names at cost 5. */
const FIVE = 'ST01-012';
const TWO = 'ST13-014';
const OTHER_FIVE = ['OP04-083', 'ST13-011'];
const start = (life: string[], p1: object = {}) => mk({ characters: [ID], life, ...p1 }, {});
const leaderPower = (g: ReturnType<typeof start>) => g.power(g.leader('p1')) ?? 0;

describe('ST13-014 Monkey.D.Luffy [Activate: Main]', () => {
  it('trashes itself, reveals the top Life card, and plays it when it is a [Monkey.D.Luffy] with a cost of 5; the Leader gets +2000', () => {
    const g = start([FIVE, V.c1, V.c2]);
    const base = leaderPower(g);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(g.eventsOfType('CardRevealed').some((e) => e.reason === 'effect')).toBe(true);
    accept(g);
    pick(g, [g.leader('p1')]);
    expect(idsOf(g, 'p1', 'trash')).toContain(ID);
    expect(idsOf(g, 'p1', 'characters')).toEqual([FIVE]);
    expect(g.life('p1')).toBe(2); // the card left Life without damage
    expect(leaderPower(g)).toBe(base + 2000);
    expect(g.eventsOfType('Anomaly')).toHaveLength(0);
  });

  it('"you may play": declining leaves the card on top of Life and gives no power', () => {
    const g = start([FIVE, V.c1, V.c2]);
    const base = leaderPower(g);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    decline(g);
    expect(idsOf(g, 'p1', 'life')[0]).toBe(FIVE);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(false);
    expect(g.life('p1')).toBe(3);
    expect(idsOf(g, 'p1', 'characters')).toEqual([]);
    expect(leaderPower(g)).toBe(base);
    expect(idsOf(g, 'p1', 'trash')).toEqual([ID]); // the cost was paid
  });

  it('must not play a cost-2 copy of the name, a cost-5 card with another name, or a non-matching card', () => {
    for (const top of [TWO, ...OTHER_FIVE, V.c5]) {
      const g = start([top, V.c1, V.c2]);
      const base = leaderPower(g);
      activate(g, g.find('p1', 'characters', ID), 'activate');
      expect(g.eventsOfType('CardRevealed').length).toBeGreaterThan(0);
      expect(g.zone('p1', 'life')[0]!.card).toBe(top);
      expect(g.life('p1')).toBe(3);
      expect(leaderPower(g)).toBe(base);
    }
  });

  it("the Leader's +2000 lasts until the end of your opponent's next turn", () => {
    const g = start([FIVE, V.c1, V.c2]);
    const base = leaderPower(g);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    accept(g);
    pick(g, [g.leader('p1')]);
    g.act({ type: 'endTurn' });
    expect(leaderPower(g)).toBe(base + 2000); // during p2's turn
    g.act({ type: 'endTurn' });
    expect(leaderPower(g)).toBe(base); // gone on p1's next turn
  });

  it('with no Life cards it only trashes itself; it needs no Life to be offered', () => {
    const g = start([]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(true);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(idsOf(g, 'p1', 'trash')).toEqual([ID]);
    expect(g.eventsOfType('Anomaly')).toHaveLength(0);
  });
});
