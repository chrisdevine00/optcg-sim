/**
 * OP03-002 Adio (Character, Red, cost 4, 5000, Counter +1000, {ODYSSEY}).
 * "[DON!! x1] [When Attacking] Your opponent cannot activate a [Blocker] Character that has 2000 or
 * less power during this battle."
 * Scenery (opponent): OP03-010 Fossa ([Blocker], 2000), OP18-107 Nero ([Blocker], 4000).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, blockers, kind, myTurn, SC, side, board } from './helpers-op03-ind-g1.ts';

const ADIO = 'OP03-002';
const FOSSA = 'OP03-010'; // [Blocker] 2000
const NERO = 'OP18-107'; // [Blocker] 4000

function game(adioDon: number, p2: Partial<PlayerSpec> = {}, p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.luffy, SC.c1, { characters: [{ card: ADIO, don: adioDon } as never], ...p1 }),
    side(SC.croc, SC.mohji, { characters: [FOSSA, NERO], ...p2 }),
  );
}

function attackLeader(g: ReturnType<typeof game>) {
  act(g, {
    type: 'attack',
    attacker: g.find('p1', 'characters', ADIO),
    target: g.leader('p2'),
  });
}

const offeredBlockers = (g: ReturnType<typeof game>) =>
  kind(g) === 'block' ? blockers(g).map((i) => g.card(i).card) : [];

describe('OP03-002 Adio: [DON!! x1] [When Attacking] the opponent cannot use [Blocker] Characters with 2000 power or less', () => {
  it('with 1 DON!! a 2000-power [Blocker] cannot be activated', () => {
    const g = game(1);
    attackLeader(g);
    expect(offeredBlockers(g)).not.toContain(FOSSA);
  });

  it('a 4000-power [Blocker] can still block', () => {
    const g = game(1);
    attackLeader(g);
    expect(offeredBlockers(g)).toContain(NERO);
  });

  it('without a DON!! given the effect is off: the 2000-power [Blocker] may block', () => {
    const g = game(0);
    attackLeader(g);
    expect(offeredBlockers(g)).toContain(FOSSA);
  });

  it('the boundary is inclusive: exactly 2000 is blocked from blocking', () => {
    const g = game(1, { characters: [FOSSA] });
    expect(g.power(g.find('p2', 'characters', FOSSA))).toBe(2000);
    attackLeader(g);
    expect(offeredBlockers(g)).toEqual([]);
  });

  it('it applies to attacks on Characters as well (the attack is by Adio)', () => {
    const g = game(1, { characters: [FOSSA, { card: SC.c1, rested: true }] });
    act(g, {
      type: 'attack',
      attacker: g.find('p1', 'characters', ADIO),
      target: g.find('p2', 'characters', SC.c1),
    });
    expect(offeredBlockers(g)).not.toContain(FOSSA);
  });

  it('it lasts only this battle: the 2000 [Blocker] can block the next attack by another Character', () => {
    const g = game(1, {}, { characters: [{ card: ADIO, don: 1 } as never, SC.c4] });
    attackLeader(g);
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    for (let i = 0; i < 4 && kind(g) === 'trigger'; i++)
      act(g, { type: 'trigger', activate: false });
    act(g, {
      type: 'attack',
      attacker: g.find('p1', 'characters', SC.c4),
      target: g.leader('p2'),
    });
    expect(offeredBlockers(g)).toContain(FOSSA);
  });

  it('it does not stop an ordinary block by a [Blocker] with more power: Nero blocks and the attack is redirected', () => {
    const g = game(1);
    attackLeader(g);
    act(g, { type: 'block', blocker: g.find('p2', 'characters', NERO) });
    expect(g.card(g.find('p2', 'characters', NERO)).rested).toBe(true);
    expect(board(g, 'p2')).toContain(FOSSA);
  });
});
