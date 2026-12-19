/** ST12-010 Emporio.Ivankov. */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, expectDecision, hand, none, option, pick, play, V } from './helpers.ts';
import { attack, canPick, mk, zoneIds } from './helpers-st1214g2.ts';

const ID = 'ST12-010';
const start = (top: string, hand: string[] = [ID]) => mk({ hand, deck: [top, V.c4, V.c5] });

describe('ST12-010 Emporio.Ivankov', () => {
  it('[On Play]: reveals the top card and plays it when it is a Character with a cost of 2', () => {
    const g = start(V.c2);
    play(g, ID);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(V.c2);
    pick(g, [g.zone('p1', 'deck')[0]!.instance]);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID, V.c2]);
    expect(zoneIds(g, 'p1', 'deck')[0]).toBe(V.c4);
  });

  it('a revealed card that cannot be played is placed at the top or bottom', () => {
    const g = start(V.c3);
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    option(g, 'bottom');
    expect(zoneIds(g, 'p1', 'deck').at(-1)).toBe(V.c3);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('"up to 1": declining the play places the revealed card instead', () => {
    const g = start(V.c2);
    play(g, ID);
    none(g);
    option(g, 'top');
    expect(zoneIds(g, 'p1', 'deck')[0]).toBe(V.c2);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('QA-ST12 Q5: a cost-2 Character in the hand cannot be played; only the revealed card can', () => {
    const g = start(V.c3, [ID, V.c2]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', V.c2))).toBe(false);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('QA-ST12 Q6: "the rest" is the revealed card, not the hand: the hand is untouched whichever way it goes', () => {
    const g = start(V.c2, [ID, BLUE]);
    play(g, ID);
    pick(g, [g.zone('p1', 'deck')[0]!.instance]);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('[When Attacking][Once Per Turn]: draws 1 with 6 or less cards in hand, not with 7', () => {
    const g = mk({ characters: [ID], hand: Array(6).fill(V.c1) });
    attack(g, g.find('p1', 'characters', ID));
    expect(hand(g, 'p1')).toHaveLength(7);
    const h = mk({ characters: [ID], hand: Array(7).fill(V.c1) });
    attack(h, h.find('p1', 'characters', ID));
    expect(hand(h, 'p1')).toHaveLength(7);
  });
});
