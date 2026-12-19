/** OP04-086 Chinjao. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { dec, expectDecision, game, pick, PLAIN_BLUE, PLAIN_PURPLE, trash, V } from './helpers.ts';

const ID = 'OP04-086'; // cost 5, 6000
type G = ReturnType<typeof game>;
const mk = (don: number, extra: string[] = []) =>
  game(
    { leader: PLAIN_PURPLE, characters: [{ card: ID, don }, ...extra], hand: [V.c1] },
    { leader: PLAIN_BLUE, characters: [{ card: V.c2, rested: true }] },
  );
const attack = (g: G, attacker: string, target: string | null = V.c2) => {
  g.act({
    type: 'attack',
    attacker: g.find('p1', 'characters', attacker),
    target: target ? g.find('p2', 'characters', target) : g.leader('p2'),
  });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
  while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
};

describe('OP04-086 Chinjao', () => {
  it("[DON!! x1] attacks a Character and K.O.'s it: draw 2, then trash 2 from hand", () => {
    const g = mk(1);
    const deck = g.zone('p1', 'deck').length;
    attack(g, ID);
    expect(g.zone('p1', 'deck')).toHaveLength(deck - 2);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.min).toBe(2);
    pick(
      g,
      g
        .zone('p1', 'hand')
        .slice(0, 2)
        .map((c) => c.instance),
    );
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(trash(g, 'p1')).toHaveLength(2);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('with no DON!! given nothing happens', () => {
    const g = mk(0);
    const deck = g.zone('p1', 'deck').length;
    attack(g, ID);
    expect(trash(g, 'p2')).toEqual([V.c2]);
    expect(g.zone('p1', 'deck')).toHaveLength(deck);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it("another of your Characters K.O.'ing in battle does not count", () => {
    const g = mk(1, [V.c7]);
    const deck = g.zone('p1', 'deck').length;
    attack(g, V.c7);
    expect(trash(g, 'p2')).toEqual([V.c2]);
    expect(g.zone('p1', 'deck')).toHaveLength(deck);
  });

  it("a Character K.O.'d by an effect does not count", () => {
    const g = mk(1);
    const deck = g.zone('p1', 'deck').length;
    g.state = applyOp(g.state, {
      op: 'ko',
      card: g.find('p2', 'characters', V.c2),
      by: 'p1',
    }).state;
    expect(g.zone('p1', 'deck')).toHaveLength(deck);
  });

  it('an attack on the Leader that deals damage does not count', () => {
    const g = mk(1);
    const deck = g.zone('p1', 'deck').length;
    attack(g, ID, null);
    expect(g.zone('p1', 'deck')).toHaveLength(deck);
  });
});
