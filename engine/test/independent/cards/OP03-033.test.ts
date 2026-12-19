/**
 * OP03-033 Hatchan (Green Character, cost 4, 4000, Counter +2000, {Fish-Man}/{Arlong Pirates}/{East Blue}).
 * No effect text. "[Trigger] If your Leader has the [East Blue] type, play this card."
 * Q&A: if my Leader does not have {East Blue} I can still activate this [Trigger]; I must then
 * trash this card without playing it.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  canCounterWith,
  charsOf,
  donOf,
  finishBattle,
  handOf,
  kind,
  LD3,
  OPP,
  p2Swing,
  passBlock,
  pos,
  trashOf,
  useCounter,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-033';

/** p2 hits my Leader with a 7000 Character; the top Life card is Hatchan. */
function triggerSpot(leader: string) {
  const g = pos({ leader, life: [X, OPP.c1, OPP.c1] }, { characters: [OPP.c5] }, 'p2');
  p2Swing(g, OPP.c5);
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP03-033 Hatchan', () => {
  it('[Trigger] with an East Blue Leader: played from Life, for free', () => {
    const g = triggerSpot(LD3.kuro);
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(charsOf(g, 'p1')).toEqual([X]);
    expect(donOf(g, 'p1')).toEqual({ active: 10, rested: 0 });
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('[Trigger] works with another East Blue Leader (Nami OP03-040)', () => {
    const g = triggerSpot(LD3.nami);
    act(g, { type: 'trigger', activate: true });
    expect(charsOf(g, 'p1')).toEqual([X]);
  });

  it('Q&A: with a Leader that is not East Blue the [Trigger] can be activated, but Hatchan is trashed unplayed', () => {
    const g = triggerSpot(LD3.kid);
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(true);
    act(g, { type: 'trigger', activate: true });
    expect(charsOf(g, 'p1')).toEqual([]);
    expect(trashOf(g, 'p1')).toEqual([X]);
    expect(handOf(g)).toEqual([]);
  });

  it('declining the [Trigger] adds Hatchan to my hand', () => {
    const g = triggerSpot(LD3.kuro);
    act(g, { type: 'trigger', activate: false });
    expect(handOf(g)).toEqual([X]);
    expect(charsOf(g, 'p1')).toEqual([]);
  });

  it('a Character with no [On Play]: playing it from the hand costs 4 and nothing else happens', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c3] });
    act(g, { type: 'playCard', card: at(g, 'p1', 'hand', X) });
    expect(kind(g)).toBe('main');
    expect(donOf(g, 'p1')).toEqual({ active: 6, rested: 4 });
    expect(g.power(at(g, 'p1', 'characters', X))).toBe(4000);
  });

  it('Counter +2000: from hand it lifts a 5000 Leader to 7000 and stops a 6000 attacker', () => {
    const g = pos({ hand: [X] }, { characters: ['OP02-003'] }, 'p2'); // Atmos 6000
    p2Swing(g, 'OP02-003');
    act(g, { type: 'block', blocker: null });
    expect(canCounterWith(g, at(g, 'p1', 'hand', X))).toBe(true);
    useCounter(g, at(g, 'p1', 'hand', X), g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
    finishBattle(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('[Trigger] is not a Main Phase effect: Hatchan in hand has no activatable ability', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, {});
    expect(g.legal().some((a) => a.type === 'activate')).toBe(false);
  });

  it('after the [Trigger] play the Leader keeps its Life count minus the hit', () => {
    const g = triggerSpot(LD3.kuro);
    act(g, { type: 'trigger', activate: true });
    expect(g.zone('p1', 'life')).toHaveLength(2);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });
});
