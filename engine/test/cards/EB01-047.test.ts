/** EB01-047 Laboon. */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../fixtures/index.ts';
import { applyOp } from '../../src/testing.ts';
import { dec, expectDecision, game, pick, PLAIN_BLUE, PLAIN_PURPLE, trash, V } from './helpers.ts';
import { negate } from './helpers-sabo.ts';

const ID = 'EB01-047';
/** p1 (turn 3) has Laboon and V.c1; p2 has V.c2 and a rested V.c1; p1's hand holds V.c3. */
const start = (p1chars: string[] = [ID, V.c1]) =>
  game(
    { leader: PLAIN_PURPLE, characters: p1chars, hand: [V.c3] },
    { leader: PLAIN_BLUE, characters: [V.c2, { card: V.c1, rested: true }] },
  );
const ko = (g: TestGame, p: 'p1' | 'p2', card: string, by: 'p1' | 'p2') =>
  (g.state = applyOp(g.state, { op: 'ko', card: g.find(p, 'characters', card), by }).state);
const deck = (g: TestGame) => g.zone('p1', 'deck').length;
const handOf = (g: TestGame) => g.zone('p1', 'hand').map((c) => c.card);

describe('EB01-047 Laboon', () => {
  it("QA-EB01 EB01-047 Q18: K.O.'d alone, it draws 1 and trashes 1 from the trash", () => {
    const g = start([ID]);
    const before = deck(g);
    ko(g, 'p1', ID, 'p2');
    expect(deck(g)).toBe(before - 1);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(handOf(g)).toHaveLength(1);
    expect(trash(g, 'p1').sort()).toEqual([ID, V.c3].sort());
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it("your opponent's Character K.O.'d in battle activates it", () => {
    const g = start([ID, V.c7]);
    const before = deck(g);
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', V.c7),
      target: g.find('p2', 'characters', V.c1),
    });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    expect(deck(g)).toBe(before - 1);
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(handOf(g)).toHaveLength(1);
  });

  it("another of your Characters K.O.'d by your opponent's effect activates it; the trash is your choice", () => {
    const g = start();
    ko(g, 'p1', V.c1, 'p2');
    expectDecision(g, 'choose', 'p1');
    const drawn = g.zone('p1', 'hand').find((c) => c.card !== V.c3)!;
    pick(g, [drawn.instance]);
    expect(handOf(g)).toEqual([V.c3]);
  });

  it('[Once Per Turn]: a second K.O. in the same turn does nothing', () => {
    const g = start();
    const before = deck(g);
    ko(g, 'p2', V.c2, 'p1');
    pick(g, [g.find('p1', 'hand', V.c3)]);
    ko(g, 'p1', V.c1, 'p2');
    expect(deck(g)).toBe(before - 1);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it("used on the field, then K.O.'d the same turn: it is a new card in the trash and activates again", () => {
    const g = start();
    const before = deck(g);
    ko(g, 'p2', V.c2, 'p1');
    pick(g, [g.find('p1', 'hand', V.c3)]);
    ko(g, 'p1', ID, 'p2');
    expect(deck(g)).toBe(before - 2);
    expectDecision(g, 'choose', 'p1');
  });

  it('it works again on the next turn', () => {
    const g = start();
    ko(g, 'p2', V.c2, 'p1');
    pick(g, [g.find('p1', 'hand', V.c3)]);
    g.act({ type: 'endTurn' });
    const before = deck(g);
    ko(g, 'p1', V.c1, 'p2');
    expect(deck(g)).toBe(before - 1);
  });

  it("a negated Laboon does nothing, on the field or when it is K.O.'d", () => {
    const g = start();
    negate(g, g.find('p1', 'characters', ID), 'p2');
    const before = deck(g);
    ko(g, 'p2', V.c2, 'p1');
    ko(g, 'p1', ID, 'p2');
    expect(deck(g)).toBe(before);
  });
});
