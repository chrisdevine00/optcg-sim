/** OP06-027 Gyro. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, V } from './helpers.ts';
import { canPick, koByEffect, mk } from './helpers-a09g1.ts';

const ID = 'OP06-027';

describe('OP06-027 Gyro', () => {
  it('[On K.O.]: rest up to 1 opponent Character with cost 3 or less', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c3, V.c4] });
    koByEffect(g, 'p1', ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
  });

  it('"up to 1": may choose nobody', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c3] });
    koByEffect(g, 'p1', ID);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });

  it('boundary: cost 3 is allowed, cost 4 is not', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c4] });
    koByEffect(g, 'p1', ID);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
  });

  it('only opponent Characters, not their Leader', () => {
    const g = mk({ characters: [ID, V.c1] }, { characters: [V.c1] });
    koByEffect(g, 'p1', ID);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
  });

  it('does not fire while Gyro is on the field: the opponent Character stays active', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c3] });
    expectDecision(g, 'main', 'p1');
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });
});
