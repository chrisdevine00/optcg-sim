/** OP07-070 Big Bun. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play } from './helpers.ts';
import { canPick, ids, KOMEI, mk, V } from './helpers-op07g3.ts';

const ID = 'OP07-070';
const opp = { costArea: { active: 6, rested: 0 } };

describe('OP07-070 Big Bun', () => {
  it("[On Play] with DON!! on your field equal to or fewer than the opponent's: plays up to 1 {Foxy Pirates} card with a cost of 4 or less from the hand", () => {
    const g = mk({ hand: [ID, KOMEI, V.c2, 'OP07-070'], costArea: { active: 6, rested: 0 } }, opp);
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'hand', V.c2))).toBe(false);
    pick(g, [g.find('p1', 'hand', KOMEI)]);
    expect(ids(g, 'p1', 'characters').sort()).toEqual([ID, KOMEI].sort());
  });

  it('a second [Big Bun] (cost 6) is over the limit', () => {
    const g = mk({ hand: [ID, ID], costArea: { active: 6, rested: 0 } }, opp);
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max).toBe(0);
    none(g);
  });

  it('with more DON!! on the field than the opponent nothing is played', () => {
    const g = mk({ hand: [ID, KOMEI], costArea: { active: 8, rested: 0 } }, opp);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p1', 'hand')).toEqual([KOMEI]);
  });

  it('given DON!! count: 6 in the cost area + 2 given is more than 7', () => {
    const g = mk(
      {
        hand: [ID, KOMEI],
        characters: [{ card: V.c1, don: 2 }],
        costArea: { active: 6, rested: 0 },
      },
      { costArea: { active: 7, rested: 0 } },
    );
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(ids(g, 'p1', 'hand')).toEqual([KOMEI]);
  });

  it('"up to 1": may play nothing', () => {
    const g = mk({ hand: [ID, KOMEI], costArea: { active: 6, rested: 0 } }, opp);
    play(g, ID);
    none(g);
    expect(ids(g, 'p1', 'hand')).toEqual([KOMEI]);
  });
});
