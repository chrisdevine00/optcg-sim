/** OP06-080 Gecko Moria (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, expectDecision, none, pick, times } from './helpers.ts';
import { canPick, dn, mk, TBP, V } from './helpers-op06g3.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'OP06-080';
const BIG_TBP = 'OP14-101'; // Oars {Thriller Bark Pirates}, cost 8
const start = (leaderDon = 1, p1: object = {}) =>
  mk(
    {
      leader: { card: ID, don: leaderDon } as never,
      hand: [V.c1, TBP.c4],
      deck: [TBP.c2, V.c3, ...times(8, V.c1)],
      trash: [V.c2, BIG_TBP],
      costArea: dn(5),
      ...p1,
    },
    {},
  );
const attack = (g: TestGame) =>
  g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
const trashes = (g: TestGame) => g.zone('p1', 'trash').map((c) => c.card);

describe('OP06-080 Gecko Moria (Leader)', () => {
  it('[DON!! x1][When Attacking] rest 2 DON!!, trash 1 card: trashes 2 from the top of your deck, then plays up to 1 {Thriller Bark Pirates} Character with a cost of 4 or less from the trash', () => {
    const g = start();
    attack(g);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
    expect(trashes(g)).toEqual(expect.arrayContaining([V.c1, TBP.c2, V.c3]));
    expect(canPick(g, g.find('p1', 'trash', V.c2))).toBe(false); // not {Thriller Bark Pirates}
    expect(canPick(g, g.find('p1', 'trash', BIG_TBP))).toBe(false); // cost 8
    pick(g, [g.find('p1', 'trash', TBP.c2)]); // one of the two just milled
    expect(g.find('p1', 'characters', TBP.c2)).toBeTruthy();
  });

  it('QA-OP06 Q39: the card trashed as the cost may be the one played', () => {
    const g = start();
    attack(g);
    accept(g);
    pick(g, [g.find('p1', 'hand', TBP.c4)]);
    pick(g, [g.find('p1', 'trash', TBP.c4)]);
    expect(g.find('p1', 'characters', TBP.c4)).toBeTruthy();
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([V.c1]);
  });

  it('"up to 1": may play nothing (the 2 cards are still trashed)', () => {
    const g = start();
    attack(g);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'deck')).toHaveLength(8);
  });

  it('needs [DON!! x1]: with no DON!! given there is no [When Attacking]', () => {
    const g = start(0);
    attack(g);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('"You may": declining rests no DON!!, trashes nothing', () => {
    const g = start();
    attack(g);
    decline(g);
    expect(don(g, 'p1').rested).toBe(0);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    expectDecision(g, 'block', 'p2');
  });

  it('the 2 DON!! cost needs 2 active DON!!: with 1 active the effect cannot be used', () => {
    const g = start(1, { costArea: dn(1) });
    attack(g);
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
  });
});
