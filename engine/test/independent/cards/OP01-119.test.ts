/**
 * OP01-119 Thunder Bagua (Purple Event, cost 2, {Animal Kingdom Pirates}/{The Four Emperors}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then,
 * if you have 2 or less Life cards, add up to 1 DON!! card from your DON!! deck and rest it.
 * [Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  canCounterWith,
  chars,
  chooseIfAsked,
  donOf,
  hand,
  SC,
  takeMost,
  theirs,
  theyAttack,
  trash,
  useCounter,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-119';

/** p2's 8000 Thatch attacks p1's Leader; p1 holds Thunder Bagua with `life` Life cards. Counter Step. */
function counterStep(lifeCount = 4, p1: Parameters<typeof theirs>[0] = {}) {
  const g = theirs(
    {
      hand: [U],
      life: Array.from({ length: lifeCount }, () => SC.gordon),
      costArea: { active: 3, rested: 0 },
      ...p1,
    },
    { characters: [SC.thatch] },
  );
  theyAttack(g, SC.thatch);
  act(g, { type: 'block', blocker: null });
  return g;
}

function use(g: ReturnType<typeof theirs>, target: string) {
  useCounter(g, g.find('p1', 'hand', U), target);
  chooseIfAsked(g, [target]);
  takeMost(g);
}

describe('OP01-119 Thunder Bagua', () => {
  it('Leader +4000 (9000) beats an 8000 attacker: no Life is lost', () => {
    const g = counterStep(4);
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(9000);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('can boost one of your Characters instead ', () => {
    const g = counterStep(4, { characters: [SC.sai] });
    use(g, g.find('p1', 'characters', SC.sai));
    expect(g.power(g.find('p1', 'characters', SC.sai))).toBe(8000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the +4000 lasts only this battle', () => {
    const g = counterStep(4);
    use(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with 2 Life cards (boundary) adds 1 DON!! from the DON!! deck, rested', () => {
    const g = counterStep(2);
    const before = donOf(g, 'p1');
    use(g, g.leader('p1'));
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck - 1);
    expect(after.rested).toBe(before.rested + 1 + 2); // +2 for the Event's cost, +1 added
    expect(after.active).toBe(before.active - 2);
  });

  it('with 1 Life card also adds the DON!!', () => {
    const g = counterStep(1);
    const before = donOf(g, 'p1').deck;
    use(g, g.leader('p1'));
    expect(donOf(g, 'p1').deck).toBe(before - 1);
  });

  it('with 3 Life cards (just above the limit) adds no DON!! but still boosts', () => {
    const g = counterStep(3);
    const before = donOf(g, 'p1').deck;
    use(g, g.leader('p1'));
    expect(donOf(g, 'p1').deck).toBe(before);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('adds at most 1 DON!! ("up to 1")', () => {
    const g = counterStep(2);
    const before = donOf(g, 'p1').deck;
    use(g, g.leader('p1'));
    expect(donOf(g, 'p1').deck).toBe(before - 1);
  });

  it('with an empty DON!! deck and 2 Life the boost still works and nothing is added', () => {
    const g = counterStep(2, { costArea: { active: 10, rested: 0 }, donDeck: 0 });
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(donOf(g, 'p1').deck).toBe(0);
  });

  it('the Event can be used as a Counter and goes to the trash', () => {
    const g = counterStep(4);
    expect(canCounterWith(g, g.find('p1', 'hand', U))).toBe(true);
    use(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(trash(g, 'p1')).toEqual([U]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('[Trigger]: adds 1 DON!! from the DON!! deck as ACTIVE (not rested)', () => {
    const g = theirs(
      { life: [U, SC.gordon, SC.gordon, SC.gordon], costArea: { active: 3, rested: 0 } },
      { characters: [SC.marco] },
    );
    const before = donOf(g, 'p1');
    theyAttack(g, SC.marco);
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    takeMost(g);
    const after = donOf(g, 'p1');
    expect(after.active).toBe(before.active + 1);
    expect(after.rested).toBe(before.rested);
    expect(after.deck).toBe(before.deck - 1);
  });
});
