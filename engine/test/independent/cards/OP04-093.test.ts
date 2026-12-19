/**
 * OP04-093 Gum-Gum King Kong Gun (Black Event, cost 3, {Straw Hat Crew}{Dressrosa}).
 * "[Main] Up to 1 of your [Dressrosa] type Characters gains +6000 power during this turn. Then, if you
 *  have 15 or more cards in your trash, that card gains [Double Attack] during this turn."
 * "[Trigger] Draw 3 cards and trash 2 cards from your hand."
 * Official Q&A (OP-04): at 14 trash cards, the Event itself makes 15 (it is trashed before resolving).
 * Scenery: OP01-076 Bellamy (Dressrosa, 4000), OP01-023 Marco (not Dressrosa), ST05-007 Gordon (filler).
 */
import { describe, expect, it } from 'vitest';
import { attack, endTurn, noDefence, play } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  drive,
  hand,
  kind,
  mine,
  triggerHit,
  V,
  X,
} from './helpers-op04-ind-g4.ts';
import { act } from '../helpers.ts';

const EV = 'OP04-093';
const pile = (n: number) => Array.from({ length: n }, () => V.komachiyo);

function start(trashN: number, mineChars: string[] = [X.bellamy]) {
  const g = mine({ hand: [EV], characters: mineChars, trash: pile(trashN) });
  play(g, g.find('p1', 'hand', EV));
  return g;
}

describe('OP04-093 Gum-Gum King Kong Gun: [Main] +6000 to a Dressrosa Character; with 15+ trash, [Double Attack]', () => {
  it('gives the chosen {Dressrosa} Character +6000 (4000 becomes 10000)', () => {
    const g = start(0);
    const b = g.find('p1', 'characters', X.bellamy);
    choose(g, [b]);
    expect(g.power(b)).toBe(10000);
  });

  it('offers only {Dressrosa} Characters: Marco is not offered', () => {
    const g = start(0, [X.bellamy, V.c3]);
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([X.bellamy]);
  });

  it('Q&A: 14 cards in the trash plus this Event = 15: the Character gains [Double Attack]', () => {
    const g = start(14);
    const b = g.find('p1', 'characters', X.bellamy);
    choose(g, [b]);
    expect(g.card(b).keywords).toContain('Double Attack');
  });

  it('13 cards plus the Event = 14: no [Double Attack]', () => {
    const g = start(13);
    const b = g.find('p1', 'characters', X.bellamy);
    choose(g, [b]);
    expect(g.card(b).keywords).not.toContain('Double Attack');
    expect(g.power(b)).toBe(10000);
  });

  it("Double Attack deals 2 damage to the opponent's Leader", () => {
    const g = start(14);
    const b = g.find('p1', 'characters', X.bellamy);
    choose(g, [b]);
    attack(g, b, g.leader('p2'));
    noDefence(g);
    expect(g.life('p2')).toBe(2);
  });

  it('without Double Attack the same attack deals 1 damage', () => {
    const g = start(5);
    const b = g.find('p1', 'characters', X.bellamy);
    choose(g, [b]);
    attack(g, b, g.leader('p2'));
    noDefence(g);
    expect(g.life('p2')).toBe(3);
  });

  it('"during this turn": +6000 and [Double Attack] are gone next turn', () => {
    const g = start(14);
    const b = g.find('p1', 'characters', X.bellamy);
    choose(g, [b]);
    endTurn(g);
    endTurn(g);
    expect(g.power(b)).toBe(4000);
    expect(g.card(b).keywords).not.toContain('Double Attack');
  });

  it('"up to 1": may choose nobody; no boost is applied', () => {
    const g = start(14);
    chooseNone(g);
    expect(g.power(g.find('p1', 'characters', X.bellamy))).toBe(4000);
  });

  it('[Trigger]: draws 3 cards and trashes 2 cards from the hand (net +1 in hand)', () => {
    const g = triggerHit({ life: [EV, V.gordon, V.gordon, V.gordon] }, {});
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1');
    expect(kind(g)).toBe('main');
    expect(hand(g)).toHaveLength(1);
    expect(g.zone('p1', 'trash')).toHaveLength(3); // 2 from hand + the Event itself
  });
});
