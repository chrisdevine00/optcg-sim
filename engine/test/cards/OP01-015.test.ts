/** OP01-015 Tony Tony.Chopper. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, none, pick, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP01-015';
const SHC3 = 'ST01-008'; // {Straw Hat Crew} cost 3
const SHC4 = 'OP02-043'; // {Straw Hat Crew} cost 4
const SHC5 = 'OP02-039'; // {Straw Hat Crew} cost 5
const start = (don: number, trash: string[]) => {
  const g = mk({
    characters: [{ card: ID, don }],
    costArea: { active: 5, rested: 0 },
    hand: [V.c1, V.c2],
    trash,
  });
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  return g;
};

describe('OP01-015 Tony Tony.Chopper', () => {
  it('[DON!! x1] [When Attacking] you may trash 1 card from your hand: add a {Straw Hat Crew} Character cost 4 or less from the trash to your hand', () => {
    const g = start(1, [SHC3, SHC5, V.c3]);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'trash', SHC3))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', SHC5))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', V.c3))).toBe(false);
    pick(g, [g.find('p1', 'trash', SHC3)]);
    expect(hand(g, 'p1').sort()).toEqual([V.c2, SHC3].sort());
  });

  it('the card trashed for the cost may itself be the one added (it is in the trash when the effect resolves)', () => {
    const h = mk({
      characters: [{ card: ID, don: 1 }],
      costArea: { active: 5, rested: 0 },
      hand: [SHC4],
    });
    h.act({ type: 'attack', attacker: h.find('p1', 'characters', ID), target: h.leader('p2') });
    accept(h);
    pick(h, [h.find('p1', 'hand', SHC4)]);
    pick(h, [h.find('p1', 'trash', SHC4)]);
    expect(hand(h, 'p1')).toEqual([SHC4]);
  });

  it('the cost may be declined: nothing is trashed or added', () => {
    const g = start(1, [SHC3]);
    decline(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });

  it('"up to 1": may add nothing after paying', () => {
    const g = start(1, [SHC3]);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('without a DON!! given it does not trigger', () => {
    const g = start(0, [SHC3]);
    expect(dec(g)?.kind).toBe('block');
  });

  it('another [Tony Tony.Chopper] in the trash is excluded by name', () => {
    const g = start(1, [ID, SHC3]);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(canPick(g, g.find('p1', 'trash', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', SHC3))).toBe(true);
  });
});
