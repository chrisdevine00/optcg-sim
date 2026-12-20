/** P-025 Smoker. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { ch, finishBattle, koNow, mk, OPP, V } from './helpers-st0109g7.ts';

const ID = 'P-025';
const STRIKE = V.c7; // 9000, <Strike>
const SPECIAL = V.c6; // 8000, <Special>

/** p2's turn: `attacker` (a p2 Character) attacks the rested Smoker with `don` DON!! given. */
const battle = (attacker: string, don = 1, grant = false) => {
  const g = mk(
    { characters: [{ card: ID, rested: true, don }], costArea: { active: 5, rested: 0 } },
    { characters: [attacker] },
    OPP,
  );
  if (grant)
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'grantAttribute',
        target: ch(g, 'p2', attacker),
        attribute: 'Special',
        duration: { kind: 'thisTurn', turn: 4 },
        controller: 'p2',
      },
    }).state;
  g.act({ type: 'attack', attacker: ch(g, 'p2', attacker), target: ch(g, 'p1', ID) });
  finishBattle(g);
  return g;
};
const koed = (g: ReturnType<typeof battle>) => g.zone('p1', 'characters').length === 0;

describe('P-025 Smoker', () => {
  it('[DON!! x1]: a Character without the <Special> attribute cannot K.O. it in battle', () => {
    expect(koed(battle(STRIKE))).toBe(false);
  });

  it('a <Special> Character K.O.s it', () => {
    expect(koed(battle(SPECIAL))).toBe(true);
  });

  it('a Character that is given the <Special> attribute K.O.s it (current attribute)', () => {
    expect(koed(battle(STRIKE, 1, true))).toBe(true);
  });

  it('without a DON!! given there is no protection', () => {
    expect(koed(battle(STRIKE, 0))).toBe(true);
  });

  it('only Characters are named: a Leader of any attribute still K.O.s it (audit R8)', () => {
    const g = mk(
      { characters: [{ card: ID, rested: true, don: 1 }], costArea: { active: 5, rested: 0 } },
      { leader: 'ST01-001' }, // <Strike> Leader, 5000
      OPP,
    );
    g.act({ type: 'attack', attacker: g.leader('p2'), target: ch(g, 'p1', ID) });
    finishBattle(g);
    expect(koed(g)).toBe(true);
  });

  it('an effect K.O. is not stopped (battle only)', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 5, rested: 0 } },
      {},
      OPP,
    );
    koNow(g, ch(g, 'p1', ID));
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
