/** OP03-041 Usopp. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  dec,
  decline,
  expectDecision,
  game,
  payDon,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  times,
  trash,
  V,
} from './helpers.ts';

const ID = 'OP03-041'; // cost 4, 5000, [Rush]
const mk = (don: number, p1: object = {}) =>
  game(
    { leader: PLAIN_PURPLE, characters: [{ card: ID, don }, V.c7], deck: times(10, V.c1), ...p1 },
    { leader: PLAIN_BLUE, characters: [{ card: V.c1, rested: true }] },
  );
type G = ReturnType<typeof mk>;
const attack = (g: G, attacker: string, target: string | null = null) => {
  g.act({
    type: 'attack',
    attacker: g.find('p1', 'characters', attacker),
    target: target ? g.find('p2', 'characters', target) : g.leader('p2'),
  });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
};

describe('OP03-041 Usopp', () => {
  it('QA-OP03 Q17: [DON!! x1] its attack deals damage: trash 7 before the [Trigger] decision', () => {
    const g = mk(1);
    attack(g, ID);
    accept(g);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
    expect(trash(g, 'p1')).toHaveLength(7);
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: false });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('it may decline; with no DON!! given it does not activate', () => {
    const g = mk(1);
    attack(g, ID);
    decline(g);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    const h = mk(0);
    attack(h, ID);
    expectDecision(h, 'trigger', 'p2');
    expect(h.zone('p1', 'deck')).toHaveLength(10);
  });

  it("another Character's attack does not activate it", () => {
    const g = mk(1);
    attack(g, V.c7);
    expectDecision(g, 'trigger', 'p2');
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it("an attack on a Character that K.O.'s it deals no damage to Life: no activation", () => {
    const g = mk(1);
    attack(g, ID, V.c1);
    expect(trash(g, 'p2')).toEqual([V.c1]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('[Rush]: it can attack on the turn it is played', () => {
    const g = game(
      { leader: PLAIN_PURPLE, hand: [ID], costArea: { active: 4, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    play(g, ID);
    payDon(g);
    const id = g.find('p1', 'characters', ID);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === id)).toBe(true);
  });
});
