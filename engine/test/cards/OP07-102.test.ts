/** OP07-102 Jinbe. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, trash, V } from './helpers.ts';
import { canPick, ids, triggerWith } from './helpers-op07g4.ts';

const ID = 'OP07-102';
const fire = (p2chars: string[]) => {
  const g = triggerWith(ID, {}, { characters: p2chars });
  expectDecision(g, 'trigger', 'p1');
  g.act({ type: 'trigger', activate: true });
  return g;
};

describe('OP07-102 Jinbe', () => {
  it("[Trigger]: returns up to 1 of the opponent's Characters with cost 4 or less to their hand, then adds this card to your hand", () => {
    const g = fire([V.c4, V.c5]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false); // cost 7 (the attacker)
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(ids(g, 'p2', 'hand')).toEqual([V.c4]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7, V.c5]);
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('"up to 1": with nothing returned the card is still added to your hand', () => {
    const g = fire([V.c4]);
    none(g);
    expect(ids(g, 'p2', 'characters')).toContain(V.c4);
    expect(hand(g, 'p1')).toEqual([ID]);
  });

  it('with no Character of cost 4 or less: nothing is asked and the card is added to your hand', () => {
    const g = fire([V.c5]);
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(ids(g, 'p2', 'hand')).toEqual([]);
  });

  it('[Trigger] declined: the card goes to the hand and nothing is returned', () => {
    const g = triggerWith(ID, {}, { characters: [V.c4] });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(ids(g, 'p2', 'characters')).toContain(V.c4);
  });

  it('the card is not played: it never reaches your field', () => {
    const g = fire([V.c4]);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });
});
