/**
 * OP01-118 Ulti-Mortar (Purple Event, cost 1, {Animal Kingdom Pirates}).
 * "[Counter] DON!! -2 (You may return the specified number of DON!! cards from your field to your
 * DON!! deck.): Up to 1 of your Leader or Character cards gains +2000 power during this battle.
 * Then, draw 1 card.
 * [Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active."
 * Q&A: it can be used with no cards in the DON!! deck (the cost returns DON!! to it); the draw is
 * mandatory.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  canCounterWith,
  chars,
  choose,
  chooseIfAsked,
  donOf,
  fieldDon,
  hand,
  kind,
  payDon,
  SC,
  accept,
  offered,
  takeMost,
  theirs,
  theyAttack,
  trash,
  useCounter,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-118';

/** p2's 6000 Hajrudin attacks p1's Leader (5000). p1 holds Ulti-Mortar; the Counter Step is pending. */
function counterStep(p1: Parameters<typeof theirs>[0] = {}, attacker = SC.hajrudin) {
  const g = theirs(
    {
      hand: [U],
      costArea: { active: 3, rested: 0 },
      deck: [SC.sai, SC.marco, SC.sunny, SC.gordon, SC.gordon],
      ...p1,
    },
    { characters: [attacker] },
  );
  theyAttack(g, attacker);
  act(g, { type: 'block', blocker: null });
  return g;
}

/** Use the Event on `target`, paying DON!! -2 from the DON!! left. */
function use(g: ReturnType<typeof theirs>, target: string) {
  useCounter(g, g.find('p1', 'hand', U), target);
  if (offered(g, 'p1')) accept(g);
  payDon(g, 2, 'costRested');
  chooseIfAsked(g, [target]);
}

describe('OP01-118 Ulti-Mortar', () => {
  it('Leader +2000 (7000) beats a 6000 attacker: no Life is lost', () => {
    const g = counterStep();
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('without it the same 6000 attack takes a Life card (control)', () => {
    const g = counterStep();
    act(g, { type: 'endCounter' });
    while (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
    expect(g.life('p1')).toBe(3);
  });

  it('returns 2 DON!! from the field to the DON!! deck', () => {
    const g = counterStep();
    const deck = donOf(g, 'p1').deck;
    use(g, g.leader('p1'));
    expect(donOf(g, 'p1').deck).toBe(deck + 2);
    expect(fieldDon(g)).toBe(3 - 2);
  });

  it('then draws 1 card (mandatory)', () => {
    const g = counterStep();
    use(g, g.leader('p1'));
    expect(hand(g, 'p1')).toEqual([SC.sai]);
  });

  it('can target one of your Characters instead of the Leader', () => {
    const g = counterStep({ characters: [SC.sai] });
    use(g, g.find('p1', 'characters', SC.sai));
    expect(g.power(g.find('p1', 'characters', SC.sai))).toBe(6000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the +2000 lasts only this battle', () => {
    const g = counterStep();
    use(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Q&A: it can be used with no cards in the DON!! deck', () => {
    const g = counterStep({ costArea: { active: 10, rested: 0 }, donDeck: 0 });
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(canCounterWith(g, g.find('p1', 'hand', U))).toBe(true);
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(donOf(g, 'p1').deck).toBe(2);
  });

  it('with only 1 DON!! on the field after its cost the DON!! -2 cannot be paid: no boost and no draw', () => {
    // The "you may" cost is skipped (CR 8-3-1-4); if the Event can still be played, nothing happens.
    const g = counterStep({ costArea: { active: 1, rested: 0 } });
    if (canCounterWith(g, g.find('p1', 'hand', U))) {
      useCounter(g, g.find('p1', 'hand', U), g.leader('p1'));
      if (offered(g, 'p1')) {
        expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
        act(g, { type: 'optional', accept: false });
      }
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(hand(g, 'p1')).not.toContain(SC.sai);
  });

  it('with exactly 2 DON!! on the field after its cost 1 the effect works', () => {
    const g = counterStep({ costArea: { active: 3, rested: 0 } });
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('the Event goes to the trash', () => {
    const g = counterStep();
    use(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it('[Trigger]: adds 1 DON!! from the DON!! deck as ACTIVE and the card goes to trash', () => {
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
    expect(after.deck).toBe(before.deck - 1);
    expect(trash(g, 'p1')).toEqual([U]);
    expect(chars(g, 'p1')).toEqual([]);
    void choose;
  });
});
