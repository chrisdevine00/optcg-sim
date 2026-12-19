/**
 * OP01-083 Mr.1(Daz.Bonez) (Blue Character, cost 2, 3000, Counter +1000, {Baroque Works}).
 * Card text: "[DON!! x1] [Your Turn] If your Leader has the "Baroque Works" type, this Character gains
 * +1000 power for every 2 Events in your trash."
 * A DON!! card attached to a Character also gives it +1000 power during its owner's turn (CR 6-5-5-2),
 * so the expected numbers below add that 1000 per attached DON!!.
 */
import { describe, expect, it } from 'vitest';
import { at, C4, L4, pos, S4, VN } from './helpers-op01-ind-g4.ts';

const U = C4.mr1;
const EVENTS = [C4.agents, C4.spada, C4.cutlass, C4.bwEvent, S4.otherEvent];

/** Mr.1 power on p1's turn with `don` DON!! given, a given Leader and a trash. */
function mr1Power(leader: string, don: number, trash: string[], who: 'p1' | 'p2' = 'p1') {
  const mine = { leader, characters: [{ card: U, don }], trash };
  const g = who === 'p1' ? pos(mine) : pos(mine, {}, 'p2');
  return g.power(at(g, 'p1', 'characters', U));
}

describe('OP01-083 Mr.1(Daz.Bonez)', () => {
  it('with 0 Events in the trash the power is its printed 3000 plus the DON!! bonus', () => {
    expect(mr1Power(L4.croc, 1, [])).toBe(4000);
  });

  it('1 Event in the trash is not enough for a bonus: "for every 2"', () => {
    expect(mr1Power(L4.croc, 1, [EVENTS[0]!])).toBe(4000);
  });

  it('2 Events: +1000', () => {
    expect(mr1Power(L4.croc, 1, EVENTS.slice(0, 2))).toBe(5000);
  });

  it('3 Events: still +1000', () => {
    expect(mr1Power(L4.croc, 1, EVENTS.slice(0, 3))).toBe(5000);
  });

  it('4 Events: +2000', () => {
    expect(mr1Power(L4.croc, 1, EVENTS.slice(0, 4))).toBe(6000);
  });

  it('5 Events: +2000', () => {
    expect(mr1Power(L4.croc, 1, EVENTS)).toBe(6000);
  });

  it('only Events count: Characters in the trash add nothing', () => {
    expect(mr1Power(L4.croc, 1, [VN.c1, VN.c2, VN.c3, VN.c4, EVENTS[0]!])).toBe(4000);
  });

  it('without a DON!! attached the effect is off: only the printed 3000', () => {
    expect(mr1Power(L4.croc, 0, EVENTS.slice(0, 4))).toBe(3000);
  });

  it('a Leader without the "Baroque Works" type gets no bonus (only the DON!! +1000)', () => {
    expect(mr1Power(L4.luffy, 1, EVENTS.slice(0, 4))).toBe(4000);
  });

  it('[Your Turn] only: on the opponent’s turn the Events add nothing', () => {
    expect(mr1Power(L4.croc, 1, EVENTS.slice(0, 4), 'p2')).toBe(3000);
  });

  it('the opponent’s trash does not count', () => {
    const g = pos(
      { leader: L4.croc, characters: [{ card: U, don: 1 }], trash: [] },
      { trash: EVENTS.slice(0, 4) },
    );
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(4000);
  });
});
