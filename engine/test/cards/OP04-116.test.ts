/** OP04-116 Diable Jambe Joue Shot. */
import { describe, expect, it } from 'vitest';
import { none, pick, V } from './helpers.ts';
import { canPick } from './helpers-a09g1.ts';
import { trigGame } from './helpers-a10g4.ts';
import { counterStep, donArea, SHC_LEADER, useCounter } from './helpers-luffyace.ts';

const ID = 'OP04-116';
const start = (p1life: number, p2life: number) => {
  const g = counterStep(
    {
      leader: SHC_LEADER,
      hand: [ID],
      life: Array.from({ length: p1life }, () => V.c1),
      ...donArea(3),
    },
    { life: Array.from({ length: p2life }, () => V.c1), characters: [V.c2, V.c3] },
  );
  useCounter(g, ID);
  return g;
};

describe('OP04-116 Diable Jambe Joue Shot', () => {
  it('[Counter]: +6000 power during this battle on a Leader or Character', () => {
    const g = start(3, 3);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(11000);
  });

  it('then, with a total of 4 or less Life, K.O.s an opposing Character with cost 2 or less', () => {
    const g = start(2, 2);
    pick(g, [g.leader('p1')]);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c2]);
  });

  it('with a total of 5 Life there is no K.O.', () => {
    const g = start(3, 2);
    pick(g, [g.leader('p1')]);
    expect(g.zone('p2', 'trash')).toEqual([]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toContain(V.c2);
  });

  it('"Then, if": the K.O. happens even when the boost is declined', () => {
    const g = start(1, 1);
    none(g);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c2]);
  });

  it('[Trigger]: draws 1 card', () => {
    const g = trigGame(ID, { deck: [V.c5, V.c2] });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([V.c5]);
  });
});
