/** OP08-096 People's Dreams Don't Ever End!!. */
import { describe, expect, it } from 'vitest';
import { accept, none, pick, trash } from './helpers.ts';
import { canPick, counterGame, ids, triggerGame, V } from './helpers-op08g4.ts';

const ID = 'OP08-096';
const BLACK3 = 'OP02-116'; // Yamakaji, black, cost 3
const BLACK6 = 'EB01-041'; // Crocus, black, cost 6
const EVENT_HI = 'OP03-056'; // Event, cost 3 (not 6)

describe('OP08-096 People\'s Dreams Don\'t Ever End!!', () => {
  it('[Counter]: trashes the top card; with cost 6 or more, +5000 power during this battle', () => {
    const g = counterGame(ID, { leader: 'ST01-001', deck: [BLACK6, V.c1, V.c1] });
    expect(trash(g, 'p1')).toEqual([BLACK6, ID]);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(10000);
  });

  it('a cost 5 card gives nothing (boundary)', () => {
    const g = counterGame(ID, { leader: 'ST01-001', deck: [V.c5, V.c1] });
    expect(trash(g, 'p1')).toEqual([V.c5, ID]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the cost of an Event counts too; a cost 3 Event does not reach 6', () => {
    const g = counterGame(ID, { leader: 'ST01-001', deck: [EVENT_HI, V.c1] });
    expect(trash(g, 'p1')).toEqual([EVENT_HI, ID]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('an empty deck trashes nothing and gains nothing', () => {
    const g = counterGame(ID, { leader: 'ST01-001', deck: [] });
    expect(g.zone('p1', 'deck')).toHaveLength(0);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: plays up to 1 black Character with cost 3 or less from your trash', () => {
    const g = triggerGame(ID, { trash: [BLACK3, BLACK6, V.c1] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'trash', BLACK6))).toBe(false); // cost 6
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(false); // not black
    pick(g, [g.find('p1', 'trash', BLACK3)]);
    expect(ids(g, 'p1', 'characters')).toEqual([BLACK3]);
  });

  it('[Trigger]: "up to 1", may play nothing', () => {
    const g = triggerGame(ID, { trash: [BLACK3] });
    g.act({ type: 'trigger', activate: true });
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });
});
