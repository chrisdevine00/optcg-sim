/**
 * OP04-068 Yokozuna (Purple Character, cost 3, 3000, Counter +1000, {Animal}/{Water Seven}).
 * "[Blocker]  [On Your Opponent's Attack] DON!! −1 (...): Return up to 1 of your opponent's Characters
 * with a cost of 2 or less to the owner's hand."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  blockers,
  charIds,
  choiceCards,
  choose,
  chooseNone,
  decision,
  decline,
  donOf,
  handIds,
  kind,
  LD,
  lifeIds,
  offered,
  oppAttackLeader,
  payDon,
  SC,
  theirs,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-068';
const game = (opp: string[], active = 5) =>
  theirs(
    { characters: [ME], costArea: { active, rested: 0 } },
    { characters: opp },
    LD.waterSeven,
    SC.g1,
  );

describe('OP04-068 Yokozuna', () => {
  it('[Blocker]: Yokozuna can block', () => {
    const g = game([]);
    oppAttackLeader(g);
    if (offered(g, 'p1')) decline(g);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('on an opponent attack: DON!! −1, return a cost 2 or less Character to its owner hand', () => {
    const g = game([SC.c2, SC.c3]);
    oppAttackLeader(g);
    accept(g);
    payDon(g, 1);
    expect(choiceCards(g)).toEqual([SC.c2]);
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(charIds(g, 'p2')).toEqual([SC.c3]);
    expect(handIds(g, 'p2')).toContain(SC.c2);
    expect(donOf(g, 'p1').deck).toBe(6);
  });

  it('a cost 3 Character is not a legal target', () => {
    const g = game([SC.c3]);
    oppAttackLeader(g);
    accept(g);
    payDon(g, 1);
    if (kind(g) === 'choose') chooseNone(g);
    expect(charIds(g, 'p2')).toEqual([SC.c3]);
  });

  it('cost 1 and cost 2 Characters are both legal targets', () => {
    const g = game([SC.c1, SC.c2]);
    oppAttackLeader(g);
    accept(g);
    payDon(g, 1);
    expect(choiceCards(g)).toEqual([SC.c1, SC.c2].sort());
  });

  it('"up to 1": choosing none returns nothing', () => {
    const g = game([SC.c2]);
    oppAttackLeader(g);
    accept(g);
    payDon(g, 1);
    chooseNone(g);
    expect(charIds(g, 'p2')).toEqual([SC.c2]);
  });

  it('only opposing Characters: my own cost 3 Yokozuna is not offered', () => {
    const g = game([SC.c2]);
    oppAttackLeader(g);
    accept(g);
    payDon(g, 1);
    expect(choiceCards(g)).not.toContain(ME);
  });

  it('declining pays no DON!! and returns nothing', () => {
    const g = game([SC.c2]);
    oppAttackLeader(g);
    decline(g);
    expect(donOf(g, 'p1').deck).toBe(5);
    expect(charIds(g, 'p2')).toEqual([SC.c2]);
  });

  it('returning the attacking Character ends its attack: no block step, no damage', () => {
    const g = game([SC.c2]);
    act(g, { type: 'attack', attacker: g.find('p2', 'characters', SC.c2), target: g.leader('p1') });
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', SC.c2)]);
    expect(lifeIds(g)).toHaveLength(4);
    expect(decision(g)?.kind).toBe('main');
    expect(handIds(g, 'p2')).toContain(SC.c2);
  });

  it('with no DON!! on the field the effect cannot be paid', () => {
    const g = game([SC.c2], 0);
    oppAttackLeader(g);
    if (offered(g, 'p1')) decline(g);
    expect(charIds(g, 'p2')).toEqual([SC.c2]);
  });
});
