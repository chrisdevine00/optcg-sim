/** OP04-037 Flapping Thread. */
import { describe, expect, it } from 'vitest';
import {
  at,
  canPick,
  counterStep,
  dec,
  DP_LEADER,
  endCounter,
  pick,
  rested,
  takeDamage,
  triggerGame,
  trash,
  useCounter,
  V,
  DPC,
  none,
} from './helpers-op04g2.ts';

const ID = 'OP04-037';

describe('OP04-037 Flapping Thread', () => {
  const battle = (leader: string) =>
    counterStep(
      { leader, hand: [ID], characters: [DPC.c3], costArea: { active: 2, rested: 0 } },
      {},
      V.c4,
    );

  it('[Counter] with a {Donquixote Pirates} Leader: +2000 to a Leader or Character during this turn', () => {
    const g = battle(DP_LEADER);
    useCounter(g, ID);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, at(g, 'p1', 'characters', DPC.c3))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    endCounter(g);
    takeDamage(g);
    expect(g.life('p1')).toBe(3); // 7000 beats the 6000 attacker
    expect(g.power(g.leader('p1'))).toBe(7000); // "during this turn", not only this battle
  });

  it('"up to 1": may be used on nothing', () => {
    const g = battle(DP_LEADER);
    useCounter(g, ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('must not give power without a {Donquixote Pirates} Leader', () => {
    const g = battle('ST03-001');
    useCounter(g, ID);
    expect(dec(g)?.kind).toBe('counter');
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('[Trigger]: K.O.s a rested opposing Character with a cost of 4 or less (4 yes, 5 no, active no)', () => {
    const g = triggerGame(ID, {}, [rested(V.c4), rested(V.c5), V.c2]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(trash(g, 'p2')).toEqual([V.c4]);
  });

  it('[Trigger] works with any Leader and K.O.s nothing when no rested Character qualifies', () => {
    const g = triggerGame(ID, {}, [V.c2]);
    g.act({ type: 'trigger', activate: true });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(trash(g, 'p2')).toEqual([]);
  });
});
