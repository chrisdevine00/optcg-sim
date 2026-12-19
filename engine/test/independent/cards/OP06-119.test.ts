/**
 * OP06-119 Sanji (Blue Character, cost 9, 9000, no Counter, {Straw Hat Crew}).
 * Text: "[On Play] Reveal 1 card from the top of your deck and play up to 1 Character with a cost of 9 or less other than
 * [Sanji]. Then, place the rest at the bottom of your deck."
 * OP06-118 Roronoa Zoro is a cost-9 Character, OP17-022 Shanks cost 10, OP04-007 Sanji (cost 1) is named [Sanji].
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import { C, EV, mine, zone, n, drive, kind } from './helpers-op06-ind-g4.ts';

const SANJI = 'OP06-119';
const ZORO9 = 'OP06-118';
const SHANKS10 = 'OP17-022';
const OTHER_SANJI = 'OP04-007';
const REST = [C.c1, C.c2, C.c3, C.c4];

function play(top: string, p1: Parameters<typeof mine>[0] = {}) {
  const g = mine({ hand: [SANJI], deck: [top, ...REST], ...p1 });
  act(g, { type: 'playCard', card: g.find('p1', 'hand', SANJI) });
  return g;
}
const topInst = (g: ReturnType<typeof mine>) => g.zone('p1', 'deck')[0]!.instance;

describe('OP06-119 Sanji: reveal the top card, play it if it is a Character with cost 9 or less (not [Sanji]), else bottom', () => {
  it('a cost-6 Character is played (active) and the deck shrinks by 1', () => {
    const g = mine({ hand: [SANJI], deck: [C.c6, ...REST] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', SANJI) });
    drive(g, 'p1', { picks: [[topInst(g)]] });
    expect(zone(g, 'p1', 'characters').sort()).toEqual([C.c6, SANJI].sort());
    expect(g.card(g.find('p1', 'characters', C.c6)).rested).toBe(false);
    expect(zone(g, 'p1', 'deck')).toEqual(REST);
  });

  it('a cost-9 Character is the limit and can be played', () => {
    const g = mine({ hand: [SANJI], deck: [ZORO9, ...REST] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', SANJI) });
    drive(g, 'p1', { picks: [[topInst(g)]] });
    expect(zone(g, 'p1', 'characters')).toContain(ZORO9);
  });

  it('a cost-10 Character cannot be played: it goes to the bottom of the deck', () => {
    const g = mine({ hand: [SANJI], deck: [SHANKS10, ...REST] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', SANJI) });
    drive(g, 'p1', { picks: [[topInst(g)]] });
    expect(zone(g, 'p1', 'characters')).toEqual([SANJI]);
    expect(zone(g, 'p1', 'deck')).toEqual([...REST, SHANKS10]);
  });

  it('a card named [Sanji] (any Sanji) cannot be played: it goes to the bottom', () => {
    const g = mine({ hand: [SANJI], deck: [OTHER_SANJI, ...REST] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', SANJI) });
    drive(g, 'p1', { picks: [[topInst(g)]] });
    expect(zone(g, 'p1', 'characters')).toEqual([SANJI]);
    expect(zone(g, 'p1', 'deck')).toEqual([...REST, OTHER_SANJI]);
  });

  it('an Event on top is not a Character: it goes to the bottom', () => {
    const g = mine({ hand: [SANJI], deck: [EV.koPower5, ...REST] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', SANJI) });
    drive(g, 'p1', { picks: [[topInst(g)]] });
    expect(zone(g, 'p1', 'characters')).toEqual([SANJI]);
    expect(zone(g, 'p1', 'deck')).toEqual([...REST, EV.koPower5]);
  });

  it('"up to 1": a playable Character can be left alone and then goes to the bottom', () => {
    const g = play(C.c6);
    drive(g, 'p1', { picks: [[]] });
    expect(zone(g, 'p1', 'characters')).toEqual([SANJI]);
    expect(zone(g, 'p1', 'deck')).toEqual([...REST, C.c6]);
  });

  it('only the top card is looked at: the deck keeps its size when nothing is played', () => {
    const g = play(EV.koPower5);
    drive(g, 'p1');
    expect(n(g, 'p1', 'deck')).toBe(5);
    expect(zone(g, 'p1', 'deck').slice(0, 4)).toEqual(REST);
  });

  it("the played Character's own [On Play] fires (Taralan trashes 3 from the top of the deck)", () => {
    const g = mine({ hand: [SANJI], deck: [C.taralan, ...REST, C.c5, C.c6] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', SANJI) });
    drive(g, 'p1', { picks: [[topInst(g)]] });
    drive(g, 'p1');
    expect(zone(g, 'p1', 'characters')).toContain(C.taralan);
    expect(zone(g, 'p1', 'trash')).toHaveLength(3);
    expect(n(g, 'p1', 'deck')).toBe(3);
  });

  it("the opponent's deck is untouched", () => {
    const g = mine({ hand: [SANJI], deck: [C.c6, ...REST] }, { deck: [C.c1, C.c2] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', SANJI) });
    drive(g, 'p1', { picks: [[topInst(g)]] });
    expect(zone(g, 'p2', 'deck')).toEqual([C.c1, C.c2]);
    expect(kind(g)).toBe('main');
  });
});
