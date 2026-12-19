/** OP07-062 Vinsmoke Reiju. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play } from './helpers.ts';
import { canPick, ids, mk, NIJI, SANJI } from './helpers-op07g3.ts';

const ID = 'OP07-062';
const opp = { costArea: { active: 5, rested: 0 } };

describe('OP07-062 Vinsmoke Reiju', () => {
  it("[On Play] with DON!! on your field equal to or fewer than the opponent's: returns up to 1 {The Vinsmoke Family} Character with a cost of 1", () => {
    const g = mk(
      { hand: [ID], characters: [SANJI, NIJI], costArea: { active: 5, rested: 0 } },
      opp,
    );
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', NIJI))).toBe(false);
    pick(g, [g.find('p1', 'characters', SANJI)]);
    expect(hand(g, 'p1')).toEqual([SANJI]);
    expect(ids(g, 'p1', 'characters').sort()).toEqual([ID, NIJI].sort());
  });

  it('fewer DON!! than the opponent also qualifies, and Reiju (cost 1) may return herself', () => {
    const g = mk({ hand: [ID], costArea: { active: 3, rested: 0 } }, opp);
    play(g, ID);
    pick(g, [g.find('p1', 'characters', ID)]);
    expect(hand(g, 'p1')).toEqual([ID]);
  });

  it('with more DON!! than the opponent nothing happens', () => {
    const g = mk({ hand: [ID], characters: [SANJI], costArea: { active: 6, rested: 0 } }, opp);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p1', 'characters').sort()).toEqual([ID, SANJI].sort());
  });

  it('DON!! given to Characters count as on the field: 4 in the cost area + 2 given is more than 5', () => {
    const g = mk(
      {
        hand: [ID],
        characters: [SANJI, { card: NIJI, don: 2 }],
        costArea: { active: 4, rested: 0 },
      },
      opp,
    );
    play(g, ID);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": may return nothing', () => {
    const g = mk({ hand: [ID], characters: [SANJI], costArea: { active: 3, rested: 0 } }, opp);
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
