/**
 * P-155 Trafalgar Law (Yellow Character, cost 4, 5000, Counter +1000, {Supernovas}/{Heart Pirates}).
 * "[When Attacking] You may trash 1 card with a [Trigger] from your hand: Give up to 1 of your
 *  opponent's Characters -2000 power during this turn.
 *  [Trigger] If your opponent has 3 or less Life cards, play this card."
 *
 * Scenery: ST37-015 (Event with [Trigger]), OP01-009 Carrot (Character with [Trigger], vanilla),
 * OP01-023 Marco (no [Trigger]).
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  atMain,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  decline,
  endBattle,
  hand,
  kind,
  offered,
  pos,
  times,
  trash,
  VN,
} from './helpers-st37-38.ts';

const LAW = 'P-155';
const TRIG_EVENT = 'ST37-015';
const TRIG_CHAR = 'OP01-009';

function attackWithLaw(p1: Parameters<typeof pos>[0], p2chars: string[] = [VN.c4]) {
  const g = pos({ characters: [LAW], ...p1 }, { characters: p2chars });
  act(g, { type: 'attack', attacker: at(g, 'p1', 'characters', LAW), target: g.leader('p2') });
  return g;
}

describe('P-155 Law [When Attacking]', () => {
  it('trash a [Trigger] card: an opposing Character gets -2000 power this turn', () => {
    const g = attackWithLaw({ hand: [TRIG_EVENT, VN.c3] });
    expect(kind(g)).toBe('optional');
    accept(g);
    // Only the [Trigger] card can be paid (forced pick: the engine may not ask).
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([TRIG_EVENT]);
      choose(g, [g.find('p1', 'hand', TRIG_EVENT)]);
    }
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(trash(g)).toEqual([TRIG_EVENT]);
    expect(hand(g)).toEqual([VN.c3]);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(4000);
    endBattle(g);
  });

  it('a Character with [Trigger] is a valid cost too; both kinds are offered when both are in hand', () => {
    const g = attackWithLaw({ hand: [TRIG_EVENT, TRIG_CHAR, VN.c3] });
    accept(g);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([TRIG_CHAR, TRIG_EVENT].sort());
  });

  it('"you may": declining changes nothing', () => {
    const g = attackWithLaw({ hand: [TRIG_EVENT] });
    decline(g);
    expect(hand(g)).toEqual([TRIG_EVENT]);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
    endBattle(g);
  });

  it('no card with [Trigger] in hand: the cost cannot be paid', () => {
    const g = attackWithLaw({ hand: [VN.c3, VN.c2] });
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
    endBattle(g);
    expect(hand(g)).toHaveLength(2);
  });

  it('"up to 1": the card is trashed even when no target is picked', () => {
    const g = attackWithLaw({ hand: [TRIG_EVENT] }, [VN.c4, VN.c5]);
    accept(g);
    if (kind(g) === 'choose' && offered(g).includes(TRIG_EVENT))
      choose(g, [g.find('p1', 'hand', TRIG_EVENT)]);
    chooseNone(g);
    expect(trash(g)).toEqual([TRIG_EVENT]);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
    endBattle(g);
  });

  it('only one Character is reduced (-2000, not more)', () => {
    const g = attackWithLaw({ hand: [TRIG_EVENT] }, [VN.c4, VN.c5]);
    accept(g);
    if (kind(g) === 'choose' && offered(g).includes(TRIG_EVENT))
      choose(g, [g.find('p1', 'hand', TRIG_EVENT)]);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c5))).toBe(5000);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
    endBattle(g);
  });
});

describe('P-155 Law [Trigger]', () => {
  function lifeTrigger(oppLife: number) {
    const g = pos(
      { life: [LAW, VN.mohji, VN.mohji] },
      { characters: [VN.c4], life: times(oppLife, VN.mohji) },
      'p2',
    );
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c4), target: g.leader('p1') });
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    return g;
  }

  it('opponent has 3 Life (boundary): activating plays Law', () => {
    const g = lifeTrigger(3);
    act(g, { type: 'trigger', activate: true });
    expect(chars(g)).toEqual([LAW]);
    expect(hand(g)).toEqual([]);
  });

  it('opponent has 4 Life: the [Trigger] does nothing and Law is not played', () => {
    const g = lifeTrigger(4);
    if (g.legal().some((a) => a.type === 'trigger' && a.activate)) {
      act(g, { type: 'trigger', activate: true });
    } else {
      act(g, { type: 'trigger', activate: false });
    }
    expect(chars(g)).toEqual([]);
  });

  it('opponent has 1 Life: plays', () => {
    const g = lifeTrigger(1);
    act(g, { type: 'trigger', activate: true });
    expect(chars(g)).toEqual([LAW]);
    expect(atMain(g, 'p2')).toBe(true);
  });
});
