/**
 * Q-BLOCK (owner, 2026-12-21): "your opponent cannot activate [Blocker] with <a power or cost>"
 * (ST01-002 Usopp, OP02-061 Morley, OP02-101 Strawberry, OP03-002 Adio, and OP01-120 Shanks with
 * the same words) is a player-level restriction judged live when the opponent tries to block, by
 * the blocker's current power or cost. A block already made stands if the stats change later.
 */
import { describe, expect, it } from 'vitest';
import type { InstanceId, PlayerId } from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import { dec, endCounter, game, passBlock, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

type G = ReturnType<typeof game>;

/** A power or cost change for this turn, as another effect would make it after [When Attacking]. */
const change = (g: G, target: InstanceId, kind: 'power' | 'cost', amount: number) => {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind,
      target,
      amount,
      duration: { kind: 'thisTurn', turn: 3 }, // the scenario's turn
      controller: 'p2' as PlayerId,
    },
  }).state;
};
const canBlock = (g: G, blocker: InstanceId) =>
  g.legal().some((a) => a.type === 'block' && a.blocker === blocker);

/** p1's `attacker` (with `don` given) attacks p2's Leader; p2 has `blockers` (and `extra`). */
const attack = (
  attacker: string,
  don: number,
  blockers: string[],
  opts: { hand?: string[]; extra?: string[] } = {},
) => {
  const g = game(
    {
      leader: PLAIN_PURPLE,
      characters: [{ card: attacker, don }],
      hand: opts.hand ?? [],
      costArea: { active: 10 - don, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: [...blockers, ...(opts.extra ?? [])] },
  );
  if (attacker === 'OP02-101') change(g, g.find('p2', 'characters', V.c1), 'cost', -1);
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', attacker), target: g.leader('p2') });
  return g;
};

const cases = [
  // card, DON!! given, locked blocker, free blocker, stat, change that frees/locks
  { id: 'ST01-002', don: 2, locked: 'OP09-109', free: 'OP02-038', kind: 'power', d: 1000 },
  { id: 'OP03-002', don: 1, locked: 'OP04-077', free: 'EB03-019', kind: 'power', d: -5000 },
  { id: 'OP01-120', don: 0, locked: 'EB01-017', free: 'OP05-112', kind: 'power', d: -1000 },
  { id: 'OP02-061', don: 0, locked: 'OP05-066', free: 'OP12-106', kind: 'cost', d: -1 },
  { id: 'OP02-101', don: 0, locked: 'OP05-066', free: 'OP12-106', kind: 'cost', d: -1 },
] as const;
// Power bars are "5000 or more" (Usopp) and "2000 or less" (Adio, Shanks): Usopp's free 4000
// Blocker becomes barred at +1000, Adio's 7000 Blocker at -5000, Shanks's 3000 Blocker at -1000.
// Cost bars are "5 or less": the cost-6 Blocker becomes barred at -1.

describe('Q-BLOCK: the [Blocker] lock is judged live at the block', () => {
  for (const c of cases) {
    const opts = c.id === 'OP02-101' ? { extra: [V.c1] } : {};
    it(`${c.id}: a free Blocker whose ${c.kind} changes into the bar after [When Attacking] cannot block`, () => {
      const g = attack(c.id, c.don, [c.free], opts);
      const b = g.find('p2', 'characters', c.free);
      expect(canBlock(g, b)).toBe(true);
      change(g, b, c.kind, c.d);
      expect(canBlock(g, b)).toBe(false);
    });

    it(`${c.id}: a barred Blocker whose ${c.kind} leaves the bar after [When Attacking] can block`, () => {
      const g = attack(c.id, c.don, [c.locked], opts);
      const b = g.find('p2', 'characters', c.locked);
      expect(canBlock(g, b)).toBe(false);
      // Usopp bars 5000 or more: -1000 frees it; the others bar a low stat: raise it.
      const free = c.id === 'ST01-002' ? -1000 : c.kind === 'power' ? 6000 : 1;
      change(g, b, c.kind, free);
      expect(canBlock(g, b)).toBe(true);
    });
  }

  it('ST01-002: a block already made stands when the blocker is pumped into the bar later', () => {
    const g = attack('ST01-002', 2, ['OP02-038']);
    const b = g.find('p2', 'characters', 'OP02-038');
    g.act({ type: 'block', blocker: b });
    change(g, b, 'power', 2000);
    endCounter(g);
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    // The 6000 blocker stayed the target: Usopp (4000) lost, the Leader was not hit.
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });

  it('the lock ends with the battle', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [{ card: 'ST01-002', don: 2 }, V.c3],
        costArea: { active: 8, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: ['OP09-109'] },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', 'ST01-002'),
      target: g.leader('p2'),
    });
    passBlock(g);
    endCounter(g);
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c3), target: g.leader('p2') });
    expect(canBlock(g, g.find('p2', 'characters', 'OP09-109'))).toBe(true);
  });
});
