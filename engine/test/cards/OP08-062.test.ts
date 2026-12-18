/** OP08-062 Charlotte Katakuri. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, trash } from './helpers.ts';
import { activate, canPick, ids, L, mk } from './helpers-op08g1.ts';

const ID = 'OP08-062';
const AB = 'activate';
const C3 = 'ST16-003'; // [Charlotte Katakuri], cost 3
const C5 = 'ST34-001'; // [Charlotte Katakuri], cost 5
const start = (leader: string, opp: number) =>
  mk(
    { leader, characters: [ID], hand: [C3, C5] },
    { costArea: { active: opp, rested: 0 } },
  );

describe('OP08-062 Charlotte Katakuri', () => {
  it('[Activate: Main]: trashes itself, then plays a [Charlotte Katakuri] with cost 3 or more and at most the opponent DON!! count', () => {
    const g = start(L.bigMom, 4);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(trash(g, 'p1')).toEqual([ID]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'hand', C3))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', C5))).toBe(false); // cost 5 > 4 DON!!
    pick(g, [g.find('p1', 'hand', C3)]);
    expect(ids(g, 'p1', 'characters')).toEqual([C3]);
    expect(hand(g, 'p1')).toEqual([C5]);
  });

  it('boundary: cost equal to the opponent DON!! count qualifies; DON!! given to their cards counts too', () => {
    const g = start(L.bigMom, 5);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.find('p1', 'hand', C5))).toBe(true);
    const h = mk(
      { leader: L.bigMom, characters: [ID], hand: [C5] },
      { costArea: { active: 3, rested: 0 }, leader: { card: 'ST03-001', don: 2 } },
    );
    activate(h, h.find('p1', 'characters', ID), AB);
    expect(canPick(h, h.find('p1', 'hand', C5))).toBe(true);
  });

  it('"up to 1": may play nothing; the cost stays paid', () => {
    const g = start(L.bigMom, 5);
    activate(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('must not play with another Leader: it is still trashed (the If follows the colon)', () => {
    const g = start('ST01-001', 5);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });
});
