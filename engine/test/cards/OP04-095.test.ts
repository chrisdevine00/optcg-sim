/** OP04-095 Barrier!!. QA-OP04 Q55, Q56. */
import { describe, expect, it } from 'vitest';
import { none, pick, times, V } from './helpers.ts';
import { damageWith } from './helpers-op04g3.ts';
import { canPick, counterStep, OTHER_LEADER, useCounter } from './helpers-op04g4.ts';

const ID = 'OP04-095';
const under = (trashN: number) =>
  counterStep({
    leader: OTHER_LEADER,
    hand: [ID],
    characters: [V.c3],
    trash: times(trashN, V.c1),
    costArea: { active: 3, rested: 0 },
  });

describe('OP04-095 Barrier!!', () => {
  it('[Counter] +2000 this battle with fewer than 15 cards in the trash', () => {
    const g = under(3);
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000 + 2000);
  });

  it('QA-OP04 Q55: with 14 in the trash plus this Event (15), one card gets +4000 in total', () => {
    const g = under(14);
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000 + 4000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('boundary: 13 plus this Event is 14, only +2000', () => {
    const g = under(13);
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000 + 2000);
  });

  it('QA-OP04 Q56: two cards cannot be chosen; the additional +2000 goes to the same Character', () => {
    const g = under(20);
    useCounter(g, ID);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000 + 4000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": choosing nobody gives no boost at all, however full the trash', () => {
    const g = under(20);
    useCounter(g, ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('[Trigger] draw 2 cards and trash 1 card from your hand', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: true });
    const drawn = g.zone('p1', 'hand').map((c) => c.instance);
    expect(drawn).toHaveLength(2);
    pick(g, [drawn[0]!]);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });
});
