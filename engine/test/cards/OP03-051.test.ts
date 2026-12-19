/** OP03-051 Bell-mère. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import {
  accept,
  dec,
  decline,
  expectDecision,
  game,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  times,
  trash,
  V,
} from './helpers.ts';

const ID = 'OP03-051'; // cost 4, 5000
const mk = (don: number) =>
  game(
    { leader: PLAIN_PURPLE, characters: [{ card: ID, don }], deck: times(10, V.c1) },
    { leader: PLAIN_BLUE },
  );
type G = ReturnType<typeof mk>;
const attack = (g: G) => {
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
};
const koIt = (g: G) => {
  g.state = applyOp(g.state, { op: 'ko', card: g.find('p1', 'characters', ID), by: 'p2' }).state;
};

describe('OP03-051 Bell-mère', () => {
  it('QA-OP03 Q24: [DON!! x1] its attack deals damage: trash 7 before the [Trigger] decision', () => {
    const g = mk(1);
    attack(g);
    accept(g);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: false });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('with no DON!! given the damage effect does not activate', () => {
    const g = mk(0);
    attack(g);
    expectDecision(g, 'trigger', 'p2');
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('declined, nothing is trashed', () => {
    const g = mk(1);
    attack(g);
    decline(g);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it("[On K.O.]: K.O.'d, you may trash 3 from the top of your deck", () => {
    const g = mk(0);
    koIt(g);
    accept(g);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
    expect(trash(g, 'p1')).toHaveLength(4);
  });

  it('[On K.O.]: declined, the deck is untouched', () => {
    const g = mk(0);
    koIt(g);
    decline(g);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
