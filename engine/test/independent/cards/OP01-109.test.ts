/**
 * OP01-109 Who's.Who (Purple Character, cost 2, 3000, Counter +1000, {Animal Kingdom Pirates}).
 * "[DON!! x1] [Your Turn] If you have 8 or more DON!! cards on your field, this Character gains
 * +1000 power."
 * Scenery arithmetic: each DON!! given to a Character is +1000 power on its owner's turn only, so a
 * Who's.Who with `n` DON!! given has 3000 + 1000n, plus 1000 when its effect applies.
 * Q&A (DON!! count): every DON!! on the field counts: Leader area, Character area, Stage area and
 * cost area (active, rested or given).
 */
import { describe, expect, it } from 'vitest';
import { endTurn, mine, SC, theirs } from './helpers-op01-ind-g5.ts';

const U = 'OP01-109';

const power = (g: ReturnType<typeof mine>) => g.power(g.find('p1', 'characters', U));

describe('OP01-109 Who’s.Who', () => {
  it('1 DON!! given and 8 DON!! on the field in all: +1000 on top of the DON!! power (5000)', () => {
    const g = mine({ characters: [{ card: U, don: 1 }], costArea: { active: 7, rested: 0 } });
    expect(power(g)).toBe(5000);
  });

  it('7 DON!! on the field: no +1000 (only the 1000 of the given DON!!)', () => {
    const g = mine({ characters: [{ card: U, don: 1 }], costArea: { active: 6, rested: 0 } });
    expect(power(g)).toBe(4000);
  });

  it('10 DON!! on the field: still only +1000 (not cumulative)', () => {
    const g = mine({ characters: [{ card: U, don: 1 }], costArea: { active: 9, rested: 0 } });
    expect(power(g)).toBe(5000);
  });

  it('[DON!! x1]: with no DON!! given to it there is no bonus even with 10 DON!! on the field', () => {
    const g = mine({ characters: [U], costArea: { active: 10, rested: 0 } });
    expect(power(g)).toBe(3000);
  });

  it('rested DON!! in the cost area count towards the 8', () => {
    const g = mine({ characters: [{ card: U, don: 1 }], costArea: { active: 3, rested: 4 } });
    expect(power(g)).toBe(5000);
  });

  it('DON!! given to other Characters count towards the 8', () => {
    const g = mine({
      characters: [
        { card: U, don: 1 },
        { card: SC.gordon, don: 3 },
      ],
      costArea: { active: 4, rested: 0 },
    });
    expect(power(g)).toBe(5000);
  });

  it('DON!! given to the Leader count towards the 8', () => {
    const g = mine({
      leader: { card: 'ST04-001', don: 2 },
      characters: [{ card: U, don: 1 }],
      costArea: { active: 5, rested: 0 },
    });
    expect(power(g)).toBe(5000);
  });

  it('only on its owner’s turn: on the opponent’s turn there is no bonus', () => {
    const g = theirs({ characters: [{ card: U, don: 1 }], costArea: { active: 9, rested: 0 } });
    expect(g.power(g.find('p1', 'characters', U))).toBe(3000);
  });

  it('the opponent’s DON!! do not count', () => {
    const g = mine(
      { characters: [{ card: U, don: 1 }], costArea: { active: 3, rested: 0 } },
      { costArea: { active: 10, rested: 0 } },
    );
    expect(power(g)).toBe(4000);
  });

  it('the bonus ends with the turn', () => {
    const g = mine({ characters: [{ card: U, don: 1 }], costArea: { active: 9, rested: 0 } });
    expect(power(g)).toBe(5000);
    endTurn(g);
    expect(g.power(g.find('p1', 'characters', U))).toBe(3000);
  });
});
