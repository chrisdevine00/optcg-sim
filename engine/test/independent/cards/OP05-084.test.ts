/**
 * OP05-084 Saint Charlos (Character, Black, cost 3, 0 power, Counter +1000, Celestial Dragons).
 *
 * Card text: "[Your Turn] If the only Characters on your field are [Celestial Dragons] type Characters,
 * give all of your opponent's Characters −4 cost."
 * Official Q&A: after a non-Celestial-Dragons Character is played, the -4 cost no longer applies.
 */
import { describe, expect, it } from 'vitest';
import { LD, mine, playCard, SC, theirs } from './helpers-op05-ind-g3.ts';

const ME = 'OP05-084';
const go = (mineChars: string[], opp: string[] = [SC.c5, SC.c7], hand: string[] = []) =>
  mine(
    { characters: mineChars, hand, costArea: { active: 5, rested: 0 } },
    { characters: opp },
    LD.black,
    'OP02-097',
  );
const cost = (g: ReturnType<typeof go>, c: string) => g.card(g.find('p2', 'characters', c)).cost;

describe('OP05-084 Saint Charlos', () => {
  it('alone on my field: all opposing Characters get -4 cost (5 -> 1, 7 -> 3)', () => {
    const g = go([ME]);
    expect(cost(g, SC.c5)).toBe(1);
    expect(cost(g, SC.c7)).toBe(3);
  });

  it('with another Celestial Dragons Character (Saint Jalmac) the effect still applies', () => {
    const g = go([ME, SC.jalmac]);
    expect(cost(g, SC.c5)).toBe(1);
  });

  it('with a non-Celestial-Dragons Character on my field there is no reduction', () => {
    const g = go([ME, SC.sterry]);
    expect(cost(g, SC.c5)).toBe(5);
    expect(cost(g, SC.c7)).toBe(7);
  });

  it('Q&A: playing a non-Celestial-Dragons Character ends the reduction', () => {
    const g = go([ME], [SC.c5], [SC.g1]);
    expect(cost(g, SC.c5)).toBe(1);
    playCard(g, SC.g1);
    expect(cost(g, SC.c5)).toBe(5);
  });

  it('playing another Celestial Dragons Character keeps the reduction', () => {
    const g = go([ME], [SC.c5], [SC.jalmac]);
    playCard(g, SC.jalmac);
    expect(cost(g, SC.c5)).toBe(1);
  });

  it("[Your Turn]: on the opponent's turn there is no reduction", () => {
    const g = theirs({ characters: [ME] }, { characters: [SC.c5] }, LD.black, 'OP02-097');
    expect(g.card(g.find('p2', 'characters', SC.c5)).cost).toBe(5);
  });

  it('a cost-4 Character goes to 0 (or lower); a cost-3 one is not above 0', () => {
    const g = go([ME], [SC.c4, SC.c3]);
    expect(cost(g, SC.c4)).toBe(0);
    expect(cost(g, SC.c3)!).toBeLessThanOrEqual(0);
  });

  it('it does not change my own Characters or the opposing Leader', () => {
    const g = go([ME, SC.jalmac]);
    expect(g.card(g.find('p1', 'characters', SC.jalmac)).cost).toBe(2);
    expect(g.card(g.find('p1', 'characters', ME)).cost).toBe(3);
  });
});
