/**
 * OP03-059 Kaku (Purple Character, cost 5, 6000, Counter +1000, {Galley-La Company}/{Water Seven}).
 * "[When Attacking] DON!! −1 (You may return the specified number of DON!! cards from your field to your
 * DON!! deck.): This Character gains [Banish] during this battle. (When this card deals damage, the
 * target card is trashed without activating its Trigger.)"
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  decline,
  decision,
  donOf,
  handIds,
  kind,
  lifeIds,
  mine,
  offered,
  pass,
  payDon,
  SC,
  trashIds,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-059';
const TRIG = SC.trigDraw; // OP03-054: its [Trigger] draws 1 card
const game = (active = 10, oppLife: string[] = [TRIG, SC.c1, SC.c1, SC.c1]) =>
  mine({ characters: [ME], costArea: { active, rested: 0 } }, { life: oppLife });

function attackLeader(g: ReturnType<typeof game>) {
  act(g, { type: 'attack', attacker: g.find('p1', 'characters', ME), target: g.leader('p2') });
}

describe('OP03-059 Kaku', () => {
  it('[When Attacking] offers the DON!! −1 effect', () => {
    const g = game();
    attackLeader(g);
    expect(offered(g, 'p1')).toBe(true);
  });

  it('paying DON!! −1 returns exactly 1 DON!! card to the DON!! deck', () => {
    const g = game();
    attackLeader(g);
    accept(g);
    payDon(g, 1);
    const d = donOf(g, 'p1');
    expect(d.active + d.rested).toBe(9);
    expect(d.deck).toBe(1);
  });

  it('with [Banish] the damaged Life card is trashed and its [Trigger] is not offered', () => {
    const g = game();
    attackLeader(g);
    accept(g);
    payDon(g, 1);
    pass(g);
    expect(kind(g)).toBe('main');
    expect(lifeIds(g, 'p2')).toHaveLength(3);
    expect(trashIds(g, 'p2')).toEqual([TRIG]);
    expect(handIds(g, 'p2')).toEqual([]);
    expect(handIds(g)).toEqual([]);
  });

  it('declining the cost: no [Banish], the Life card goes to the hand and the opponent may use its [Trigger]', () => {
    const g = game();
    attackLeader(g);
    decline(g);
    expect(donOf(g, 'p1').deck).toBe(0);
    pass(g);
    expect(kind(g)).toBe('trigger');
    expect(decision(g)?.player).toBe('p2');
    act(g, { type: 'trigger', activate: false });
    expect(handIds(g, 'p2')).toEqual([TRIG]);
    expect(trashIds(g, 'p2')).toEqual([]);
  });

  it('without a [Trigger] on the Life card the result is the same: trashed, not added to the hand', () => {
    const g = game(10, [SC.c1, SC.c1, SC.c1, SC.c1]);
    attackLeader(g);
    accept(g);
    payDon(g, 1);
    pass(g);
    expect(handIds(g, 'p2')).toEqual([]);
    expect(trashIds(g, 'p2')).toEqual([SC.c1]);
  });

  it('no DON!! on my field: the cost cannot be paid, no [Banish] and the Trigger is offered', () => {
    const g = game(0);
    attackLeader(g);
    if (kind(g) === 'optional') {
      expect(offered(g, 'p1')).toBe(false);
    }
    pass(g);
    expect(kind(g)).toBe('trigger');
  });

  it('[Banish] lasts only for this battle: Kaku no longer has it afterwards', () => {
    const g = game();
    attackLeader(g);
    accept(g);
    payDon(g, 1);
    pass(g);
    expect(g.card(g.find('p1', 'characters', ME)).keywords).not.toContain('Banish');
  });

  it('Kaku has no [Banish] before the effect is used (a plain attacker)', () => {
    const g = game();
    expect(g.card(g.find('p1', 'characters', ME)).keywords).not.toContain('Banish');
  });

  it('the Life damage is exactly 1 (Kaku has no Double Attack): one Life card is lost', () => {
    const g = game();
    attackLeader(g);
    accept(g);
    payDon(g, 1);
    pass(g);
    expect(lifeIds(g, 'p2')).toHaveLength(3);
  });
});
