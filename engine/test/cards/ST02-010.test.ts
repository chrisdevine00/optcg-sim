/** ST02-010 Basil Hawkins. */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import { dec, endCounter, game, passBlock, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

const ID = 'ST02-010';
const B2 = 'EB01-017'; // [Blocker] 2000
type G = ReturnType<typeof game>;

const start = (don: number, opp: { card: string; rested?: boolean }[]) =>
  game(
    {
      leader: PLAIN_PURPLE,
      characters: [
        { card: ID, don },
        { card: V.c7, rested: false },
      ],
      costArea: { active: 5, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: opp },
  );
const me = (g: G) => g.find('p1', 'characters', ID);
const isRested = (g: G) => g.card(me(g)).rested;
const rest = (g: G) => {
  g.state = applyOp(g.state, { op: 'rest', card: me(g) }).state;
};
const finish = (g: G) => {
  if (dec(g)?.kind === 'block') passBlock(g);
  if (dec(g)?.kind === 'counter') endCounter(g);
  while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
};
const hit = (g: G, target: string | null) => {
  g.act({
    type: 'attack',
    attacker: me(g),
    target: target ? g.find('p2', 'characters', target) : g.leader('p2'),
  });
  finish(g);
};

describe('ST02-010 Basil Hawkins', () => {
  it('[DON!! x1] battles a Character and K.O.s it: set active at the end of the battle', () => {
    const g = start(1, [{ card: V.c1, rested: true }]);
    hit(g, V.c1);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(isRested(g)).toBe(false);
  });

  it('owner (ST-02.1, 2026-12-21; QA-ST01-04 Q27): a K.O.d Character sets Hawkins active at the end of the battle, not at the K.O.', () => {
    const g = start(1, [{ card: V.c1, rested: true }]);
    // The K.O.d Character's own [On K.O.] asks its owner a question inside the battle.
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'ko',
        kind: 'auto',
        when: ['onKO'],
        optional: true,
        effect: [{ do: { draw: 1 } }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'attack', attacker: me(g), target: g.find('p2', 'characters', V.c1) });
    if (dec(g)?.kind === 'block') passBlock(g);
    if (dec(g)?.kind === 'counter') endCounter(g);
    expect(dec(g)).toMatchObject({ kind: 'optional', player: 'p2' });
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(isRested(g)).toBe(true);
    g.act({ type: 'optional', accept: false });
    expect(isRested(g)).toBe(false);
  });

  it('Q27: also when the opponent Character survives the battle', () => {
    const g = start(1, [{ card: V.c1, rested: true }]);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'cannotBeKOd',
        target: g.find('p2', 'characters', V.c1),
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p2',
      },
    }).state;
    hit(g, V.c1);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(isRested(g)).toBe(false);
  });

  it('Q28: attacking the Leader, the opponent blocks with a Character: becomes active', () => {
    const g = start(1, [{ card: B2 }]);
    g.act({ type: 'attack', attacker: me(g), target: g.leader('p2') });
    g.act({ type: 'block', blocker: g.find('p2', 'characters', B2) });
    finish(g);
    expect(isRested(g)).toBe(false);
  });

  it('must not fire when attacking the Leader unblocked', () => {
    const g = start(1, [{ card: V.c1 }]);
    hit(g, null);
    expect(isRested(g)).toBe(true);
  });

  it('must not fire with no DON!! given', () => {
    const g = start(0, [{ card: V.c1, rested: true }]);
    hit(g, V.c1);
    expect(isRested(g)).toBe(true);
  });

  it('is Once Per Turn, and Q24-style re-attack: set active, it may attack again, the second battle does not reset it', () => {
    const g = start(1, [
      { card: V.c1, rested: true },
      { card: V.c2, rested: true },
    ]);
    hit(g, V.c1);
    expect(isRested(g)).toBe(false);
    hit(g, V.c2);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(isRested(g)).toBe(true);
  });

  it('Q30: the opposing Character leaving the field before the Damage Step does not activate it', () => {
    const g = start(1, [{ card: V.c1, rested: true }]);
    g.act({ type: 'attack', attacker: me(g), target: g.find('p2', 'characters', V.c1) });
    g.state = applyOp(g.state, {
      op: 'bounce',
      card: g.find('p2', 'characters', V.c1),
      by: 'p2',
    }).state;
    finish(g);
    expect(isRested(g)).toBe(true);
  });

  it('another Character battling does not set Hawkins active', () => {
    const g = start(1, [{ card: V.c1, rested: true }]);
    rest(g);
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', V.c7),
      target: g.find('p2', 'characters', V.c1),
    });
    finish(g);
    expect(isRested(g)).toBe(true);
  });
});
