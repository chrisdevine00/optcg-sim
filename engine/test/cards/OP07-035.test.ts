/** OP07-035 Karmic Punishment. */
import { describe, expect, it } from 'vitest';
import { endCounter, expectDecision, pick } from './helpers.ts';
import {
  canPick,
  counterStep,
  damageWithP2,
  GREEN_LEADER,
  useCounter,
  V,
} from './helpers-op07g1.ts';

const ID = 'OP07-035';

const start = (mine: string[]) =>
  counterStep({
    leader: GREEN_LEADER,
    hand: [ID],
    characters: mine,
    costArea: { active: 2, rested: 0 },
  });

describe('OP07-035 Karmic Punishment', () => {
  it('[Counter] with 3 or more Characters: +2000 and then an additional +1000 on the same card (+3000)', () => {
    const g = start([V.c1, V.c2, V.c3]);
    useCounter(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(7000); // 4000 + 3000
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('with only 2 Characters it is +2000 only', () => {
    const g = start([V.c1, V.c2]);
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('the +1000 goes to the card chosen for the +2000, not to another', () => {
    const g = start([V.c1, V.c2, V.c3]);
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(4000);
  });

  it('"up to 1": with no card chosen nothing is boosted', () => {
    const g = start([V.c1, V.c2, V.c3]);
    useCounter(g, ID);
    g.act({ type: 'done' });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(4000);
    endCounter(g);
  });

  it("[Trigger]: K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less", () => {
    const g = damageWithP2(ID, { leader: GREEN_LEADER }, [
      V.c7,
      { card: V.c4, rested: true },
      { card: V.c6, rested: true },
      V.c3,
    ]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false); // cost 6
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // active
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7, V.c6, V.c3]);
  });
});
