/**
 * OP04-069 Mr.2.Bon.Kurei(Bentham) (Purple Character, cost 3, 4000, Counter +1000, {Baroque Works}).
 * "[On Your Opponent's Attack] DON!! -1: This Character's base power becomes the same as the power of
 * your opponent's attacking Leader or Character during this turn.
 *  [Trigger] DON!! -1: Play this card."
 *
 * Scenery: ST01-001 Luffy Leader (Red, 5000, 5 Life, no automatic text), OP02-006 Kingdew (cost 5, 7000),
 * OP01-023 Marco (cost 3, 5000), OP07-006 Sterry (cost 1, 1000), OP02-060 Mohji (cost 1, 3000, Life filler).
 */
import { queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  attack,
  chars,
  decision,
  endBattle,
  endTurn,
  hand,
  kind,
  pos,
  PW,
  VN,
  type Side,
} from './helpers-st37-38.ts';
import type { TestGame } from '../../fixtures/index.ts';

const BEN = 'OP04-069';
const MOHJI = 'OP02-060';

const donOf = (g: TestGame) => queries.don(g.state, 'p1');
const benPower = (g: TestGame) => g.power(at(g, 'p1', 'characters', BEN));

/** Answer a DON!! payment pick if the engine asks which DON!! to return. */
function payIfAsked(g: TestGame) {
  for (let i = 0; i < 3; i++) {
    const d = decision(g);
    if (d?.kind !== 'choose' || d.purpose !== 'cost') return;
    const pay = g
      .legal()
      .find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
    if (!pay) return;
    g.act(pay as never);
    if (g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
  }
}

/** p2 (active) attacks p1's Leader with `attacker` (instance) and stops at p1's first decision. */
function theyAttack(p1: Side, p2: Side, attackerCard?: string) {
  const g = pos({ characters: [BEN], ...p1 }, p2, 'p2');
  const attacker = attackerCard ? at(g, 'p2', 'characters', attackerCard) : g.leader('p2');
  attack(g, attacker, g.leader('p1'));
  return g;
}

const BIGLEADER: Side = {
  leader: { card: 'ST01-001', don: 2 },
  costArea: { active: 8, rested: 0 },
};

describe('OP04-069 Mr.2.Bon.Kurei (Bentham)', () => {
  it("[On Your Opponent's Attack] pay DON!! -1: base power becomes the attacking Leader power (5000 + 2 DON = 7000)", () => {
    const g = theyAttack({ costArea: { active: 3, rested: 0 } }, BIGLEADER);
    expect(kind(g)).toBe('optional');
    expect(benPower(g)).toBe(4000);
    act(g, { type: 'optional', accept: true });
    payIfAsked(g);
    expect(benPower(g)).toBe(7000);
    expect(donOf(g).active).toBe(2);
    expect(donOf(g).deck).toBe(8);
  });

  it('declining the cost leaves the power at 4000 and keeps all DON!!', () => {
    const g = theyAttack({ costArea: { active: 3, rested: 0 } }, BIGLEADER);
    act(g, { type: 'optional', accept: false });
    expect(benPower(g)).toBe(4000);
    expect(donOf(g).active).toBe(3);
  });

  it('follows an attacking Character as well (Kingdew 7000)', () => {
    const g = theyAttack({ costArea: { active: 2, rested: 0 } }, { characters: [VN.c5] }, VN.c5);
    act(g, { type: 'optional', accept: true });
    payIfAsked(g);
    expect(benPower(g)).toBe(7000);
    expect(donOf(g).active).toBe(1);
  });

  it('base power can go down: a 1000 power attacker makes Bentham 1000', () => {
    const g = theyAttack(
      { costArea: { active: 2, rested: 0 } },
      { characters: [PW.p1000] },
      PW.p1000,
    );
    act(g, { type: 'optional', accept: true });
    payIfAsked(g);
    expect(benPower(g)).toBe(1000);
  });

  it('also activates when the attack targets another of my Characters', () => {
    const g = pos(
      { characters: [BEN, { card: VN.c3, rested: true }], costArea: { active: 2, rested: 0 } },
      { characters: [VN.c5] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c5), at(g, 'p1', 'characters', VN.c3));
    expect(kind(g)).toBe('optional');
    act(g, { type: 'optional', accept: true });
    payIfAsked(g);
    expect(g.power(at(g, 'p1', 'characters', BEN))).toBe(7000);
  });

  it('cannot pay DON!! -1 with no DON!! on the field: no activation is offered, power stays 4000', () => {
    const g = theyAttack({ costArea: { active: 0, rested: 0 } }, { characters: [VN.c5] }, VN.c5);
    expect(kind(g)).not.toBe('optional');
    expect(benPower(g)).toBe(4000);
  });

  it('a rested DON!! can be returned to pay DON!! -1', () => {
    const g = theyAttack({ costArea: { active: 0, rested: 1 } }, { characters: [VN.c5] }, VN.c5);
    expect(kind(g)).toBe('optional');
    act(g, { type: 'optional', accept: true });
    payIfAsked(g);
    expect(benPower(g)).toBe(7000);
    expect(donOf(g).rested).toBe(0);
    expect(donOf(g).deck).toBe(10);
  });

  it('"during this turn": the new base power lasts to the end of the turn, then Bentham is 4000 again', () => {
    const g = theyAttack(
      { costArea: { active: 3, rested: 0 } },
      { characters: [VN.c5], deck: Array(10).fill('ST05-007') },
      VN.c5,
    );
    act(g, { type: 'optional', accept: true });
    payIfAsked(g);
    endBattle(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(benPower(g)).toBe(7000);
    endTurn(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(benPower(g)).toBe(4000);
  });

  it('[Trigger] DON!! -1: Play this card: pay a DON!! and Bentham enters the field', () => {
    const g = pos(
      { life: [BEN, MOHJI, MOHJI], costArea: { active: 3, rested: 0 } },
      { characters: [VN.c5] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c5), g.leader('p1'));
    endBattle1(g);
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    payIfAsked(g);
    expect(chars(g, 'p1')).toEqual([BEN]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(donOf(g).active).toBe(2);
    expect(g.life('p1')).toBe(2);
  });

  it('declining the [Trigger] adds Bentham to the hand and returns no DON!!', () => {
    const g = pos(
      { life: [BEN, MOHJI, MOHJI], costArea: { active: 3, rested: 0 } },
      { characters: [VN.c5] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c5), g.leader('p1'));
    endBattle1(g);
    act(g, { type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([BEN]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(donOf(g).active).toBe(3);
  });

  it('Q&A OP04-069: the [Trigger] cannot return DON!! without playing: with no DON!! it cannot be used', () => {
    const g = pos(
      { life: [BEN, MOHJI, MOHJI], costArea: { active: 0, rested: 0 } },
      { characters: [VN.c5] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c5), g.leader('p1'));
    endBattle1(g);
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
  });
});

/** No block, no counter, stop at the damage / [Trigger] decision. */
function endBattle1(g: TestGame) {
  act(g, { type: 'block', blocker: null });
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
}
