/**
 * ST11-005 I'm invincible (Event, Green, cost 3, {FILM}/{Music}).
 * "[Main] Set up to 1 of your [Uta] Leader as active.
 *  [Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  choose,
  chooseNone,
  choices,
  don,
  endBattle,
  endTurn,
  kind,
  LD,
  playFromHand,
  pos,
  ST10,
  trash,
  VN,
} from './helpers-st10-14-ind-g1.ts';
import { attack, passBlock } from '../helpers.ts';

const U = 'ST11-005';
const utaRested = { card: ST10.uta, rested: true };
const leaderRested = (g: ReturnType<typeof pos>) => g.zone('p1', 'leader')[0]!.rested;

describe("ST11-005 I'm invincible", () => {
  it('[Main] sets my rested [Uta] Leader as active and costs 3 DON!!', () => {
    const g = pos({ leader: utaRested, hand: [U] }, {});
    expect(leaderRested(g)).toBe(true);
    playFromHand(g, U);
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    expect(leaderRested(g)).toBe(false);
    expect(don(g, 'p1').rested).toBe(3);
    expect(trash(g)).toEqual([U]);
  });

  it('the only target offered is the Leader', () => {
    const g = pos({ leader: utaRested, hand: [U], characters: [VN.c3] }, {});
    playFromHand(g, U);
    if (kind(g) === 'choose') expect(choices(g)).toEqual([g.leader('p1')]);
    expect(kind(g) === 'choose' || leaderRested(g) === false).toBe(true);
  });

  it('"up to 1": may set nothing, the Leader stays rested', () => {
    const g = pos({ leader: utaRested, hand: [U] }, {});
    playFromHand(g, U);
    chooseNone(g);
    expect(leaderRested(g)).toBe(true);
  });

  it('a Leader that is not [Uta] cannot be set active', () => {
    const g = pos({ leader: { card: ST10.law, rested: true }, hand: [U] }, {});
    playFromHand(g, U);
    if (kind(g) === 'choose') {
      expect(choices(g)).toEqual([]);
      chooseNone(g);
    }
    expect(leaderRested(g)).toBe(true);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('my [Uta] Leader already active: nothing changes', () => {
    const g = pos({ leader: ST10.uta, hand: [U] }, {});
    playFromHand(g, U);
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    expect(leaderRested(g)).toBe(false);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it("the opponent's Leader is never touched (their rested Leader stays rested)", () => {
    const g = pos({ leader: utaRested, hand: [U] }, { leader: { card: LD.luffy, rested: true } });
    playFromHand(g, U);
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    expect(g.zone('p2', 'leader')[0]!.rested).toBe(true);
  });

  it('the set-active Leader can attack again this turn', () => {
    const g = pos({ leader: ST10.uta, hand: [U] }, {});
    attack(g, g.leader('p1'), g.leader('p2'));
    endBattle(g);
    expect(leaderRested(g)).toBe(true);
    playFromHand(g, U);
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    expect(leaderRested(g)).toBe(false);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === g.leader('p1'))).toBe(true);
  });

  /** p2 attacks p1's Leader; the top Life card is the event; p1 activates its [Trigger]. */
  function triggered(p1: Record<string, unknown> = {}) {
    const g = pos({ life: [U, VN.mohji, VN.mohji], ...p1 }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    passBlock(g);
    for (let i = 0; i < 5 && kind(g) === 'counter'; i++) act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    return g;
  }

  it('[Trigger]: my Leader gains +1000 power during this turn', () => {
    const g = triggered();
    expect(kind(g)).toBe('choose');
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('[Trigger]: may instead boost one of my Characters', () => {
    const g = triggered({ characters: [VN.c3] });
    expect(choices(g).sort()).toEqual([g.leader('p1'), at(g, 'p1', 'characters', VN.c3)].sort());
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(6000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: "up to 1": may choose nothing', () => {
    const g = triggered();
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("[Trigger]: the +1000 lasts only this turn (gone after the opponent's turn ends)", () => {
    const g = triggered();
    choose(g, [g.leader('p1')]);
    endBattle(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
