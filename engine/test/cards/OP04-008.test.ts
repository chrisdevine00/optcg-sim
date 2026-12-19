/** OP04-008 Chaka. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, V } from './helpers.ts';
import { attackLeader, canPick, finishBattle, mk } from './helpers-a09g1.ts';

const ID = 'OP04-008';
const VIVI = 'OP04-001'; // Leader [Nefeltari Vivi]
const COBRA = 'OP04-012'; // power 0 on the opponent's side during our turn
const start = (p1: object = {}, p2: object = {}) => {
  const g = mk(
    { leader: VIVI, characters: [{ card: ID, don: 1 }], costArea: { active: 9, rested: 0 }, ...p1 },
    { characters: [V.c1, V.c4, COBRA], ...p2 },
  );
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};
const opp = (g: ReturnType<typeof mk>) => g.zone('p2', 'characters').map((c) => c.card);

describe('OP04-008 Chaka', () => {
  it('[DON!! x1] [When Attacking] with [Nefeltari Vivi] as Leader: -3000 to up to 1 opponent Character, then K.O. one with 0 power or less', () => {
    const g = start({}, { characters: [V.c1, V.c4] });
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c1)]); // 3000 -> 0
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(opp(g)).toEqual([V.c4]);
  });

  it('QA-OP04 Q6: the K.O. may take a different Character than the one lowered', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(3000);
    pick(g, [g.find('p2', 'characters', COBRA)]);
    expect(opp(g)).toEqual([V.c1, V.c4]);
  });

  it('"up to 1": may lower nobody and K.O. nobody', () => {
    const g = start();
    none(g);
    none(g);
    expect(opp(g)).toEqual([V.c1, V.c4, COBRA]);
  });

  it('with another Leader nothing happens at all (the K.O. is inside the condition)', () => {
    const g = start({ leader: 'ST01-001' });
    expect(dec(g)?.kind).not.toBe('choose');
    finishBattle(g);
    expect(opp(g)).toEqual([V.c1, V.c4, COBRA]);
  });

  it('without a DON!! given to Chaka nothing happens', () => {
    const g = mk({ leader: VIVI, characters: [ID] }, { characters: [V.c1, COBRA] });
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).not.toBe('choose');
  });

  it('only opponent Characters can be lowered (not their Leader, not yours)', () => {
    const g = start();
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });
});
