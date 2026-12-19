/** ST13-001 Sabo (Leader). */
import { describe, expect, it } from 'vitest';
import { activate, canPick, don, idsOf, mk, none, offeredAb, pick, V } from './helpers-a09g4.ts';

const ID = 'ST13-001';
const CA = { active: 5, rested: 0 };
const start = (characters: (string | { card: string; don: number })[], p1: object = {}) =>
  mk({ characters, leader: { card: ID, don: 1 }, costArea: CA, ...p1 }, {}, ID);
const sabo = (g: ReturnType<typeof start>) => g.leader('p1');

describe('ST13-001 Sabo', () => {
  it('adds a Character (cost 3+, power 7000+) to the top of your Life face-up, then +2000 to a Character', () => {
    // V.c5 (cost 5, 7000) is the only qualifying Character: it is the cost at once.
    const g = start([V.c5, V.c1]);
    activate(g, sabo(g), 'activate');
    expect(g.life('p1')).toBe(4);
    expect(g.zone('p1', 'life')[0]).toMatchObject({ card: V.c5, faceUp: true });
    expect(idsOf(g, 'p1', 'characters')).toEqual([V.c1]);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(5000);
    expect(g.eventsOfType('Anomaly')).toHaveLength(0);
  });

  it('the cost Character needs cost 3 or more AND 7000 power or more (cost 4 / 6000 and cost 2 / 4000 are not offered)', () => {
    const g = start([V.c4, V.c2, V.c7, V.c5]);
    activate(g, sabo(g), 'activate');
    expect(canPick(g, g.find('p1', 'characters', V.c7))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(false); // 6000 power
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false); // cost 2
  });

  it('QA-ST13 Q1: a Character whose power was raised to 7000 by a DON!! card qualifies, and its DON!! returns rested', () => {
    const g = start([{ card: V.c4, don: 1 }, V.c1]);
    expect(g.power(g.find('p1', 'characters', V.c4))).toBe(7000);
    expect(offeredAb(g, sabo(g), 'activate')).toBe(true);
    const before = don(g, 'p1');
    activate(g, sabo(g), 'activate');
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c4);
    expect(g.life('p1')).toBe(4);
    const after = don(g, 'p1');
    expect(after.given).toBe(before.given - 1); // the DON!! left the Character...
    expect(after.rested).toBe(before.rested + 1); // ...and went to the cost area rested
  });

  it('"up to 1": the +2000 may be given to nobody; the cost is still paid', () => {
    const g = start([V.c5, V.c1]);
    activate(g, sabo(g), 'activate');
    none(g);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
    expect(g.life('p1')).toBe(4);
  });

  it("the +2000 goes to Characters only (not the Leader) and lasts through the opponent's turn", () => {
    const g = start([V.c5, V.c1]);
    activate(g, sabo(g), 'activate');
    expect(canPick(g, sabo(g))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(5000); // still on p2's turn
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000); // ended at the start of p1's turn
  });

  it('must not be offered without [DON!! x1], with no qualifying Character, or twice in a turn', () => {
    const noDon = mk({ characters: [V.c5], leader: ID, costArea: CA }, {}, ID);
    expect(offeredAb(noDon, noDon.leader('p1'), 'activate')).toBe(false);

    const noneOk = start([V.c4, V.c2]);
    expect(offeredAb(noneOk, sabo(noneOk), 'activate')).toBe(false);

    const g = start([V.c5, V.c7]);
    activate(g, sabo(g), 'activate');
    pick(g, [g.find('p1', 'characters', V.c5)]);
    none(g);
    expect(offeredAb(g, sabo(g), 'activate')).toBe(false); // once per turn
  });
});
