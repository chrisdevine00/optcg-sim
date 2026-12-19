/**
 * OP03-065 Chimney & Gonbe (Purple Character, cost 2, 2000, Counter +1000, {Animal}/{Water Seven}).
 * "[Blocker]" and nothing else.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  blockers,
  charIds,
  decision,
  kind,
  lifeIds,
  mine,
  oppAttackLeader,
  pass,
  playCard,
  SC,
  takeDamage,
  theirs,
  trashIds,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-065';

describe('OP03-065 Chimney & Gonbe', () => {
  it('[Blocker]: offered as a blocker when the opponent attacks my Leader', () => {
    const g = theirs({ characters: [ME] });
    oppAttackLeader(g);
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('blocking redirects the attack: no Life is lost, the 2000 Blocker is K.O.d by a 5000 attacker', () => {
    const g = theirs({ characters: [ME] }, { characters: [SC.c3] });
    act(g, { type: 'attack', attacker: g.find('p2', 'characters', SC.c3), target: g.leader('p1') });
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    pass(g);
    takeDamage(g);
    expect(lifeIds(g)).toHaveLength(4);
    expect(charIds(g)).toEqual([]);
    expect(trashIds(g)).toEqual([ME]);
  });

  it('the Blocker is rested when it blocks', () => {
    const g = theirs({ characters: [ME] }, { characters: [SC.c1] });
    act(g, { type: 'attack', attacker: g.find('p2', 'characters', SC.c1), target: g.leader('p1') });
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
  });

  it('a rested Chimney & Gonbe cannot block', () => {
    const g = theirs({ characters: [{ card: ME, rested: true }] });
    oppAttackLeader(g);
    expect(blockers(g)).toEqual([]);
  });

  it('the block is optional: not blocking lets the attack hit the Leader', () => {
    const g = theirs({ characters: [ME] });
    oppAttackLeader(g);
    pass(g);
    takeDamage(g);
    expect(lifeIds(g)).toHaveLength(3);
    expect(charIds(g)).toEqual([ME]);
  });

  it('no [On Play]: playing it asks nothing and just puts it on the field (cost 2)', () => {
    const g = mine({ hand: [ME] });
    playCard(g, ME);
    expect(charIds(g)).toEqual([ME]);
    expect(kind(g)).toBe('main');
  });

  it('it can be used as a +1000 Counter from hand', () => {
    const g = theirs({ hand: [ME] }, {});
    oppAttackLeader(g);
    act(g, { type: 'block', blocker: null });
    expect(kind(g)).toBe('counter');
    const c = g
      .legal()
      .find(
        (a) =>
          a.type === 'counter' &&
          a.card === g.find('p1', 'hand', ME) &&
          a.target === g.leader('p1'),
      );
    expect(c).toBeDefined();
    g.act(c!);
    act(g, { type: 'endCounter' });
    expect(lifeIds(g)).toHaveLength(4);
    expect(decision(g)?.kind).toBe('main');
  });
});
