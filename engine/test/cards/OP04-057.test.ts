/** OP04-057 Dragon Twister Demolition Breath. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, V } from './helpers.ts';
import { canPick, counterStep, damageWith, ids, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-057';
const counter = (p1c: string[] = [], p2c: string[] = []) =>
  counterStep(
    { leader: WS_LEADER, hand: [ID], characters: p1c, costArea: { active: 5, rested: 0 } },
    { characters: p2c },
  );
const use = (g: ReturnType<typeof counter>) =>
  g.act({ type: 'activate', card: g.find('p1', 'hand', ID), ability: 'counter' });

describe('OP04-057 Dragon Twister Demolition Breath', () => {
  it('[Counter] +4000 power to your Leader during this battle, then places a cost-1-or-less Character at the bottom', () => {
    const g = counter([], [V.c1]);
    use(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(ids(g, 'p2', 'characters')).toHaveLength(1); // only the attacker remains
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c1);
  });

  it('the +4000 may go to a Character; your own cost-1 Character may be placed', () => {
    const g = counter([V.c1, V.c4]);
    use(g);
    pick(g, [g.find('p1', 'characters', V.c4)]);
    expect(g.power(g.find('p1', 'characters', V.c4))).toBe(10000);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c1);
  });

  it('a cost-2 Character is not a candidate for the placement', () => {
    const g = counter([], [V.c2]);
    use(g);
    pick(g, [g.leader('p1')]);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
  });

  it('"up to 1": both parts may be skipped', () => {
    const g = counter([], [V.c1]);
    use(g);
    none(g);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(ids(g, 'p2', 'characters')).toContain(V.c1);
  });

  it("[Trigger] returns a Character with a cost of 6 or less to its owner's hand", () => {
    const g = damageWith(ID, { leader: WS_LEADER, characters: [V.c6, V.c7] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c6)]);
    expect(ids(g, 'p1', 'hand')).toContain(V.c6);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c7]);
  });
});
