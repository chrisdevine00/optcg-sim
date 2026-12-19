/**
 * OP02-101 Strawberry (Navy Character, cost 4, 5000, <Slash>).
 * "[When Attacking] If there is a Character with a cost of 0, your opponent cannot activate the
 *  [Blocker] of any Character with a cost of 5 or less during this battle."
 * Scenery: OP02-112 Bell-mere gives a cost-1 Character -1 cost (so it costs 0 this turn);
 * OP09-072 Franky (cost 4, [Blocker]), OP02-110 Hina (cost 5, [Blocker]), EB03-019 Wanda (cost 6,
 * [Blocker]); OP02-060 Mohji (cost 1) and OP01-018 (V.c4, 6000) are plain Characters.
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attack,
  attackLeader,
  bellmere,
  blockers,
  C,
  mine,
  noDefence,
  SC,
  V,
} from './helpers-op02-ind-g5.ts';

const S = C.strawberry;
const BELL = C.bellmere;
const straw = (g: TestGame) => g.find('p1', 'characters', S);

/** p1: Strawberry, Bell-mere and a spare attacker; p2: Mohji plus the given Characters. */
function game(p2: (string | { card: string; rested?: boolean })[], zero = true) {
  const g = mine({ characters: [S, BELL, V.c4] }, { characters: [V.c1, ...p2] });
  if (zero) bellmere(g, g.find('p2', 'characters', V.c1), g.find('p1', 'characters', BELL));
  return g;
}

describe('OP02-101 Strawberry: [When Attacking] with a cost 0 Character, cost 5 or less Blockers are off', () => {
  it('Bell-mere makes Mohji cost 0 (scenery check)', () => {
    const g = game([]);
    expect(g.card(g.find('p2', 'characters', V.c1)).cost).toBe(0);
  });

  it('with a cost 0 Character on the field, a cost 4 [Blocker] cannot block', () => {
    const g = game([SC.blocker4]);
    attackLeader(g, straw(g));
    expect(blockers(g)).toEqual([]);
  });

  it('a cost 5 [Blocker] (the boundary) cannot block either', () => {
    const g = game([C.hina]);
    attackLeader(g, straw(g));
    expect(blockers(g)).toEqual([]);
  });

  it('a cost 6 [Blocker] can still block', () => {
    const g = game([SC.blocker6]);
    attackLeader(g, straw(g));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.blocker6)]);
  });

  it('only cost 6 blocks: of cost 4 and cost 6 Blockers only the cost 6 one is offered', () => {
    const g = game([SC.blocker4, SC.blocker6]);
    attackLeader(g, straw(g));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.blocker6)]);
  });

  it('without a cost 0 Character, a cost 4 [Blocker] can block', () => {
    const g = game([SC.blocker4], false);
    attackLeader(g, straw(g));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.blocker4)]);
  });

  it('the restriction is only for this battle: a later attacker faces the [Blocker]', () => {
    const g = game([SC.blocker4]);
    attackLeader(g, straw(g));
    noDefence(g);
    attackLeader(g, g.find('p1', 'characters', V.c4));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.blocker4)]);
  });

  it('the Leader attack still lands: the opponent loses a Life card', () => {
    const g = game([SC.blocker4]);
    attackLeader(g, straw(g));
    noDefence(g);
    expect(g.life('p2')).toBe(3);
  });

  it('it can attack a Character too (rested target); no Blocker of cost 5 or less is offered', () => {
    const g = game([SC.blocker4, { card: V.c2, rested: true }]);
    attack(g, straw(g), g.find('p2', 'characters', V.c2));
    expect(blockers(g)).toEqual([]);
  });
});
