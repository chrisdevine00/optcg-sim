/** OP05-020 Four Thousand-Brick Fist. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';
import { damageWith } from './triggers.ts';

const ID = 'OP05-020';
const P2000 = 'OP08-104';
const start = (opp: string[]) => {
  const g = mk({ hand: [ID], characters: [V.c1] }, { characters: opp });
  play(g, ID);
  return g;
};

describe('OP05-020 Four Thousand-Brick Fist', () => {
  it('[Main]: +2000 power to a Leader or Character, then K.O.s an opposing Character with 2000 power or less', () => {
    const g = start([P2000, V.c1]);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(5000);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p2', 'characters', P2000)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1]);
  });

  it('the +2000 may go to the Leader', () => {
    const g = start([P2000]);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('"Then" is not "If you do": the K.O. happens even when no power target was chosen', () => {
    const g = start([P2000]);
    none(g);
    pick(g, [g.find('p2', 'characters', P2000)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('both steps are "up to 1": may do neither', () => {
    const g = start([P2000]);
    none(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[Trigger]: up to 1 of your Leader or Characters gains +1000 power this turn', () => {
    const g = damageWith(ID, {});
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(KAIDO_POWER + 1000);
  });
});
const KAIDO_POWER = 5000;
