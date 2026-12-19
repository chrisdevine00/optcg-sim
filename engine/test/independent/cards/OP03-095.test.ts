/**
 * OP03-095 Soap Sheep (Black Event, cost 1, {CP9}).
 * "[Main] Give up to 2 of your opponent's Characters −2 cost during this turn."
 * "[Trigger] Your opponent trashes 1 card from their hand."
 * Q&A (QA-OP03): the −2 cost cannot be given as −4 to 1 Character; it is up to 2 different Characters.
 * Scenery (red vanillas): Kingdew cost 5, Thatch cost 6, Marco cost 3, Mohji-like cost 1.
 */
import { describe, expect, it } from 'vitest';
import { act, endTurn, play } from '../helpers.ts';
import { drive, hand, kind, mine, trash, triggerHit, V } from './helpers-op03-ind-g4.ts';

const SOAP = 'OP03-095';

function game(p2chars: string[], p1: object = {}) {
  const g = mine({ hand: [SOAP], ...p1 }, { characters: p2chars });
  play(g, g.find('p1', 'hand', SOAP));
  return g;
}
const costOf = (g: ReturnType<typeof game>, id: string) =>
  g.card(g.find('p2', 'characters', id)).cost;

describe('OP03-095 Soap Sheep: [Main] −2 cost to up to 2 opposing Characters; [Trigger] opponent trashes 1', () => {
  it('gives 2 different Characters −2 cost each', () => {
    const g = game([V.c5, V.c6]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5), g.find('p2', 'characters', V.c6)] });
    expect(costOf(g, V.c5)).toBe(3);
    expect(costOf(g, V.c6)).toBe(4);
  });

  it('"up to 2": 1 target is fine', () => {
    const g = game([V.c5, V.c6]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    expect(costOf(g, V.c5)).toBe(3);
    expect(costOf(g, V.c6)).toBe(6);
  });

  it('"up to 2": 0 targets is fine', () => {
    const g = game([V.c5, V.c6]);
    drive(g, 'p1');
    expect(costOf(g, V.c5)).toBe(5);
    expect(costOf(g, V.c6)).toBe(6);
    expect(kind(g)).toBe('main');
  });

  it('with three opposing Characters only 2 can be chosen', () => {
    const g = game([V.c5, V.c6, V.c3]);
    drive(g, 'p1', {
      want: [
        g.find('p2', 'characters', V.c5),
        g.find('p2', 'characters', V.c6),
        g.find('p2', 'characters', V.c3),
      ],
    });
    const lowered = [V.c5, V.c6, V.c3].filter((c, i) => (costOf(g, c) ?? 0) < [5, 6, 3][i]!).length;
    expect(lowered).toBe(2);
  });

  it('QA-OP03: it cannot give −4 to a single Character (one Character is chosen once)', () => {
    const g = game([V.c6]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c6), g.find('p2', 'characters', V.c6)] });
    expect(costOf(g, V.c6)).toBe(4);
  });

  it('cost does not go below 0 (a cost-1 Character with −2 has cost 0)', () => {
    const g = game([V.komachiyo]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.komachiyo)] });
    expect(costOf(g, V.komachiyo)).toBe(0);
  });

  it('"during this turn": the costs are back after the turn ends', () => {
    const g = game([V.c5]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    endTurn(g);
    expect(costOf(g, V.c5)).toBe(5);
  });

  it('only the opponent’s Characters are affected (mine keep their cost)', () => {
    const g = game([V.c5], { characters: [V.c4] });
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    expect(g.card(g.find('p1', 'characters', V.c4)).cost).toBe(4);
  });

  it('the Event goes to the trash after use', () => {
    const g = game([V.c5]);
    drive(g, 'p1');
    expect(trash(g)).toContain(SOAP);
  });

  it('[Trigger]: the opponent trashes 1 card from their hand', () => {
    const g = triggerHit({ life: [SOAP, V.gordon, V.gordon, V.gordon] }, { hand: [V.c1, V.c2] });
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p2');
    expect(hand(g, 'p2')).toHaveLength(1);
    expect(trash(g, 'p2')).toHaveLength(1);
  });
});
