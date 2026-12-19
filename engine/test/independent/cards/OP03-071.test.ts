/**
 * OP03-071 Rob Lucci (Purple Character, cost 5, 6000, Counter +1000, {Galley-La Company}{Water Seven}).
 * "[When Attacking] DON!! −1 (You may return the specified number of DON!! cards from your field to
 * your DON!! deck.): Rest up to 1 of your opponent's Characters with a cost of 5 or less."
 * Scenery (red vanillas): Kingdew cost 5, Thatch cost 6, Sai cost 2.
 */
import { describe, expect, it } from 'vitest';
import { attack, passBlock } from '../helpers.ts';
import { chars, donOf, drive, kind, mine, V, offeredCards } from './helpers-op03-ind-g4.ts';

const LUCCI = 'OP03-071';

function game(p1: object = {}, p2chars: Array<string | object> = [V.c5, V.c6, V.c2]) {
  const g = mine({ characters: [LUCCI], ...p1 }, { characters: p2chars as string[] });
  attack(g, g.find('p1', 'characters', LUCCI), g.leader('p2'));
  return g;
}
const rested = (g: ReturnType<typeof game>, id: string) =>
  g.card(g.find('p2', 'characters', id)).rested;

describe('OP03-071 Rob Lucci: [When Attacking] DON!! −1: rest up to 1 opposing Character with cost 5 or less', () => {
  it('rests the chosen Character with a cost of 5 (the boundary)', () => {
    const g = game();
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    expect(rested(g, V.c5)).toBe(true);
  });

  it('rests a cheaper Character (cost 2) too', () => {
    const g = game();
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(rested(g, V.c2)).toBe(true);
    expect(rested(g, V.c5)).toBe(false);
  });

  it('a Character with a cost of 6 is not a legal target: only the cost-5 and cost-2 ones are offered', () => {
    const g = game();
    drive(g, 'p1', { stopAtTarget: true });
    expect(offeredCards(g)).toEqual([V.c2, V.c5].sort());
  });

  it('DON!! −1 is paid: one DON!! goes back to the DON!! deck', () => {
    const g = game();
    const before = donOf(g, 'p1');
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    expect(donOf(g, 'p1').deck).toBe(before.deck + 1);
  });

  it('declining the cost: nothing is rested and no DON!! is returned', () => {
    const g = game();
    const before = donOf(g, 'p1');
    drive(g, 'p1', { yes: false });
    expect(rested(g, V.c5)).toBe(false);
    expect(donOf(g, 'p1')).toEqual(before);
  });

  it('"up to 1": may choose no target', () => {
    const g = game();
    drive(g, 'p1');
    expect(rested(g, V.c5)).toBe(false);
    expect(rested(g, V.c2)).toBe(false);
  });

  it('only 1 Character is rested even with several legal targets', () => {
    const g = game();
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5), g.find('p2', 'characters', V.c2)] });
    const n = [V.c5, V.c2].filter((c) => rested(g, c)).length;
    expect(n).toBe(1);
  });

  it('with no DON!! on the field the cost cannot be paid: nothing is rested', () => {
    const g = game({ costArea: { active: 0, rested: 0 } });
    drive(g, 'p1');
    expect(rested(g, V.c5)).toBe(false);
    expect(kind(g)).toBe('block');
  });

  it('the attack itself carries on after the effect (the opponent may now block or take it)', () => {
    const g = game();
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    passBlock(g);
    expect(chars(g, 'p2')).toHaveLength(3);
  });
});
