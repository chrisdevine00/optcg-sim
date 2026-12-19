/** OP04-018 Enchanting Vertigo Dance. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';
import { damageWith } from './triggers.ts';

const ID = 'OP04-018';
const ALA_LEADER = 'OP04-001';
const start = (leader = ALA_LEADER) => {
  const g = mk({ leader, hand: [ID] }, { characters: [V.c4, V.c3, V.c2] });
  play(g, ID);
  return g;
};

describe('OP04-018 Enchanting Vertigo Dance', () => {
  it('[Main]: with an {Alabasta} Leader, gives up to 2 opponent Characters -2000 power during this turn', () => {
    const g = start();
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max).toBe(2);
    pick(g, [g.find('p2', 'characters', V.c4), g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', V.c2))).toBe(4000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('QA-OP04 Q11: two different Characters, never -4000 on one (a chosen Character is not offered again)', () => {
    const g = start();
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max).toBe(2);
    g.act({ type: 'pick', choice: g.find('p2', 'characters', V.c4) });
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
  });

  it('only opponent Characters (not their Leader)', () => {
    const g = start();
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('"up to 2": may choose fewer or nobody', () => {
    const g = start();
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });

  it('with a Leader that is not {Alabasta} nothing happens', () => {
    const g = start('ST01-001');
    expect(dec(g)?.kind).toBe('main');
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });

  it('[Trigger]: activates its own [Main] effect', () => {
    const g = damageWith(ID, { leader: ALA_LEADER });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(7000);
  });
});
