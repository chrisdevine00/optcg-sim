/**
 * OP06-085 Kumacy (Character, Black, cost 2, 3000, Counter +1000, {Thriller Bark Pirates}).
 *
 * Card text: "[DON!! x2] [Your Turn] This Character gains +1000 power for every 5 cards in your trash."
 *
 * Rules: [DON!! x2] needs 2 or more DON!! cards given to this Character; each DON!! given also adds
 * +1000 to the Character on its controller's turn (CR 6-5-5-1 style), which is part of the numbers
 * below; [Your Turn] is the controller's own turn; the bonus is floor(trash / 5) x 1000.
 */
import { describe, expect, it } from 'vitest';
import { start, startTheirs, V } from './helpers-op06-ind-g3.ts';

const ID = 'OP06-085';
const trashOf = (n: number): string[] => Array.from({ length: n }, () => V.c1);

function mine(n: number, don = 2) {
  const active = 10 - don;
  return start({
    p1: { characters: [{ card: ID, don }], trash: trashOf(n) },
    mineDon: { active, rested: 0 },
  });
}

const power = (g: ReturnType<typeof mine>) => g.power(g.find('p1', 'characters', ID));

describe('OP06-085 Kumacy: [DON!! x2][Your Turn] +1000 power for every 5 cards in my trash', () => {
  it('2 DON!! and 10 cards in trash: 3000 + 2000 (2 DON!!) + 2000 = 7000', () => {
    expect(power(mine(10))).toBe(7000);
  });

  it('2 DON!! and 5 cards in trash: +1000 (6000)', () => {
    expect(power(mine(5))).toBe(6000);
  });

  it('2 DON!! and 4 cards in trash: no bonus (5000)', () => {
    expect(power(mine(4))).toBe(5000);
  });

  it('2 DON!! and 0 cards in trash: 5000', () => {
    expect(power(mine(0))).toBe(5000);
  });

  it('"for every 5": 9 cards is still only +1000 (6000)', () => {
    expect(power(mine(9))).toBe(6000);
  });

  it('15 cards in trash: +3000 (8000)', () => {
    expect(power(mine(15))).toBe(8000);
  });

  it('only 1 DON!! given ([DON!! x2] unmet): just the DON!! +1000 (4000) even with 10 cards in trash', () => {
    expect(power(mine(10, 1))).toBe(4000);
  });

  it('no DON!! given: 3000 even with 10 cards in trash', () => {
    expect(power(mine(10, 0))).toBe(3000);
  });

  it('3 DON!! given still counts as 2 or more: 3000 + 3000 + 2000 = 8000', () => {
    expect(power(mine(10, 3))).toBe(8000);
  });

  it("[Your Turn] only: on the opponent's turn the trash bonus (and the DON!! bonus) is gone: 3000", () => {
    const g = startTheirs({
      p1: { characters: [{ card: ID, don: 2 }], trash: trashOf(10) },
      mineDon: { active: 8, rested: 0 },
    });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(3000);
  });

  it("the opponent's trash is not counted", () => {
    const g = start({
      p1: { characters: [{ card: ID, don: 2 }], trash: trashOf(4) },
      p2: { trash: trashOf(10) },
      mineDon: { active: 8, rested: 0 },
    });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });
});
