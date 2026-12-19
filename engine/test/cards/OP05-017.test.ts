/** OP05-017 Lindbergh. */
import { describe, expect, it } from 'vitest';
import { dec, KAIDO, none, pick, V } from './helpers.ts';
import { attackLeader, canPick, mk } from './helpers-a09g1.ts';
import { damageWith } from './triggers.ts';

const ID = 'OP05-017';
const MULTI = 'OP05-002';

const attack = (don: number, opp: string[]) => {
  const g = mk(
    { characters: [{ card: ID, don }], costArea: { active: 3, rested: 0 } },
    { characters: opp },
  );
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP05-017 Lindbergh', () => {
  it('[When Attacking]: with 7000 power or more, K.O.s up to 1 opposing Character with 3000 power or less', () => {
    const g = attack(2, [V.c1, V.c2]);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // 4000
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
  });

  it('boundary: under 7000 power (1 DON!! = 6000) nothing happens', () => {
    const g = attack(1, [V.c1]);
    expect(dec(g)?.kind).toBe('block');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = attack(2, [V.c1]);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[Trigger]: trash 1 card from hand; with a multicolored Leader this card is played', () => {
    const g = damageWith(ID, { leader: MULTI, hand: [V.c1] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('[Trigger]: with a Leader of one color this card is not played', () => {
    const g = damageWith(ID, { leader: KAIDO, hand: [V.c1] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
