/** ST06-002 Koby. QA-ST06 Q1. */
import { describe, expect, it } from 'vitest';
import { canPick, mk, toZero, V } from './helpers-st0109g4.ts';
import { accept, decline, expectDecision, hand, none, pick, play, trash } from './helpers.ts';

const ID = 'ST06-002';
const start = (handCards: string[] = [ID, V.c2]) =>
  mk({ hand: handCards }, { characters: [V.c1, V.c4] });
const oppChars = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('ST06-002 Koby', () => {
  it('[On Play] trash 1 card from your hand: K.O. an opposing Character with a cost of 0', () => {
    const g = start();
    toZero(g, 'p2', V.c1);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(oppChars(g)).toEqual([V.c4]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
  });

  it('Q1: playable with an empty hand, but the [On Play] cannot be activated', () => {
    const g = start([ID]);
    toZero(g, 'p2', V.c1);
    play(g, ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(oppChars(g)).toEqual([V.c1, V.c4]);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": the card is trashed even if nobody is K.O.\'d (no cost 0 Character)', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expectDecision(g, 'main', 'p1');
    expect(oppChars(g)).toEqual([V.c1, V.c4]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
  });

  it("may be declined: nothing is trashed or K.O.'d", () => {
    const g = start();
    toZero(g, 'p2', V.c1);
    play(g, ID);
    decline(g);
    expect(oppChars(g)).toEqual([V.c1, V.c4]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('"up to 1": a cost 0 Character may be left alone', () => {
    const g = start();
    toZero(g, 'p2', V.c1);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    none(g);
    expect(oppChars(g)).toEqual([V.c1, V.c4]);
  });
});
