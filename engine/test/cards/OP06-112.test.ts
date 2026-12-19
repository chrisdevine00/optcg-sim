/** OP06-112 Raizo. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  dec,
  expectDecision,
  none,
  pick,
  PLAIN_BLUE,
  PURPLE,
  V,
} from './helpers.ts';
import { damageGame } from './helpers-hancock-rosi.ts';
import { attackLeader, fill, mk, names } from './helpers-op06g4.ts';
import { don } from './helpers.ts';

const ID = 'OP06-112';
const start = (opDon = { active: 3, rested: 0 }, hand = [V.c1, V.c2]) => {
  const g = mk({ characters: [ID], hand }, { costArea: opDon });
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP06-112 Raizo', () => {
  it('[When Attacking]: trashes 1 card from hand to rest up to 1 opponent DON!! card', () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    const before = don(g, 'p2');
    // the DON!! is chosen by class: take it if asked
    if (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    const after = don(g, 'p2');
    expect(after.rested).toBe(before.rested + 1 || 1);
    expect(after.active).toBe(2);
    expect(names(g, 'p1', 'trash')).toEqual([V.c1]);
  });
  it('"up to 1": may rest none', () => {
    const g = start();
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    if (dec(g)?.kind === 'choose') none(g);
    expect(don(g, 'p2').active).toBe(3);
  });
  it('the cost is optional: declined, no card is trashed and no DON!! rested', () => {
    const g = start();
    decline(g);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
    expect(don(g, 'p2').active).toBe(3);
  });
  it('with no active opponent DON!! the effect has nothing to rest (the cost is still paid)', () => {
    const g = start({ active: 0, rested: 3 });
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(don(g, 'p2')).toMatchObject({ active: 0, rested: 3 });
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });
  it('[Trigger]: plays this card when the opponent has 3 or less Life; not with 4', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE }, { life: fill(3, PURPLE) });
    g.act({ type: 'trigger', activate: true });
    expect(names(g, 'p1', 'characters')).toEqual([ID]);
    const h = damageGame(ID, { leader: PLAIN_BLUE }, { life: fill(4, PURPLE) });
    h.act({ type: 'trigger', activate: true });
    expect(names(h, 'p1', 'characters')).toEqual([]);
    expectDecision(h, 'main');
  });
});
