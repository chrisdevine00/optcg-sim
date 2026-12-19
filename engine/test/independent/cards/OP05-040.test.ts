/**
 * OP05-040 Birdcage (Stage, Green, cost 5, Donquixote Pirates).
 *
 * Card text: "If your Leader is [Donquixote Doflamingo], all Characters with a cost of 5 or less do
 * not become active in your and your opponent's Refresh Phases. [End of Your Turn] If you have 10
 * DON!! cards on your field, K.O. all rested Characters with a cost of 5 or less. Then, trash this
 * Stage."
 *
 * Q&A (QA-OP05): the [End of Your Turn] effect can be used even if the Leader is not
 * [Donquixote Doflamingo] (Yes); it is always activated at the end of my turn when I have 10 DON!!
 * on my field (Yes, always).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { endTurn } from '../helpers.ts';
import { myTurn, side, theirTurn, decider } from './kit.ts';
import { C, cardsIn, rested, sortedIn, kindOf } from './helpers-op05-ind-g5.ts';

const BIRD = 'OP05-040';

/** p1's turn 3. */
function mine(leader: string, m: Partial<PlayerSpec>, o: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(leader, C.red, { stage: BIRD, costArea: { active: 3, rested: 0 }, ...m }),
    side(C.luffyLeader, C.blue, { costArea: { active: 3, rested: 0 }, ...o }),
  );
}
/** p2's turn 4; the next turn (p1's refresh) is what is looked at. */
function theirs(leader: string, m: Partial<PlayerSpec>, o: Partial<PlayerSpec> = {}) {
  return theirTurn(
    side(leader, C.red, { stage: BIRD, costArea: { active: 3, rested: 0 }, ...m }),
    side(C.luffyLeader, C.blue, { costArea: { active: 3, rested: 0 }, ...o }),
  );
}
const restedOf = (g: ReturnType<typeof mine>, p: 'p1' | 'p2', card: string) =>
  g.card(g.find(p, 'characters', card)).rested;

describe('OP05-040 Birdcage: Characters with a cost of 5 or less do not become active in either Refresh Phase', () => {
  it('my Refresh Phase: my rested cost-5 Character stays rested, my rested cost-6 Character becomes active', () => {
    const g = theirs(C.doffy, { characters: [rested(C.c5), rested(C.c6)] });
    endTurn(g);
    expect(restedOf(g, 'p1', C.c5)).toBe(true);
    expect(restedOf(g, 'p1', C.c6)).toBe(false);
  });

  it('cost 1 and cost 5 both stay rested (the limit is "5 or less")', () => {
    const g = theirs(C.doffy, { characters: [rested(C.c1), rested(C.c5)] });
    endTurn(g);
    expect(restedOf(g, 'p1', C.c1)).toBe(true);
    expect(restedOf(g, 'p1', C.c5)).toBe(true);
  });

  it('the opponent’s Refresh Phase too: their rested cost-4 Character stays rested, cost 6 untaps', () => {
    const g = mine(C.doffy, {}, { characters: [rested(C.c4), rested(C.c6)] });
    endTurn(g);
    expect(restedOf(g, 'p2', C.c4)).toBe(true);
    expect(restedOf(g, 'p2', C.c6)).toBe(false);
  });

  it('the Leader and DON!! still refresh normally', () => {
    const g = theirs(C.doffy, {
      leader: { card: C.doffy, rested: true } as never,
      costArea: { active: 0, rested: 3 },
    });
    endTurn(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('If my Leader is not [Donquixote Doflamingo], the lock is off: cost-5 Characters become active', () => {
    const g = theirs(C.luffyLeader, { characters: [rested(C.c5)] });
    endTurn(g);
    expect(restedOf(g, 'p1', C.c5)).toBe(false);
  });

  it('the lock needs my Leader to be Doflamingo: with the opponent’s Leader being Doflamingo instead it does not apply', () => {
    const g = theirs(C.luffyLeader, { characters: [rested(C.c4)] }, { leader: C.doffy });
    endTurn(g);
    expect(restedOf(g, 'p1', C.c4)).toBe(false);
  });

  it('active Characters are not affected (nothing rests them)', () => {
    const g = theirs(C.doffy, { characters: [C.c3] });
    endTurn(g);
    expect(restedOf(g, 'p1', C.c3)).toBe(false);
  });
});

describe('OP05-040 Birdcage: [End of Your Turn] with 10 DON!! on my field, K.O. all rested cost-5-or-less Characters, then trash this Stage', () => {
  const ten = { costArea: { active: 6, rested: 4 } };

  it('K.O.s rested Characters with cost 5 or less, on both sides, and trashes the Stage', () => {
    const g = mine(
      C.doffy,
      { ...ten, characters: [rested(C.c5), rested(C.c2), C.c3, rested(C.c6)] },
      { characters: [rested(C.c4), rested(C.c1), C.c3, rested(C.c7)] },
    );
    endTurn(g);
    expect(sortedIn(g, 'p1', 'characters')).toEqual([C.c3, C.c6].sort());
    expect(sortedIn(g, 'p2', 'characters')).toEqual([C.c3, C.c7].sort());
    expect(sortedIn(g, 'p1', 'trash')).toEqual([C.c5, C.c2, BIRD].sort());
    expect(cardsIn(g, 'p1', 'stage')).toEqual([]);
  });

  it('Q&A: works even if my Leader is not [Donquixote Doflamingo] (Yes)', () => {
    const g = mine(C.luffyLeader, { ...ten, characters: [rested(C.c4)] });
    endTurn(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(cardsIn(g, 'p1', 'stage')).toEqual([]);
  });

  it('Q&A: it is always activated, with no "use it?" question, when I have 10 DON!!', () => {
    const g = mine(C.doffy, { ...ten, characters: [rested(C.c4)] });
    endTurn(g);
    expect(kindOf(g)).not.toBe('optional');
    expect(decider(g)).toBe('p2');
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
  });

  it('the 10 DON!! count the whole field: 7 in the cost area and 3 given to Characters', () => {
    const g = mine(C.doffy, {
      costArea: { active: 4, rested: 3 },
      characters: [
        { card: C.c4, rested: true, don: 2 },
        { card: C.c6, don: 1 },
      ],
    });
    endTurn(g);
    expect(sortedIn(g, 'p1', 'characters')).toEqual([C.c6]);
    expect(cardsIn(g, 'p1', 'stage')).toEqual([]);
  });

  it('with 9 DON!! nothing is K.O.’d and the Stage stays', () => {
    const g = mine(C.doffy, { costArea: { active: 5, rested: 4 }, characters: [rested(C.c4)] });
    endTurn(g);
    expect(cardsIn(g, 'p1', 'stage')).toEqual([BIRD]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([]);
  });

  it('Active Characters with cost 5 or less are not K.O.’d, rested ones with cost 6 or more are not either', () => {
    const g = mine(C.doffy, { ...ten, characters: [C.c4, rested(C.c6), rested(C.c7)] });
    endTurn(g);
    expect(sortedIn(g, 'p1', 'characters')).toEqual([C.c4, C.c6, C.c7].sort());
  });

  it('the Stage is trashed even if there was nothing to K.O. ("Then, trash this Stage")', () => {
    const g = mine(C.doffy, { ...ten });
    endTurn(g);
    expect(cardsIn(g, 'p1', 'stage')).toEqual([]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([BIRD]);
  });

  it('only [End of Your Turn]: at the end of the opponent’s turn the Stage does nothing', () => {
    const g = theirs(C.luffyLeader, { ...ten, characters: [rested(C.c4)] });
    endTurn(g);
    expect(cardsIn(g, 'p1', 'stage')).toEqual([BIRD]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([C.c4]);
  });
});
