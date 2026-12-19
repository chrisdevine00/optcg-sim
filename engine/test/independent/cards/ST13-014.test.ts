/**
 * ST13-014 Monkey.D.Luffy (cost 2, 2000, Counter +1000).
 * "[Activate: Main] You may trash this Character: Reveal 1 card from the top of your Life cards. If
 * that card is a [Monkey.D.Luffy] with a cost of 5, you may play that card. If you do, up to 1 of your Leader
 * gains +2000 power until the end of your opponent's next turn."
 */
import { describe, expect, it } from 'vitest';
import { at, chars, endTurn, pos, trash } from './helpers-st37-38.ts';
import { activateMain, lifeOf, power, settle, up } from './helpers-st10-14-ind-g3.ts';

const ME = 'ST13-014';
const N5 = 'ST13-015'; // a [Monkey.D.Luffy] with cost 5
const N4 = 'P-022'; // a [Monkey.D.Luffy] with cost 4
const OTHER5 = 'ST22-010'; // a cost 5 Character with another name
const MOHJI = 'OP02-060';

function setup(life: (string | { card: string; faceUp: boolean })[], extra: string[] = []) {
  return pos({ characters: [ME, ...extra], life });
}

function run(g: ReturnType<typeof setup>, play = true) {
  activateMain(g, at(g, 'p1', 'characters', ME));
  settle(g, play);
}

describe('ST13-014 Monkey.D.Luffy', () => {
  it('top Life card is a [Monkey.D.Luffy] with cost 5: it is played, Life drops by 1, this Character is trashed as the cost', () => {
    const g = setup([N5, MOHJI, MOHJI]);
    run(g);
    expect(chars(g)).toEqual([N5]);
    expect(lifeOf(g)).toHaveLength(2);
    expect(trash(g)).toContain(ME);
  });

  it('a face-up top Life card is played the same way', () => {
    const g = setup([up(N5), MOHJI, MOHJI]);
    run(g);
    expect(chars(g)).toEqual([N5]);
    expect(lifeOf(g)).toHaveLength(2);
  });

  it('only the top card is looked at: a matching card second from the top is not played', () => {
    const g = setup([MOHJI, N5, MOHJI]);
    run(g);
    expect(chars(g)).toEqual([]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([MOHJI, N5, MOHJI]);
  });

  it('the cost is paid even when the revealed card does not match: this Character is trashed', () => {
    const g = setup([MOHJI, MOHJI, MOHJI]);
    run(g);
    expect(trash(g)).toEqual([ME]);
    expect(chars(g)).toEqual([]);
    expect(lifeOf(g)).toHaveLength(3);
  });

  it('a [Monkey.D.Luffy] with a cost other than 5 (4) is not played and stays on top of Life', () => {
    const g = setup([N4, MOHJI, MOHJI]);
    run(g);
    expect(chars(g)).toEqual([]);
    expect(lifeOf(g)[0]![0]).toBe(N4);
    expect(lifeOf(g)).toHaveLength(3);
  });

  it('a cost 5 Character with a different name is not played', () => {
    const g = setup([OTHER5, MOHJI, MOHJI]);
    run(g);
    expect(chars(g)).toEqual([]);
    expect(lifeOf(g)[0]![0]).toBe(OTHER5);
  });

  it('"you may play": declining leaves the card on top of Life and gives no power', () => {
    const g = setup([N5, MOHJI, MOHJI]);
    run(g, false);
    expect(chars(g)).toEqual([]);
    expect(lifeOf(g)[0]![0]).toBe(N5);
    expect(power(g, g.leader('p1'))).toBe(5000);
  });

  it('"If you do": no +2000 for the Leader when nothing was played', () => {
    const g = setup([N4, MOHJI, MOHJI]);
    run(g);
    expect(power(g, g.leader('p1'))).toBe(5000);
  });

  it("when the card is played the Leader gains +2000 until the end of the opponent's next turn", () => {
    const g = setup([N5, MOHJI, MOHJI]);
    run(g);
    expect(power(g, g.leader('p1'))).toBe(7000);
    endTurn(g); // opponent's turn
    expect(g.decider).toBe('p2');
    expect(power(g, g.leader('p1'))).toBe(7000);
    endTurn(g); // my next turn: the boost ended with the opponent's turn
    expect(g.decider).toBe('p1');
    expect(power(g, g.leader('p1'))).toBe(5000);
  });

  it('an empty Life area: the cost is paid, nothing is revealed or played', () => {
    const g = setup([]);
    run(g);
    expect(trash(g)).toEqual([ME]);
    expect(chars(g)).toEqual([]);
    expect(power(g, g.leader('p1'))).toBe(5000);
  });
});
