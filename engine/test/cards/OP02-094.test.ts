/** OP02-094 Isuka. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

const ID = 'OP02-094';
type G = ReturnType<typeof game>;
const mk = (don: number, opp: string[] = [V.c2, V.c1]) =>
  game(
    { leader: PLAIN_PURPLE, characters: [{ card: ID, don }, V.c7] },
    {
      leader: PLAIN_BLUE,
      characters: opp.map((card) => ({ card, rested: true })),
    },
  );
const me = (g: G) => g.find('p1', 'characters', ID);
const attack = (g: G, attacker: string, target: string | null) => {
  g.act({
    type: 'attack',
    attacker: g.find('p1', 'characters', attacker),
    target: target ? g.find('p2', 'characters', target) : g.leader('p2'),
  });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
  while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
};

describe('OP02-094 Isuka', () => {
  it("[DON!! x1] [Once Per Turn] battles and K.O.'s a Character: sets this Character as active", () => {
    const g = mk(1);
    attack(g, ID, V.c2);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1]);
    expect(g.card(me(g)).rested).toBe(false);
  });

  it('with no DON!! given it stays rested', () => {
    const g = mk(0);
    attack(g, ID, V.c2);
    expect(g.card(me(g)).rested).toBe(true);
  });

  it('is Once Per Turn: the second battle K.O. in the turn does not set it active again', () => {
    const g = mk(1);
    attack(g, ID, V.c2);
    expect(g.card(me(g)).rested).toBe(false);
    attack(g, ID, V.c1);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.card(me(g)).rested).toBe(true);
  });

  it("another Character's battle K.O. does not set it active", () => {
    const g = mk(1);
    g.state = applyOp(g.state, { op: 'rest', card: me(g) }).state;
    attack(g, V.c7, V.c2);
    expect(g.card(me(g)).rested).toBe(true);
  });

  it('an attack on the Leader does not trigger it', () => {
    const g = mk(1);
    attack(g, ID, null);
    expect(g.card(me(g)).rested).toBe(true);
  });
});
